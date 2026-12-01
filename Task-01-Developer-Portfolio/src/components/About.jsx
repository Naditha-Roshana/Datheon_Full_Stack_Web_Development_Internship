import { profile } from '../data/profile.js'
import { ArrowIcon } from './Icons.jsx'
import Reveal from './Reveal.jsx'
import SectionHeading from './SectionHeading.jsx'
import WindowCard from './WindowCard.jsx'

const cardStyle = 'h-full rounded-xl border border-line bg-surface p-5 sm:p-6'

function About() {
  const { name, location, about, education, internship, resume } = profile
  const details = [
    ['name', name],
    ['degree', education.course],
    ['location', location],
    ['goal', about.goal],
  ]

  return (
    <section id="about" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <div>
            <SectionHeading label="About me" title="Turning ideas into" accent="working software" />
            <Reveal delay={200} className="mt-8 max-w-xl space-y-4 text-lg text-muted">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </Reveal>
          </div>

          <Reveal delay={300} className="lift">
            <WindowCard file="about.js">
              <div className="p-5 font-mono text-sm leading-7 wrap-break-word sm:p-6">
                <p>
                  <span className="text-accent">const</span> developer = {'{'}
                </p>
                {details.map(([key, value]) => (
                  <p key={key} className="pl-5">
                    {key}: <span className="text-accent">&quot;{value}&quot;</span>,
                  </p>
                ))}
                <p>{'}'}</p>
              </div>
            </WindowCard>
          </Reveal>
        </div>

        <h3 className="mt-14 font-display text-3xl font-extrabold uppercase italic">
          Resume <span className="text-accent">credentials</span>
        </h3>

        <ul className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <Reveal as="li" className="lift">
            <article className={cardStyle}>
              <p className="font-mono text-xs text-accent">Education</p>
              <div className="mt-4 flex flex-wrap items-center gap-5">
                <img
                  src={education.logo}
                  alt=""
                  width="275"
                  height="90"
                  className="h-auto w-44 rounded-lg"
                />
                <div>
                  <h4 className="text-lg font-semibold">{education.course}</h4>
                  <p className="text-muted">{education.institute}</p>
                  <p className="text-sm text-muted">{education.status}</p>
                </div>
              </div>
            </article>
          </Reveal>

          <Reveal as="li" delay={150} className="lift">
            <article className={cardStyle}>
              <p className="font-mono text-xs text-accent">Internship</p>
              <h4 className="mt-4 text-lg font-semibold">{internship}</h4>
              <p className="text-sm text-muted">In progress</p>
            </article>
          </Reveal>
        </ul>

        {/* Appears after you add a CV file and set "resume" in profile.js */}
        {resume && (
          <a
            href={resume}
            download
            className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-on-accent transition hover:opacity-90 sm:w-fit"
          >
            Download CV <ArrowIcon />
          </a>
        )}
      </div>
    </section>
  )
}

export default About