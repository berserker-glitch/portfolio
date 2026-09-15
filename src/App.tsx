import Navbar from './components/Navbar'
import CommandPalette from './components/CommandPalette'
import Hero from './components/Hero'
import Projects from './components/Projects'
import SkillsConstellation from './components/SkillsConstellation'
import Footer from './components/Footer'

function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Navbar />
      <CommandPalette />
      <main id="main-content" className="page-container" tabIndex={-1}>
        <Hero />
        <Projects />
        <SkillsConstellation />
      </main>
      <Footer />
    </>
  )
}

export default App
