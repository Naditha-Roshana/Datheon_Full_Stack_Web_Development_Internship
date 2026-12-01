import { useEffect } from 'react'
import { profile } from '../data/profile.js'

// Short opening screen. Visitors who prefer reduced motion skip it.
function Loader({ onDone }) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(onDone, reduced ? 0 : 1200)

    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <div role="status" className="bg-grid grid min-h-svh place-items-center px-5">
      <div className="w-full max-w-60 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-xl border-2 border-accent font-mono text-xl text-accent">
          {profile.initials}
        </span>
        <p className="mt-6 font-mono text-sm text-muted">
          Loading portfolio<span className="blink">_</span>
        </p>
        <div aria-hidden="true" className="mt-4 h-1 overflow-hidden rounded-full bg-line">
          <div className="loader-bar h-full bg-accent" />
        </div>
      </div>
    </div>
  )
}

export default Loader