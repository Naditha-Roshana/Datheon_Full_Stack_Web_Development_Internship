import { useState } from 'react'
import { moreProjectsUrl, projects } from '../data/projects.js'
import { ArrowIcon } from './Icons.jsx'
import ProjectModal from './ProjectModal.jsx'
import SectionHeading from './SectionHeading.jsx'
import WindowCard from './WindowCard.jsx'

function Projects() {
  const [selected, setSelected] = useState(null)

  return (
    <section id="projects" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
        <SectionHeading label="Projects" title="Selected" accent="work" />

        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {projects.map((project, index) => (
            <li key={project.id} className="relative *:transition hover:*:border-accent">
              <WindowCard file={project.id}>
                <div className="p-5 sm:p-6">
                  <p className="font-mono text-xs text-accent">
                    {String(index + 1).padStart(2, '0')}
                    {project.status && ` / ${project.status}`}
                  </p>
                  <h3 className="mt-3 font-display text-3xl font-extrabold uppercase italic">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-muted">{project.summary}</p>

                  {project.technologies.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2 font-mono text-xs">
                      {project.technologies.map((item) => (
                        <li key={item} className="rounded border border-line px-2 py-1">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* The after: classes make the whole card clickable. */}
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    aria-label={`View details: ${project.title}`}
                    className="mt-6 flex cursor-pointer items-center gap-2 font-semibold text-accent after:absolute after:inset-0"
                  >
                    View details <ArrowIcon />
                  </button>
                </div>
              </WindowCard>
            </li>
          ))}
        </ul>

        <a
          href={moreProjectsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-8 flex w-fit items-center gap-2 rounded-lg border border-line bg-surface px-6 py-3 font-semibold transition hover:border-accent hover:text-accent"
        >
          More projects on my website <ArrowIcon />
        </a>
      </div>

      {selected && <ProjectModal project={selected} onClose={() => setSelected(null)} />}
    </section>
  )
}

export default Projects