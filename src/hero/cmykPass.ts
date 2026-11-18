import { halftoneCmykFragmentShader } from '@paper-design/shaders'

const vertexSource = `
attribute vec2 a_position;
varying vec2 v_imageUV;
void main() {
  v_imageUV = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`

// Paper's original filter, adapted for WebGL 1 and a CSS-pixel screen density.
// The CMYK sampling and ink calculations stay unchanged.
const fragmentSource = halftoneCmykFragmentShader
  .replace('#version 300 es', '#extension GL_OES_standard_derivatives : enable')
  .replace('precision mediump float;', 'precision highp float;')
  .replace('in vec2 v_imageUV;', 'varying vec2 v_imageUV;')
  .replace('out vec4 fragColor;', 'uniform float u_halftoneMix; uniform float u_screenCells;')
  .replace('float cellsPerSide = mix(400.0, 7.0, pow(u_size, 0.7));', 'float cellsPerSide = u_screenCells;')
  .replaceAll('texture(', 'texture2D(')
  .replaceAll(/\bfragColor\b/g, 'gl_FragColor')
  // A dot spans several pixels. If its ink samples cross the cutout, the
  // light paper color would show through as a fringe around the grass.
  .replace('colorMask(uvK, cellCenterK, getBlack(texK)', `
        coverage = min(coverage, min(min(texC.a, texM.a), min(texY.a, texK.a)));
        colorMask(uvK, cellCenterK, getBlack(texK)`)
  .replace(/void\s+main\s*\(\s*\)\s*\{/, 'void renderPaperHalftone(out float coverage) { coverage = 1.0;') + `
void main() {
  float coverage;
  renderPaperHalftone(coverage);
  vec4 original = texture2D(u_image, v_imageUV);
  float inkMix = u_halftoneMix * smoothstep(0.35, 0.95, min(coverage, original.a));
  gl_FragColor = vec4(mix(original.rgb, gl_FragColor.rgb, inkMix), original.a);
}
`

export type CmykPass = {
  resize: (width: number, height: number, cssWidth: number, cssHeight: number) => void
  beginScene: () => void
  draw: (sceneProgram: WebGLProgram) => void
  dispose: () => void
}

export function createCmykPass(gl: WebGLRenderingContext, options: { responsiveSize?: () => readonly [number, number] } = {}): CmykPass {
  if (!gl.getExtension('OES_standard_derivatives')) {
    throw new Error('CMYK halftone requires standard shader derivatives.')
  }

  const shaders: WebGLShader[] = []
  const textures: WebGLTexture[] = []
  let program: WebGLProgram | null = null
  let framebuffer: WebGLFramebuffer | null = null

  const dispose = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    textures.forEach(texture => gl.deleteTexture(texture))
    if (framebuffer) gl.deleteFramebuffer(framebuffer)
    if (program) gl.deleteProgram(program)
  }

  try {
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) throw new Error('Could not allocate the CMYK shader.')
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) || 'CMYK shader compilation failed.')
      }
      return shader
    }

    const vertex = compile(gl.VERTEX_SHADER, vertexSource)
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource)
    program = gl.createProgram()
    if (!program) throw new Error('Could not allocate the CMYK program.')
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.bindAttribLocation(program, 0, 'a_position')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'CMYK shader linking failed.')
    }
    gl.useProgram(program)

    const sceneTexture = gl.createTexture()
    const noiseTexture = gl.createTexture()
    if (sceneTexture) textures.push(sceneTexture)
    if (noiseTexture) textures.push(noiseTexture)
    if (!sceneTexture || !noiseTexture) throw new Error('Could not allocate CMYK textures.')

    // The existing scene uses texture units 0 through 3. Both passes stay on
    // the GPU, with no canvas snapshots, flattened images, or CPU readback.
    ;[sceneTexture, noiseTexture].forEach((texture, index) => {
      gl.activeTexture(gl.TEXTURE0 + 4 + index)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    })

    const noise = new Uint8Array(100 * 100 * 4)
    let seed = 1537
    for (let index = 0; index < noise.length; index++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      noise[index] = index % 4 === 3 ? 255 : seed >>> 24
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 100, 100, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise)
    gl.uniform1i(gl.getUniformLocation(program, 'u_image'), 4)
    gl.uniform1i(gl.getUniformLocation(program, 'u_noiseTexture'), 5)

    const scalarUniforms = {
      u_gridNoise: 0.2, u_type: 1, u_softness: 1, u_contrast: 1,
      u_floodC: 0.15, u_floodM: 0, u_floodY: 0, u_floodK: 0,
      u_gainC: 0.3, u_gainM: 0, u_gainY: 0.2, u_gainK: 0,
      u_grainMixer: 0, u_grainOverlay: 0, u_grainSize: 0.5,
      u_halftoneMix: 0.7,
    }
    Object.entries(scalarUniforms).forEach(([name, value]) => gl.uniform1f(gl.getUniformLocation(program!, name), value))
    const colors = {
      u_colorBack: [251, 250, 244], u_colorC: [0, 179, 255],
      u_colorM: [252, 79, 157], u_colorY: [255, 217, 0], u_colorK: [35, 31, 32],
    }
    Object.entries(colors).forEach(([name, [r, g, b]]) => gl.uniform4f(gl.getUniformLocation(program!, name), r / 255, g / 255, b / 255, 1))
    const aspect = gl.getUniformLocation(program, 'u_imageAspectRatio')
    const screenCells = gl.getUniformLocation(program, 'u_screenCells')
    const effectMix = gl.getUniformLocation(program, 'u_halftoneMix')
    const gridNoise = gl.getUniformLocation(program, 'u_gridNoise')
    framebuffer = gl.createFramebuffer()
    if (!framebuffer) throw new Error('Could not allocate the CMYK framebuffer.')
    let width = 0
    let height = 0

    return {
      resize(nextWidth, nextHeight, cssWidth, cssHeight) {
        // Size the printed dots in CSS pixels, rather than giving a tall phone
        // the same number of large cells as a desktop. Ease the ink strength
        // down on compact screens so the landscape keeps its detail.
        const [responsiveWidth, responsiveHeight] = options.responsiveSize?.() || [cssWidth, cssHeight]
        const viewportAmount = Math.max(0, Math.min(1, (Math.min(responsiveWidth, responsiveHeight) - 420) / 480))
        const spacious = viewportAmount * viewportAmount * (3 - 2 * viewportAmount)
        const dotSpacing = 1.8 + spacious * 2.2
        gl.useProgram(program)
        gl.uniform1f(screenCells, cssHeight / dotSpacing)
        gl.uniform1f(effectMix, 0.28 + spacious * 0.42)
        gl.uniform1f(gridNoise, 0.34 - spacious * 0.14)
        if (width === nextWidth && height === nextHeight) return
        width = nextWidth
        height = nextHeight
        gl.activeTexture(gl.TEXTURE4)
        gl.bindTexture(gl.TEXTURE_2D, sceneTexture)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTexture, 0)
        const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        if (!complete) throw new Error('CMYK framebuffer is incomplete.')
        gl.useProgram(program)
        gl.uniform1f(aspect, width / height)
      },
      beginScene() { gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer) },
      draw(sceneProgram) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.viewport(0, 0, width, height)
        gl.useProgram(program)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
        gl.useProgram(sceneProgram)
      },
      dispose,
    }
  } catch (error) {
    dispose()
    throw error
  } finally {
    shaders.forEach(shader => gl.deleteShader(shader))
  }
}
