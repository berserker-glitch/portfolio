import { fragmentShader, vertexShader } from './shaders'
import { createCmykPass } from './cmykPass'
import type { CmykPass } from './cmykPass'

type SceneResources = {
  program: WebGLProgram
  buffer: WebGLBuffer
  textures: WebGLTexture[]
  resolution: WebGLUniformLocation | null
  pointer: WebGLUniformLocation | null
  time: WebGLUniformLocation | null
  motion: WebGLUniformLocation | null
  anchor: WebGLUniformLocation | null
  textureSize: WebGLUniformLocation | null
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('Could not allocate a landscape shader.')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(message || 'Landscape shader compilation failed.')
  }
  return shader
}

function createResources(gl: WebGLRenderingContext, grassOnly: boolean): SceneResources {
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader)
  let fragment: WebGLShader | null = null
  let program: WebGLProgram | null = null
  let buffer: WebGLBuffer | null = null
  const textures: WebGLTexture[] = []
  try {
    fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader)
    program = gl.createProgram()
    if (!program) throw new Error('Could not allocate the landscape program.')
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.bindAttribLocation(program, 0, 'a_position')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Landscape program linking failed.')
    }
    gl.useProgram(program)
    gl.uniform1f(gl.getUniformLocation(program, 'u_grassOnly'), grassOnly ? 1 : 0)
    buffer = gl.createBuffer()
    if (!buffer) throw new Error('Could not allocate the landscape surface.')
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)

    for (let index = 0; index < 4; index++) {
      const texture = gl.createTexture()
      if (!texture) throw new Error('Could not allocate a landscape texture.')
      textures.push(texture)
      gl.activeTexture(gl.TEXTURE0 + index)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]))
      gl.uniform1i(gl.getUniformLocation(program!, ['u_sky', 'u_hills', 'u_grass', 'u_detail'][index]), index)
    }

    return {
      program, buffer, textures,
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      pointer: gl.getUniformLocation(program, 'u_pointer'),
      time: gl.getUniformLocation(program, 'u_time'),
      motion: gl.getUniformLocation(program, 'u_motion'),
      anchor: gl.getUniformLocation(program, 'u_anchor'),
      textureSize: gl.getUniformLocation(program, 'u_textureSize'),
    }
  } catch (error) {
    textures.forEach(texture => gl.deleteTexture(texture))
    if (buffer) gl.deleteBuffer(buffer)
    if (program) gl.deleteProgram(program)
    throw error
  } finally {
    gl.deleteShader(vertex)
    if (fragment) gl.deleteShader(fragment)
  }
}

