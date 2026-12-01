import { useCallback, useState } from 'react'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Loader from './components/Loader.jsx'
import Projects from './components/Projects.jsx'
import Skills from './components/Skills.jsx'
import { useActiveSection } from './hooks/useActiveSection.js'
import { useSectionRouting } from './hooks/useSectionRouting.js'
import { useTheme } from './hooks/useTheme.js'
import './animations.css'

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]
const SECTION_IDS = NAV_LINKS.map((link) => link.id)

function Portfolio() {
  const { theme, toggleTheme } = useTheme()
  const activeId = useActiveSection(SECTION_IDS)
  useSectionRouting(SECTION_IDS, activeId)

  return (
    <>
      <Header links={NAV_LINKS} activeId={activeId} theme={theme} onToggleTheme={toggleTheme} />

      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>

      <Footer />
    </>
  )
}

function App() {
  const [loading, setLoading] = useState(true)
  const finishLoading = useCallback(() => setLoading(false), [])

  return loading ? <Loader onDone={finishLoading} /> : <Portfolio />
}

export default App