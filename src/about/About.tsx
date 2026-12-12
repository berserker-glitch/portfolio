import TechStack from '../tech-stack/TechStack'
import Arrow from '../Arrow'
import './about.css'

export default function About() {
  return (
    <section className="about shell" id="about" aria-labelledby="about-heading" tabIndex={-1}>
      <div className="about-shell">
        <figure className="about-photo">
          <img src="/tangier.jpg" alt="The white rooftops of Tangier overlooking the harbour" width="720" height="1080" loading="lazy" />
          <figcaption>
            Tangier, Morocco
            <a href="https://unsplash.com/photos/white-buildings-overlook-a-blue-ocean-and-harbor-sjniJT-EOiQ" target="_blank" rel="noopener noreferrer">
              Photo by Othmane Ferrah <Arrow />
            </a>
          </figcaption>
        </figure>
        <div className="about-profile">
          <h2 id="about-heading">A little <em>about me.</em></h2>
          <p className="about-introduction">I’m Yasser Mbarek, a developer based in Morocco. I like working on the whole product.</p>
          <p className="about-description">That might mean keeping a live classroom in sync, helping a lawyer trace an answer back to its source, or building a desktop tool that saves someone a few clicks every day.</p>
          <dl className="about-capabilities">
            <div>
              <dt>On the screen</dt>
              <dd>Responsive interfaces, real-time interactions, and desktop applications.</dd>
            </div>
            <div>
              <dt>Behind the scenes</dt>
              <dd>APIs, databases, authentication, and AI integrations.</dd>
            </div>
          </dl>
          <a className="about-resume" href="/yasser-mbarek-resume.pdf" download>Download my resume <Arrow direction="down" /></a>
        </div>
      </div>
      <TechStack />
    </section>
  )
}