export function mountMeadowRenderer(canvas: HTMLCanvasElement, host: HTMLDivElement, options: { grassOnly?: boolean; grassSource?: string } = {}) {
  const grassOnly = options.grassOnly === true
  const requiredImages = grassOnly ? [2] : [0, 1, 2]
  const gl = canvas.getContext('webgl', {
    alpha: grassOnly,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  })
  if (!gl) {
    host.dataset.renderer = 'fallback'
    return () => {}
  }

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
  let disposed = false
  let contextLost = false
  let resources: SceneResources | null = null
  let cmykPass: CmykPass | null = null
  let frame = 0
  let previousFrame = 0
  let clock = 0
  let inView = true
  let width = 1
  let height = 1
  let anchorX = 0.5
  let anchorY = 0.5
  let pointerX = 0
  let pointerY = 0
  let targetX = 0
  let targetY = 0
  let primaryReady = false
  let detailReady = false
  let detailStarted = false
  let detailTimer = 0
  const imageSources = ['/scene/sky.webp', '/scene/distant-hills.webp', options.grassSource || '/scene/foreground-detail.webp', '/scene/grass-material.webp']
  const images = imageSources.map((source, index) => {
    const image = new Image()
    image.decoding = 'async'
    image.fetchPriority = grassOnly || index === 3 ? 'low' : 'high'
    if (requiredImages.includes(index)) image.src = source
    return image
  })

  function releaseResources() {
    cmykPass?.dispose()
    cmykPass = null
    if (!resources) return
    resources.textures.forEach(texture => gl!.deleteTexture(texture))
    gl!.deleteBuffer(resources.buffer)
    gl!.deleteProgram(resources.program)
    resources = null
  }

  function draw() {
    if (!resources || !primaryReady || disposed || contextLost) return
    if (cmykPass) cmykPass.beginScene()
    else gl!.bindFramebuffer(gl!.FRAMEBUFFER, null)
    gl!.viewport(0, 0, canvas.width, canvas.height)
    gl!.useProgram(resources.program)
    gl!.uniform2f(resources.resolution, width, height)
    gl!.uniform2f(resources.pointer, pointerX, pointerY)
    gl!.uniform1f(resources.time, clock)
    gl!.uniform1f(resources.motion, motionPreference.matches ? 0 : 1)
    gl!.uniform2f(resources.anchor, anchorX, anchorY)
    gl!.uniform2f(resources.textureSize, images[2].naturalWidth, images[2].naturalHeight)
    gl!.drawArrays(gl!.TRIANGLES, 0, 6)
    cmykPass?.draw(resources.program)
  }

  function resize() {
    const bounds = host.getBoundingClientRect()
    width = Math.max(bounds.width, 1)
    height = Math.max(bounds.height, 1)
    // Keep at least one render pixel per CSS pixel, including 4K/ultrawide.
    // The old two-megapixel cap undersampled large screens before compositing.
    const hardwareLimit = Math.min(gl!.getParameter(gl!.MAX_RENDERBUFFER_SIZE) as number, gl!.getParameter(gl!.MAX_TEXTURE_SIZE) as number)
    const retinaBudget = Math.max(1, Math.sqrt(8_294_400 / (width * height)))
    // The rotated CMYK screens need supersampling even on a 1x display.
    // Native-only sampling produces large moire/checker patches at 1280x800.
    const desiredPixelRatio = cmykPass ? Math.max(2, window.devicePixelRatio || 1) : window.devicePixelRatio || 1
    const pixelRatio = Math.min(desiredPixelRatio, 2, retinaBudget, hardwareLimit / width, hardwareLimit / height)
    const nextWidth = Math.max(1, Math.round(width * pixelRatio))
    const nextHeight = Math.max(1, Math.round(height * pixelRatio))
    if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
      canvas.width = nextWidth
      canvas.height = nextHeight
    }
    const style = getComputedStyle(host)
    anchorX = Number(style.getPropertyValue('--scene-anchor-x').trim()) || 0.5
    anchorY = Number(style.getPropertyValue('--scene-anchor-y').trim()) || 0.5
    host.dataset.renderSize = `${canvas.width}x${canvas.height}`
    if (cmykPass) {
      try { cmykPass.resize(canvas.width, canvas.height, width, height) }
      catch (error) {
        cmykPass.dispose()
        cmykPass = null
        host.dataset.effect = 'none'
        host.dataset.effectError = error instanceof Error ? error.message : 'CMYK filter unavailable.'
      }
    }
    draw()
  }

  function tick(now: number) {
    frame = 0
    if (disposed || contextLost || !resources || !primaryReady || document.hidden || !inView || motionPreference.matches) return
    const elapsed = now - previousFrame
    if (elapsed >= 1000 / 30) {
      clock += Math.min(elapsed / 1000, 0.08)
      previousFrame = now
      pointerX += (targetX - pointerX) * 0.075
      pointerY += (targetY - pointerY) * 0.075
      draw()
    }
    frame = requestAnimationFrame(tick)
  }

  function updateActivity() {
    cancelAnimationFrame(frame)
    frame = 0
    previousFrame = performance.now()
    draw()
    if (!disposed && !contextLost && resources && primaryReady && !document.hidden && inView && !motionPreference.matches) {
      frame = requestAnimationFrame(tick)
    }
  }

  function initialize() {
    if (disposed || contextLost) return
    try {
      releaseResources()
      resources = createResources(gl!, grassOnly)
      try {
        cmykPass = createCmykPass(gl!, grassOnly ? { responsiveSize: () => [window.innerWidth, window.innerHeight] } : undefined)
        host.dataset.effect = 'halftone-cmyk'
        delete host.dataset.effectError
      } catch (error) {
        host.dataset.effect = 'none'
        host.dataset.effectError = error instanceof Error ? error.message : 'CMYK filter unavailable.'
      }
      resize()
      const error = gl!.getError()
      if (error !== gl!.NO_ERROR) throw new Error(`Landscape WebGL error ${error}.`)
      host.dataset.lighting = 'sun-shafts,terrain-relief,cloud-shadows,cloud-travel,layer-drift,grass-wind,camera-motion'
      delete host.dataset.glError
      if (primaryReady) activate()
    } catch (error) {
      releaseResources()
      host.dataset.renderer = 'fallback'
      host.dataset.glError = error instanceof Error ? error.message : 'Landscape renderer unavailable.'
      console.warn(host.dataset.glError)
    }
  }

  function uploadImage(index: number) {
    if (!resources || disposed || contextLost) return
    gl!.activeTexture(gl!.TEXTURE0 + index)
    gl!.bindTexture(gl!.TEXTURE_2D, resources.textures[index])
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, images[index])
  }

  function activate() {
    if (!resources || disposed || contextLost) return
    try {
      requiredImages.forEach(uploadImage)
      if (detailReady) uploadImage(3)
      resize()
      const error = gl!.getError()
      if (error !== gl!.NO_ERROR) throw new Error(`Landscape image upload error ${error}.`)
      // Reveal only after the first complete, filtered frame has been drawn.
      host.dataset.renderer = 'webgl'
      updateActivity()
      if (!detailStarted) {
        detailStarted = true
        // This optional 1 MB material must not compete with the first paint.
        detailTimer = window.setTimeout(() => {
          if (disposed) return
          images[3].src = imageSources[3]
          images[3].decode().then(() => {
            detailReady = true
            uploadImage(3)
            draw()
          }).catch(() => { /* The meadow remains complete without micro-detail. */ })
        }, 150)
      }
    } catch (error) {
      releaseResources()
      host.dataset.renderer = 'fallback'
      host.dataset.glError = error instanceof Error ? error.message : 'Landscape images unavailable.'
    }
  }

  function movePointer(event: PointerEvent) {
    if (!finePointer.matches || motionPreference.matches) return
    const bounds = host.getBoundingClientRect()
    targetX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1))
    targetY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1))
  }

  function resetPointer() { targetX = 0; targetY = 0 }
  function loseContext(event: Event) {
    event.preventDefault()
    contextLost = true
    cancelAnimationFrame(frame)
    // WebGL has already destroyed these objects. Old handles cannot be deleted
    // after restoration, when they belong to the previous context generation.
    resources = null
    cmykPass = null
    host.dataset.renderer = 'fallback'
  }
  function restoreContext() { contextLost = false; initialize() }

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  const visibilityObserver = new IntersectionObserver(entries => {
    inView = entries[0]?.isIntersecting ?? false
    updateActivity()
  })
  visibilityObserver.observe(host)
  motionPreference.addEventListener('change', updateActivity)
  document.addEventListener('visibilitychange', updateActivity)
  window.addEventListener('pointermove', movePointer, { passive: true })
  document.addEventListener('pointerleave', resetPointer)
  canvas.addEventListener('webglcontextlost', loseContext)
  canvas.addEventListener('webglcontextrestored', restoreContext)

  // Start network/decode work and compile both GPU passes in parallel.
  const primaryImages = Promise.all(requiredImages.map(index => images[index].decode()))
  initialize()
  primaryImages.then(() => {
    primaryReady = true
    activate()
  }).catch(() => {
    if (!disposed) {
      releaseResources()
      host.dataset.renderer = 'fallback'
    }
  })

  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    clearTimeout(detailTimer)
    resizeObserver.disconnect()
    visibilityObserver.disconnect()
    motionPreference.removeEventListener('change', updateActivity)
    document.removeEventListener('visibilitychange', updateActivity)
    window.removeEventListener('pointermove', movePointer)
    document.removeEventListener('pointerleave', resetPointer)
    canvas.removeEventListener('webglcontextlost', loseContext)
    canvas.removeEventListener('webglcontextrestored', restoreContext)
    releaseResources()
  }
}
