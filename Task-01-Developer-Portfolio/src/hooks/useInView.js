import { useEffect, useRef, useState } from 'react'

// Becomes true the first time the element scrolls into view.
export function useInView() {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(ref.current)

    return () => observer.disconnect()
  }, [])

  return [ref, inView]
}