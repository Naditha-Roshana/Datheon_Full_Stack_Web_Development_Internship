import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile.js'
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from './Icons.jsx'

const iconButton =
  'grid size-10 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink transition hover:border-accent hover:text-accent'

function Header({ links, activeId, theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)

  // Close the mobile menu with Escape, or when the screen becomes desktop sized.
  useEffect(() => {
    if (!menuOpen) return

    const desktop = window.matchMedia('(min-width: 48rem)')
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current.focus()
      }
    }
    const handleScreen = (event) => {
      if (event.matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', handleKey)
    desktop.addEventListener('change', handleScreen)

    return () => {
      document.removeEventListener('keydown', handleKey)
      desktop.removeEventListener('change', handleScreen)
    }
  }, [menuOpen])

  const renderLinks = () =>
    links.map(({ id, label }) => (
      <li key={id}>
        <a
          href={`#${id}`}
          onClick={() => setMenuOpen(false)}
          aria-current={activeId === id ? 'location' : undefined}
          className={`block rounded-full border px-4 py-2 text-sm font-semibold transition ${
            activeId === id
              ? 'border-accent text-accent'
              : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          {label}
        </a>
      </li>
    ))

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <a href="#home" onClick={() => setMenuOpen(false)} className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg border-2 border-accent font-mono text-sm text-accent">
            {profile.initials}
          </span>
          <span className="font-semibold md:sr-only lg:not-sr-only">{profile.name}</span>
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">{renderLinks()}</ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className={iconButton}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>

          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${iconButton} md:hidden`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!menuOpen}
        className="border-t border-line bg-bg px-5 py-3 md:hidden"
      >
        <ul className="space-y-1">{renderLinks()}</ul>
      </nav>
    </header>
  )
}

export default Header