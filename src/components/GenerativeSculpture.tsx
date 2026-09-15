import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { createSurface } from '../lib/sculpture'
import type { SculptureForm } from '../lib/sculpture'

const segments = 112
const sides = 16
const knot = createSurface('knot', segments, sides)
const orbit = createSurface('orbit', segments, sides)

export default function GenerativeSculpture() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLElement>(null)
  const [form, setForm] = useState<SculptureForm>('knot')
  const [paused, setPaused] = useState(false)
  const reducedMotion = useReducedMotion()
  const options = useRef({ form, paused, reducedMotion })

  useEffect(() => {
    options.current = { form, paused, reducedMotion }
    frameRef.current?.dispatchEvent(new Event('sculpture-change'))
  }, [form, paused, reducedMotion])

  useEffect(() => {
    const canvas = canvasRef.current
    const frame = frameRef.current
    if (!canvas || !frame) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let width = 0
    let height = 0
    let animationFrame = 0
    let previousTime = 0
    let rotation = -0.5
    let blend = 0
    let pointerX = 0
    let pointerY = 0
    let tiltX = 0
    let tiltY = 0
    let visible = true
    let disposed = false
    const projected = new Float32Array(segments * sides * 3)

    const draw = (time: number) => {
      animationFrame = 0
      if (disposed || !visible || document.hidden) return
      const { form: currentForm, paused: isPaused, reducedMotion: reduce } = options.current
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 1 / 60
      previousTime = time
      const targetBlend = currentForm === 'orbit' ? 1 : 0
      const smooth = 1 - Math.exp(-delta * 5)
      blend = reduce ? targetBlend : blend + (targetBlend - blend) * smooth
      tiltX = reduce ? 0 : tiltX + (pointerX - tiltX) * smooth
      tiltY = reduce ? 0 : tiltY + (pointerY - tiltY) * smooth
      if (!isPaused && !reduce) rotation += delta * 0.075
      const yaw = rotation + tiltX * 0.25
      const pitch = 0.62 + tiltY * 0.25
      const cy = Math.cos(yaw), sy = Math.sin(yaw)
      const cx = Math.cos(pitch), sx = Math.sin(pitch)
      const scale = Math.min(width, height) * 0.345
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < knot.length; i += 3) {
        const x = knot[i] + (orbit[i] - knot[i]) * blend
        const y = knot[i + 1] + (orbit[i + 1] - knot[i + 1]) * blend
        const z = knot[i + 2] + (orbit[i + 2] - knot[i + 2]) * blend
        const rx = x * cy + z * sy
        const rz = z * cy - x * sy
        const ry = y * cx - rz * sx
        const depth = y * sx + rz * cx
        const perspective = 4.5 / (4.5 - depth)
        projected[i] = width * 0.5 + rx * scale * perspective
        projected[i + 1] = height * 0.5 + ry * scale * perspective
        projected[i + 2] = depth
      }

      // Draw by depth in eight batches instead of issuing a stroke per edge.
      for (let layer = 0; layer < 8; layer++) {
        ctx.beginPath()
        ctx.strokeStyle = `rgba(184, 201, 165, ${0.1 + layer * 0.085})`
        ctx.lineWidth = 0.65 + layer * 0.055
        for (let segment = 0; segment < segments; segment++) {
          for (let side = 0; side < sides; side++) {
            const index = (segment * sides + side) * 3
            const depthLayer = Math.min(7, Math.max(0, Math.floor((projected[index + 2] + 1.2) / 2.4 * 8)))
            if (depthLayer !== layer) continue
            const across = (segment * sides + (side + 1) % sides) * 3
            const along = (((segment + 1) % segments) * sides + side) * 3
            ctx.moveTo(projected[index], projected[index + 1])
            ctx.lineTo(projected[across], projected[across + 1])
            ctx.moveTo(projected[index], projected[index + 1])
            ctx.lineTo(projected[along], projected[along + 1])
          }
        }
        ctx.stroke()
      }

      const settling = Math.abs(targetBlend - blend) > 0.001 || Math.abs(pointerX - tiltX) > 0.001 || Math.abs(pointerY - tiltY) > 0.001
      if (!reduce && (!isPaused || settling)) animationFrame = requestAnimationFrame(draw)
    }

    const requestDraw = () => {
      if (disposed || animationFrame || !visible || document.hidden) return
      animationFrame = requestAnimationFrame(draw)
    }
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      requestDraw()
    }
    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || options.current.reducedMotion) return
      const rect = canvas.getBoundingClientRect()
      pointerX = (event.clientX - rect.left) / rect.width - 0.5
      pointerY = (event.clientY - rect.top) / rect.height - 0.5
      requestDraw()
    }
    const pointerLeave = () => { pointerX = 0; pointerY = 0; requestDraw() }
    const visibilityChange = () => {
      previousTime = 0
      if (document.hidden) { cancelAnimationFrame(animationFrame); animationFrame = 0 }
      else requestDraw()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      previousTime = 0
      if (visible) requestDraw()
      else { cancelAnimationFrame(animationFrame); animationFrame = 0 }
    }, { threshold: 0 })
    const resizeObserver = new ResizeObserver(resize)
    observer.observe(canvas)
    resizeObserver.observe(canvas)
    canvas.addEventListener('pointermove', pointerMove, { passive: true })
    canvas.addEventListener('pointerleave', pointerLeave)
    frame.addEventListener('sculpture-change', requestDraw)
    document.addEventListener('visibilitychange', visibilityChange)
    resize()

    return () => {
      disposed = true
      cancelAnimationFrame(animationFrame)
      observer.disconnect()
      resizeObserver.disconnect()
      canvas.removeEventListener('pointermove', pointerMove)
      canvas.removeEventListener('pointerleave', pointerLeave)
      frame.removeEventListener('sculpture-change', requestDraw)
      document.removeEventListener('visibilitychange', visibilityChange)
    }
  }, [])

  return (
    <figure className="sculpture" ref={frameRef} aria-label="Interactive generative sculpture">
      <div className="sculpture-caption" aria-hidden="true"><span className="sculpture-cross">+</span> A little code. A little curiosity.</div>
      <div className="sculpture-stage">
        <div className="sculpture-guide sculpture-guide-outer" aria-hidden="true" />
        <div className="sculpture-guide sculpture-guide-inner" aria-hidden="true" />
        <canvas ref={canvasRef} role="img" aria-label={`A three-dimensional wireframe ${form === 'knot' ? 'torus knot' : 'orbit'}. Use the shape buttons below to change its geometry.`} />
        <span className="sculpture-axis sculpture-axis-top" aria-hidden="true">y</span>
        <span className="sculpture-axis sculpture-axis-right" aria-hidden="true">x</span>
      </div>
      <figcaption className="sculpture-bottom">
        <span className="sculpture-caption-label">Built with mathematics</span>
        <div className="sculpture-controls" role="group" aria-label="Sculpture controls">
          <button type="button" aria-pressed={form === 'knot'} onClick={() => setForm('knot')}>Knot</button>
          <button type="button" aria-pressed={form === 'orbit'} onClick={() => setForm('orbit')}>Orbit</button>
          <button type="button" className="sculpture-pause" aria-label={paused ? 'Play sculpture rotation' : 'Pause sculpture rotation'} aria-pressed={paused} disabled={Boolean(reducedMotion)} title={reducedMotion ? 'Rotation is off for reduced motion' : undefined} onClick={() => setPaused(value => !value)}>
            {paused || reducedMotion ? <Play size={13} strokeWidth={1.5} /> : <Pause size={13} strokeWidth={1.5} />}
          </button>
        </div>
      </figcaption>
    </figure>
  )
}
