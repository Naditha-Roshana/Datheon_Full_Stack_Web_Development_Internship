import { useEffect, useRef } from 'react'

export const pathFor = (id) => (id === 'home' ? '/' : `/${id}`)

// Gives every section its own URL, such as /skills, on a single page.
export function useSectionRouting(ids, activeId) {
  // While true, an automatic scroll is running and the URL is left alone.
  const locked = useRef(true)
  const timer = useRef(0)

  useEffect(() => {
    let cancelled = false
    // Understands /skills as well as #skills.
    const idFromUrl = ({ pathname, hash }) => {
      const name = hash.slice(1) || pathname.replace(/^\/+|\/+$/g, '') || 'home'
      return ids.includes(name) ? name : null
    }

    // Stay locked until scrolling has been quiet for a moment.
    const lock = () => {
      locked.current = true
      clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        locked.current = false
      }, 200)
    }
    const unlock = () => {
      clearTimeout(timer.current)
      locked.current = false
    }

    const scrollToSection = (id, behavior) => {
      lock()
      if (id === 'home') window.scrollTo({ top: 0, behavior })
      else document.getElementById(id).scrollIntoView({ behavior })
    }

    const showCurrentSection = (behavior) => {
      const id = idFromUrl(window.location) || 'home'
      const { pathname, hash } = window.location
      if (pathname + hash !== pathFor(id)) {
        window.history.replaceState(null, '', pathFor(id))
      }
      scrollToSection(id, behavior)
    }

    // Handle clicks on section links without reloading the page.
    const handleClick = (event) => {
      const link = event.target.closest('a[href]')
      const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      if (!link || link.target === '_blank' || event.button !== 0 || modified) return

      const url = new URL(link.href)
      const id = idFromUrl(url)
      if (url.origin !== window.location.origin || !id) return

      event.preventDefault()
      if (window.location.pathname !== pathFor(id)) {
        window.history.pushState(null, '', pathFor(id))
      }
      scrollToSection(id, 'auto')
    }

    const handleScroll = () => {
      if (locked.current) lock()
    }
    const handleBack = () => showCurrentSection('auto')

    window.history.scrollRestoration = 'manual'
    showCurrentSection('instant')
    // Web fonts can change section heights, so align once more when they load.
    document.fonts.ready.then(() => {
      if (!cancelled && locked.current) showCurrentSection('instant')
    })

    document.addEventListener('click', handleClick)
    window.addEventListener('popstate', handleBack)
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('wheel', unlock, { passive: true })
    window.addEventListener('touchmove', unlock, { passive: true })

    return () => {
      cancelled = true
      clearTimeout(timer.current)
      document.removeEventListener('click', handleClick)
      window.removeEventListener('popstate', handleBack)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('wheel', unlock)
      window.removeEventListener('touchmove', unlock)
    }
  }, [ids])

  // Update the URL as the visitor scrolls from section to section.
  useEffect(() => {
    if (locked.current) return
    if (window.location.pathname !== pathFor(activeId)) {
      window.history.replaceState(null, '', pathFor(activeId))
    }
  }, [activeId])
}