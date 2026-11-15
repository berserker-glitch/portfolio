export default function HeroHeader() {
  return (
    <header className="hero-header">
      <nav className="hero-navigation" aria-label="Main navigation">
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a className="hero-contact" href="#contact">Contact <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
  )
}
