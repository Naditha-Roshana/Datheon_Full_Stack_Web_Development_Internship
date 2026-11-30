import { profile } from '../data/profile.js'
import SectionHeading from './SectionHeading.jsx'
import WindowCard from './WindowCard.jsx'

function About() {
  const { name, location, about, education } = profile
  const details = [
    ['name', name],
    ['degree', education.course],
    ['location', location],
    ['goal', about.goal],
  ]

  return (
    <section id="about" className="border-t border-line">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.15fr_1fr] lg:py-28">
        <div>
          <SectionHeading label="About me" title="Turning ideas into" accent="working software" />
          <div className="mt-8 max-w-xl space-y-4 text-lg text-muted">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="space-y-5">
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

          <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
            <p className="font-mono text-xs text-accent">Education</p>
            <div className="mt-4 flex flex-wrap items-center gap-5">
              <img src={education.logo} alt="" className="h-auto w-44 rounded-lg" />
              <div>
                <h3 className="text-lg font-semibold">{education.course}</h3>
                <p className="text-muted">{education.institute}</p>
                <p className="text-sm text-muted">{education.status}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About