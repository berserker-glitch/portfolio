type RGB = readonly [number, number, number]
type Grade = { gain: RGB; lift: RGB; saturation: number; contrast: number }

const luma: RGB = [0.2126, 0.7152, 0.0722]
const balance: RGB = [1.015, 1, 0.985]
const lift: RGB = [0.003, 0.004, 0.004]

// The separate photographs need white-balance correction before receiving
// the same restrained, warm-sage finish. Preserve alpha on every layer.
function colorMatrix(grade: Grade) {
  const matrix: number[] = []
  for (let channel = 0; channel < 3; channel++) {
    const saturation = luma.map((weight, index) => weight * (1 - grade.saturation) + (index === channel ? grade.saturation : 0))
    const scale = grade.contrast * balance[channel]
    const offset = saturation.reduce((sum, weight, index) => sum + weight * grade.lift[index], 0)
    matrix.push(...saturation.map((weight, index) => weight * grade.gain[index] * scale), 0,
      (offset + 0.4 * (1 - grade.contrast)) * balance[channel] + lift[channel])
  }
  return [...matrix, 0, 0, 0, 1, 0]
}

const grass = colorMatrix({ gain: [0.8558, 0.87154, 0.88466], lift: [0.01083, 0.00844, 0.02639], saturation: 0.72, contrast: 0.95 })

export const sceneColorGrades = {
  sky: colorMatrix({ gain: [0.87, 0.98, 1.04], lift: [0.065, -0.006, -0.042], saturation: 0.93, contrast: 0.99 }),
  hills: colorMatrix({ gain: [1.06, 0.99, 0.82], lift: [0.008, 0.004, 0.012], saturation: 0.88, contrast: 1.04 }),
  grass,
  // Lift the hillside photograph before lighting and ink, keeping the
  // hero's color balance and the cutout's original alpha row.
  workGrass: grass.map((value, index) => index < 15
    ? value * 1.18 + (index % 5 === 4 ? 0.045 : 0)
    : value),
}

// Generate the GLSL and SVG filters from the same matrices so loss of WebGL
// cannot bring back the mismatched original palette.
export const sceneColorGLSL = Object.entries(sceneColorGrades).map(([name, matrix]) => {
  const rows = [0, 5, 10].map(start => `dot(color, vec3(${matrix.slice(start, start + 3).map(value => value.toFixed(6)).join(', ')})) + ${matrix[start + 4].toFixed(6)}`)
  return `vec3 grade${name[0].toUpperCase() + name.slice(1)}(vec3 color) { return vec3(${rows.join(', ')}); }`
}).join('\n')
