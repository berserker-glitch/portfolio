export type Point3D = readonly [number, number, number]
export type SculptureForm = 'knot' | 'orbit'

/** A closed tube around a (2, 3) torus knot or a circle, in normalized space. */
export function surfacePoint(u: number, v: number, form: SculptureForm): Point3D {
  const knot = form === 'knot'
  const winding = knot ? 2 : 1
  const radius = knot ? 0.7 + 0.23 * Math.cos(3 * u) : 0.82
  const radiusDerivative = knot ? -0.69 * Math.sin(3 * u) : 0
  const angle = winding * u
  const x = radius * Math.cos(angle)
  const y = radius * Math.sin(angle)
  const z = knot ? 0.23 * Math.sin(3 * u) : 0
  const dx = radiusDerivative * Math.cos(angle) - winding * radius * Math.sin(angle)
  const dy = radiusDerivative * Math.sin(angle) + winding * radius * Math.cos(angle)
  const dz = knot ? 0.69 * Math.cos(3 * u) : 0
  const tangentLength = Math.hypot(dx, dy, dz)
  const planarLength = Math.hypot(dx, dy)
  const nx = -dy / planarLength
  const ny = dx / planarLength
  const bx = -(dz / tangentLength) * ny
  const by = (dz / tangentLength) * nx
  const bz = (dx * ny - dy * nx) / tangentLength
  const tube = knot ? 0.175 : 0.235

  return [
    x + tube * (Math.cos(v) * nx + Math.sin(v) * bx),
    y + tube * (Math.cos(v) * ny + Math.sin(v) * by),
    z + tube * Math.sin(v) * bz,
  ]
}

export function createSurface(form: SculptureForm, segments = 112, sides = 16): Float32Array {
  const points = new Float32Array(segments * sides * 3)
  for (let segment = 0; segment < segments; segment++) {
    for (let side = 0; side < sides; side++) {
      const point = surfacePoint(segment / segments * Math.PI * 2, side / sides * Math.PI * 2, form)
      points.set(point, (segment * sides + side) * 3)
    }
  }
  return points
}
