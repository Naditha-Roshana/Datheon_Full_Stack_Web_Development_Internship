import { useEffect, useState } from 'react'

// Returns the id of the section currently on screen, to highlight its nav link.
export function useActiveSection(ids) {
  const [activeId, setActiveId] = useState(ids[0])

  useEffect(() => {
    const update = () => {
      const marker = window.innerHeight * 0.35
      let current = ids[0]

      for (const id of ids) {
        const section = document.getElementById(id)
        if (section && section.getBoundingClientRect().top <= marker) {
          current = id
        }
      }

      const pageBottom = document.documentElement.scrollHeight - 2
      if (window.innerHeight + window.scrollY >= pageBottom) {
        current = ids[ids.length - 1]
      }

      setActiveId(current)
    }

    const frame = requestAnimationFrame(update)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [ids])

  return activeId
}