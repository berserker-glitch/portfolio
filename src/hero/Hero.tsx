import HeroHeader from './HeroHeader'
import './hero.css'

export default function Hero() {
  return (
    <section className="hero shell" id="home" aria-labelledby="hero-heading">
      <HeroHeader />
      <div className="hero-copy">
        <h1 id="hero-heading" aria-label="Full-stack developer based in Morocco.">
          Full-stack developer<br />
          based in{' '}
          <a className="postcard" href="#about" aria-label="More about me">
            <img src="/tangier.jpg" alt="" width="720" height="1080" fetchPriority="high" />
          </a>{' '}
          <em>Morocco.</em>
        </h1>
        <p className="hero-description">
          I’m Yasser. I build websites and web apps, from the interfaces you see to the systems behind them.
        </p>
      </div>
    </section>
  )
}
