import About from './components/About.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Projects from './components/Projects.jsx'
import Skills from './components/Skills.jsx'
import { useActiveSection } from './hooks/useActiveSection.js'
import { useTheme } from './hooks/useTheme.js'

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]
const SECTION_IDS = NAV_LINKS.map((link) => link.id)

function App() {
  const { theme, toggleTheme } = useTheme()
  const activeId = useActiveSection(SECTION_IDS)

  return (
    <>
      <Header links={NAV_LINKS} activeId={activeId} theme={theme} onToggleTheme={toggleTheme} />

      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />

        {/* Temporary placeholder. Stage 6 replaces this. */}
        {NAV_LINKS.slice(4).map(({ id, label }) => (
          <section
            key={id}
            id={id}
            className="flex min-h-svh items-center justify-center border-t border-line px-5"
          >
            <h2 className="font-display text-5xl font-extrabold uppercase italic">{label}</h2>
          </section>
        ))}
      </main>
    </>
  )
}

export default App