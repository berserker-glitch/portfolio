import { useEffect, useRef } from 'react'
import { mountMeadowRenderer } from '../hero/sceneRenderer'

export default function HalftoneGrass() {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = host.current
    const surface = canvas.current
    if (!element || !surface) return

    let release: (() => void) | undefined
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting) || release) return
      release = mountMeadowRenderer(surface, element, { grassOnly: true, grassSource: '/scene/work-hillsides.webp' })
      observer.disconnect()
    })
    const heading = element.closest('.projects')?.querySelector('.projects-heading')
    if (heading) observer.observe(heading)
    observer.observe(element)

    return () => {
      observer.disconnect()
      release?.()
    }
  }, [])

  return (
    <div className="projects-grass" ref={host} data-renderer="loading">
      <img src="/scene/work-hillsides.webp" alt="" loading="lazy" decoding="async" />
      <canvas ref={canvas} />
    </div>
  )
}
