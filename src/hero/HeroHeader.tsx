import Arrow from '../Arrow'

export default function HeroHeader() {
  return (
    <header className="hero-header">
      <a className="wordmark" href="#home">
        <img src="/favicon.svg" alt="" width="34" height="34" />
        Yasser Mbarek
      </a>
      <nav className="hero-navigation" aria-label="Main navigation">
        <a className="hero-work-link" href="#work">Work</a>
        <a href="#about">About</a>
        <a className="resume" href="/yasser-mbarek-resume.pdf" download aria-label="Download resume">
          Resume <Arrow direction="down" />
        </a>
        <a className="contact-link" href="#contact">Get in touch <Arrow /></a>
      </nav>
    </header>
  )
}
