import { learningSkills, skillGroups } from '../data/skills.js'
import Reveal from './Reveal.jsx'
import SectionHeading from './SectionHeading.jsx'
import WindowCard from './WindowCard.jsx'

const groupTitle = 'font-display text-2xl font-extrabold uppercase italic'

function Skills() {
  return (
    <section id="skills" className="bg-grid border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20 lg:py-28">
        <SectionHeading
          label="Skills"
          title="My technical"
          accent="toolkit"
          intro="The tools I work with, and what I am learning next."
        />

        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {skillGroups.map(({ title, file, skills }, index) => (
            <Reveal as="li" key={title} delay={index * 150} className="lift">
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
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-5 rounded-xl border border-dashed border-accent bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-3">
            {/* Live "in progress" dot */}
            <span aria-hidden="true" className="relative flex size-3">
              <span className="absolute inset-0 rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
              <span className="relative size-3 rounded-full bg-accent" />
            </span>
            <h3 className={groupTitle}>
              Currently <span className="text-accent">learning</span>
            </h3>
          </div>
          <ul className="mt-4 flex flex-wrap gap-3 font-mono text-sm">
            {learningSkills.map((skill) => (
              <li
                key={skill}
                className="rounded-lg border border-line px-3 py-2 text-muted transition hover:border-accent hover:text-accent"
              >
                {skill}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

export default Skills