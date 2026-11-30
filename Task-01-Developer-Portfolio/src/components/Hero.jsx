import { profile } from '../data/profile.js'
import { ArrowIcon } from './Icons.jsx'

function Command({ command, children }) {
  return (
    <div>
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
      {/* Soft green glow behind the terminal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 right-0 size-96 rounded-full bg-accent/15 blur-3xl"
      />

      <div className="relative mx-auto grid min-h-svh max-w-6xl items-center gap-14 px-5 pt-28 pb-16 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="font-mono text-sm text-accent">&lt;/&gt; {profile.title}</p>

          <h1 className="mt-4 font-display text-[clamp(3.5rem,18vw,5.5rem)] leading-[0.88] font-extrabold uppercase italic lg:text-[7rem]">
            <span className="block">{first}</span>{' '}
            <span className="block text-accent">{highlight}</span>{' '}
            <span className="block">{last}</span>
          </h1>

          <p className="mt-6 max-w-md text-lg text-muted">{profile.intro}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-on-accent transition hover:opacity-90"
            >
              View projects <ArrowIcon />
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-line bg-surface px-6 py-3 font-semibold transition hover:border-accent hover:text-accent"
            >
              GitHub profile
            </a>
          </div>
        </div>

        <div className="w-full max-w-lg lg:justify-self-end">
          <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-accent/10 lg:-rotate-2">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <span className="size-3 rounded-full bg-red-500" />
              <span className="size-3 rounded-full bg-yellow-400" />
              <span className="size-3 rounded-full bg-green-500" />
              <span className="ml-3 font-mono text-xs text-muted">~/portfolio</span>
            </div>

            <div className="space-y-4 p-5 font-mono text-sm sm:p-6">
              <Command command="whoami">{profile.name}</Command>
              <Command command="cat role.txt">{profile.title}</Command>
              <Command command="cat internship.txt">{profile.internship}</Command>
              <Command command="ls stack/">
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
                <span className="inline-block h-4 w-2 bg-accent align-middle motion-safe:animate-pulse" />
              </p>
            </div>
          </div>

          <a
            href="#contact"
            className="mt-8 ml-auto flex w-fit -skew-x-6 items-center gap-4 border-2 border-accent px-6 py-3 font-display text-2xl font-extrabold uppercase italic transition hover:bg-accent hover:text-on-accent"
          >
            Let&apos;s build together <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero