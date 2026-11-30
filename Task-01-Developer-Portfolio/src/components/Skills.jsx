import { learningSkills, skillGroups } from '../data/skills.js'
import SectionHeading from './SectionHeading.jsx'
import WindowCard from './WindowCard.jsx'

const groupTitle = 'font-display text-2xl font-extrabold uppercase italic'

function Skills() {
  return (
    <section id="skills" className="bg-grid border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
        <SectionHeading label="Skills" title="My technical" accent="toolkit" />

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {skillGroups.map(({ title, file, skills }) => (
            <li key={title}>
              <WindowCard file={file}>
                <div className="p-5">
                  <h3 className={groupTitle}>{title}</h3>
                  <ul className="mt-4 space-y-3 font-mono text-sm">
                    {skills.map((skill) => (
                      <li key={skill} className="flex gap-3">
                        <span aria-hidden="true" className="text-accent">
                          &gt;
                        </span>
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </WindowCard>
            </li>
          ))}
        </ul>

        <div className="mt-5 rounded-xl border border-dashed border-accent bg-surface p-5 sm:p-6">
          <h3 className={groupTitle}>
            Currently <span className="text-accent">learning</span>
          </h3>
          <ul className="mt-4 flex flex-wrap gap-3 font-mono text-sm">
            {learningSkills.map((skill) => (
              <li key={skill} className="rounded-lg border border-line px-3 py-2 text-muted">
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default Skills