import Hero from './hero/Hero'
import Projects from './projects/Projects'
import About from './about/About'
import Contact from './contact/Contact'

export default function App() {
  return (
    <main>
      <a className="skip-link" href="#hero-heading">Skip to introduction</a>
      <Hero />
      <div className="work-and-about">
        <div className="work-atmosphere" aria-hidden="true" />
        <Projects />
        <About />
        <Contact />
      </div>
    </main>
  )
}
