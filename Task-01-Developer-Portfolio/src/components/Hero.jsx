import { profile } from '../data/profile.js'
import { ArrowIcon } from './Icons.jsx'

// Sets how long an element waits before it animates in.
const after = (ms) => ({ '--delay': `${ms}ms` })

function Command({ command, delay, children }) {
  return (
    <div className="rise" style={after(delay)}>
      <p>
        <span className="text-accent">$</span> {command}
      </p>
      <div className="mt-1 pl-4 text-muted">{children}</div>
    </div>
  )
}

function Hero() {
  const [first, highlight, last] = profile.headline

  return (
    <section id="home" className="bg-grid relative overflow-hidden">
      {/* Slowly pulsing glow behind the terminal */}
      <div
        aria-hidden="true"
        className="glow pointer-events-none absolute top-1/4 right-0 size-96 rounded-full bg-accent/15 blur-3xl"
      />

      <div className="relative mx-auto grid min-h-svh max-w-6xl grid-cols-1 items-center gap-12 px-5 pt-24 pb-16 sm:pt-28 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div>
          <p className="rise font-mono text-sm text-accent">&lt;/&gt; {profile.title}</p>

          <h1 className="mt-4 font-display text-[clamp(3.5rem,18vw,5.5rem)] leading-[0.88] font-extrabold uppercase italic lg:text-[7rem]">
            <span className="rise block" style={after(100)}>
              {first}
            </span>{' '}
            <span className="rise block text-accent" style={after(200)}>
              {highlight}
            </span>{' '}
            <span className="rise block" style={after(300)}>
              {last}
            </span>
          </h1>

          <p className="rise mt-6 max-w-md text-lg text-muted" style={after(400)}>
            {profile.intro}
          </p>

          <div className="rise mt-8 flex flex-col gap-3 sm:flex-row" style={after(500)}>
            <a
              href="/projects"
              className="flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-on-accent transition hover:opacity-90"
            >
              View projects <ArrowIcon />
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-line bg-surface px-6 py-3 text-center font-semibold transition hover:border-accent hover:text-accent"
            >
              GitHub profile
            </a>
          </div>
        </div>

        <div className="rise w-full max-w-lg justify-self-center lg:justify-self-end" style={after(300)}>
          <div className="float">
            <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-accent/10 lg:-rotate-2">
              <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                <span className="size-3 rounded-full bg-red-500" />
                <span className="size-3 rounded-full bg-yellow-400" />
                <span className="size-3 rounded-full bg-green-500" />
                <span className="ml-3 font-mono text-xs text-muted">~/portfolio</span>
              </div>

              <div className="space-y-4 p-5 font-mono text-sm wrap-break-word sm:p-6">
                <Command command="whoami" delay={600}>
                  {profile.name}
                </Command>
                <Command command="cat role.txt" delay={850}>
                  {profile.title}
                </Command>
                <Command command="cat internship.txt" delay={1100}>
                  {profile.internship}
                </Command>
                <Command command="ls stack/" delay={1350}>
                  <ul className="flex flex-wrap gap-2">
                    {profile.stack.map((item) => (
                      <li key={item} className="rounded border border-line px-2 py-1 text-accent">
                        {item}
                      </li>
                    ))}
                  </ul>
                </Command>
                <p aria-hidden="true">
                  <span className="text-accent">$</span>{' '}
                  <span className="blink inline-block h-4 w-2 bg-accent align-middle" />
                </p>
              </div>
            </div>
          </div>

          <a
            href="/contact"
            className="mx-auto mt-8 flex w-fit -skew-x-6 items-center gap-4 border-2 border-accent px-6 py-3 font-display text-2xl font-extrabold uppercase italic transition hover:bg-accent hover:text-on-accent lg:mr-0"
          >
            Let&apos;s build together <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero