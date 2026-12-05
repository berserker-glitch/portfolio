import { useEffect, useRef } from 'react'
import { mountMeadowRenderer } from './sceneRenderer'
import { sceneColorGrades } from './sceneColor'
import './meadow.css'

export default function MeadowScene() {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvas.current || !host.current) return
    return mountMeadowRenderer(canvas.current, host.current)
  }, [])

  return (
    <div ref={host} className="meadow-scene" aria-hidden="true" data-renderer="loading">
      <svg className="scene-color-filters" width="0" height="0" focusable="false">
        <defs>
          {Object.entries(sceneColorGrades).map(([name, matrix]) => (
            <filter key={name} id={`meadow-${name}-grade`} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={matrix.join(' ')} />
            </filter>
          ))}
        </defs>
      </svg>
      <div className="meadow-fallback">
        <img className="scene-layer scene-sky" src="/scene/sky.webp" alt="" decoding="async" fetchPriority="high" />
        <img className="scene-layer scene-hills" src="/scene/distant-hills.webp" alt="" decoding="async" />
        <img className="scene-layer scene-grass" src="/scene/foreground-detail.webp" alt="" decoding="async" fetchPriority="high" />
      </div>
      <canvas className="meadow-canvas" ref={canvas} />
    </div>
  )
}
