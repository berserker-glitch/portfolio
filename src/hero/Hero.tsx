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
        <a className="hero-work-link" href="#work">
          <span>View my work</span><span className="hero-work-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  )
}
