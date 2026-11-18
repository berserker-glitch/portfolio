import { useEffect, useRef, useState } from 'react'
import { projects } from './projectData'
import type { Project } from './projectData'
import { mountProjectStack } from './projectStack'
import './projects.css'

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (list.current) return mountProjectStack(list.current)
  }, [])

  const closeProject = () => {
    dialog.current?.close()
    setSelected(null)
  }

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (!selected) {
      if (element.open) element.close()
      return
    }
    if (!element.open) element.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [selected])

  return (
    <section className="projects" id="work" aria-labelledby="work-heading" tabIndex={-1}>
      <div className="projects-shell">
        <header className="projects-heading">
          <h2 id="work-heading">Selected work</h2>
          <p>Web apps, business websites, and a desktop tool.</p>
        </header>
      </div>

      <div className="projects-list" ref={list}>
        {projects.map(project => (
          <article
            className="project-card"
            data-project={project.id}
            key={project.id}
            aria-labelledby={`title-${project.id}`}
          >
            <div className="project-identity">
              <p className="project-category">{project.category}</p>
              <h3 id={`title-${project.id}`}>
                <button className="project-open" type="button" aria-haspopup="dialog" aria-controls="project-dialog" onClick={() => setSelected(project)}>
                  <span>{project.name}</span><span className="project-open-arrow" aria-hidden="true">↗</span>
                </button>
              </h3>
              <div className="project-caption">
                <p className="project-description">{project.description}</p>
                <ul className="project-stack" aria-label={`${project.name} technologies`}>
                  {project.stack.map(technology => <li key={technology}>{technology}</li>)}
                </ul>
              </div>
            </div>
            <div className="project-content">
              <svg
                className="project-preview"
                viewBox="0 0 1120 720"
                role="img"
                aria-label={`${project.name} screenshot`}
                style={{ backgroundColor: project.previewBackground }}
              >
                <defs>
                  <clipPath id={`preview-window-${project.id}`}>
                    <rect x="118" y="108" width="1120" height="700" rx="28" />
                  </clipPath>
                </defs>
                <image
                  href={project.preview}
                  x="118"
                  y="108"
                  width="1120"
                  height="700"
                  clipPath={`url(#preview-window-${project.id})`}
                />
              </svg>
            </div>
          </article>
        ))}
      </div>

      <dialog
        id="project-dialog"
        className="project-dialog"
        ref={dialog}
        aria-labelledby="project-dialog-title"
        onClose={() => {
          if (!dialog.current?.open) setSelected(null)
        }}
        onCancel={event => {
          event.preventDefault()
          closeProject()
        }}
        onClick={event => {
          if (event.target !== event.currentTarget) return
          const bounds = event.currentTarget.getBoundingClientRect()
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeProject()
        }}
      >
        <div className="project-dialog-top">
          <span>Project notes</span>
          <button className="project-dialog-close" type="button" onClick={closeProject}>Close <span aria-hidden="true">×</span></button>
        </div>
        {selected && (
          <div className="project-dialog-content">
            <p className="project-category">{selected.category}</p>
            <h2 id="project-dialog-title">{selected.name}</h2>
            <p className="project-overview">{selected.overview}</p>
            <ul className="project-features">{selected.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
            <div className="project-dialog-bottom">
              <ul className="project-stack" aria-label="Technologies">{selected.stack.map(technology => <li key={technology}>{technology}</li>)}</ul>
              {selected.externalLink && <a className="project-external-link" href={selected.externalLink.href} target="_blank" rel="noopener noreferrer">{selected.externalLink.label}<span aria-hidden="true">↗</span></a>}
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
