import { useEffect, useRef, useState } from 'react'
import { projects } from './projectData'
import type { Project } from './projectData'
import Arrow from '../Arrow'
import './projects.css'

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [view, setView] = useState<'grid' | 'list'>('grid')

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
    if (!element.open) {
      element.showModal()
      element.scrollTop = 0
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [selected])

  return (
    <section className="projects shell" id="work" aria-labelledby="work-heading" tabIndex={-1}>
      <header className="projects-heading">
        <h2 id="work-heading">Selected work <sup>({projects.length})</sup></h2>
        <div className="view-options" role="group" aria-label="Project layout">
          <button type="button" aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M1 1h6v6H1zm8 0h6v6H9zM1 9h6v6H1zm8 0h6v6H9z" />
            </svg>
            Grid
          </button>
          <button type="button" aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')}>
            <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M1 3h14M1 8h14M1 13h14" />
            </svg>
            List
          </button>
        </div>
      </header>
      <div className="projects-list" data-view={view}>
        {projects.map(project => (
          <article className="project-card" data-project={project.id} key={project.id}>
            <div className="project-content">
              <img
                className="project-preview"
                src={project.preview}
                alt=""
                width={1280}
                height={800}
                loading="lazy"
                decoding="async"
                style={{ backgroundColor: project.previewBackground }}
              />
            </div>
            <h3>
              <button className="project-open" type="button" aria-haspopup="dialog" aria-controls="project-dialog" onClick={() => setSelected(project)}>
                {project.name}<Arrow />
              </button>
            </h3>
            <p className="project-category">{project.category}</p>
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
            <img src={selected.preview} width="1280" height="800" className="dialog-preview" alt={`${selected.name} preview`} />
            <p className="project-category">{selected.category}</p>
            <h2 id="project-dialog-title">{selected.name}</h2>
            <p className="project-overview">{selected.description}</p>
            <p className="project-detail">{selected.overview}</p>
            <ul className="project-features">{selected.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
            <div className="project-dialog-bottom">
              <ul className="project-stack" aria-label="Technologies">{selected.stack.map(technology => <li key={technology}>{technology}</li>)}</ul>
              {selected.externalLink && <a className="project-external-link" href={selected.externalLink.href} target="_blank" rel="noopener noreferrer">{selected.externalLink.label}<Arrow /></a>}
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
