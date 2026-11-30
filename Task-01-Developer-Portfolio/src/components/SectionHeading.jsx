function SectionHeading({ label, title, accent }) {
  return (
    <div>
      <p className="font-mono text-sm text-accent">&lt;/&gt; {label}</p>
      <h2 className="mt-3 font-display text-5xl leading-[0.95] font-extrabold uppercase italic sm:text-6xl">
        {title} <span className="text-accent">{accent}</span>
      </h2>
    </div>
  )
}

export default SectionHeading