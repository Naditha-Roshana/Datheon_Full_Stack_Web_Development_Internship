import { useEffect, useRef } from 'react'
import { ArrowIcon, CloseIcon } from './Icons.jsx'

const subheading = 'font-mono text-xs text-accent'

function ProjectModal({ project, onClose }) {
  const dialogRef = useRef(null)

  // showModal() keeps keyboard focus inside the dialog and enables Escape.
  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const close = () => dialogRef.current.close()

  const details = [
    ['Status', project.status],
    ['Category', project.category],
    ['Type', project.type],
    ['My role', project.role],
  ].filter(([, value]) => value)

  const links = [
    ['Live demo', project.live],
    ['View code on GitHub', project.github],
  ].filter(([, url]) => url)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-title"
      onClose={(event) => {
        if (!event.currentTarget.open) onClose()
      }}
      onClick={(event) => {
        // A click on the dimmed backdrop targets the dialog itself.
        if (event.target === event.currentTarget) close()
      }}
      className="m-auto max-h-[90svh] w-[min(48rem,calc(100%-2rem))] overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-0 text-ink backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div>
        <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-line bg-surface px-5 py-3">
          <span className="truncate font-mono text-xs text-muted">{project.id}</span>
          <button
            type="button"
            onClick={close}
            aria-label="Close project details"
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-line transition hover:border-accent hover:text-accent"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="space-y-8 p-5 sm:p-8">
          <div>
            <h3
              id="project-title"
              className="font-display text-4xl leading-none font-extrabold uppercase italic sm:text-5xl"
            >
              {project.title}
            </h3>
            <p className="mt-4 text-lg text-muted">{project.overview || project.summary}</p>
          </div>

          {details.length > 0 && (
            <dl className="grid grid-cols-2 gap-5 border-t border-line pt-6">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className={subheading}>{label}</dt>
                  <dd className="mt-1 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {project.technologies.length > 0 && (
            <div className="border-t border-line pt-6">
              <h4 className={subheading}>Technologies</h4>
              <ul className="mt-3 flex flex-wrap gap-2 font-mono text-sm">
                {project.technologies.map((item) => (
                  <li key={item} className="rounded border border-line px-3 py-1.5">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.features.length > 0 && (
            <div className="border-t border-line pt-6">
              <h4 className={subheading}>Key features</h4>
              <ul className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {project.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <span aria-hidden="true" className="text-accent">
                      &gt;
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-3 border-t border-line pt-6">
            {links.map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-lg bg-accent px-5 py-3 font-semibold text-on-accent transition hover:opacity-90"
              >
                {label} <ArrowIcon />
              </a>
            ))}
            {links.length === 0 && <p className="text-muted">Project links will be added soon.</p>}
          </div>
        </div>
      </div>
    </dialog>
  )
}

export default ProjectModal