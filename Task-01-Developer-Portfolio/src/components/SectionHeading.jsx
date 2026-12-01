import { useInView } from '../hooks/useInView.js'

// A small loading bar runs first, then the title and intro appear.
function SectionHeading({ label, title, accent, intro }) {
  const [ref, inView] = useInView()

  return (
    <div ref={ref} className={`section-intro ${inView ? 'is-visible' : ''}`}>
      <p className="font-mono text-sm text-accent">&lt;/&gt; {label}</p>
      <span
        aria-hidden="true"
        className="section-loader mt-2 block h-0.5 w-32 overflow-hidden rounded-full bg-line"
      >
        <span className="block h-full bg-accent" />
      </span>
      <h2 className="mt-4 font-display text-5xl leading-[0.95] font-extrabold uppercase italic sm:text-6xl">
        {title} <span className="text-accent">{accent}</span>
      </h2>
      {intro && <p className="mt-4 max-w-xl text-lg text-muted">{intro}</p>}
    </div>
  )
}

export default SectionHeading