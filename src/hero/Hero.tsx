import MeadowScene from './MeadowScene'
import HeroHeader from './HeroHeader'
import './hero.css'

export default function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-heading">
      <MeadowScene />
      <HeroHeader />
      <div className="hero-copy">
        <p className="hero-eyebrow">Full-stack developer <span aria-hidden="true">·</span> Morocco</p>
        <h1 id="hero-heading" tabIndex={-1}>
          <span>I make websites</span>
          <span>and web apps.</span>
        </h1>
        <p className="hero-description">I'm Yasser. I build the interface and the systems behind it.</p>
        <div className="hero-actions">
          <a className="hero-action hero-work-link" href="#work">
            <span>View my work</span><span className="hero-action-arrow" aria-hidden="true">↗</span>
          </a>
          <a className="hero-action hero-resume-link" href="/yasser-mbarek-resume.pdf" download>
            <span>Download my resume</span><span className="hero-action-arrow" aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  )
}
