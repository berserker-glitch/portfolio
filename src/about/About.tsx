import TechStack from '../tech-stack/TechStack'
import './about.css'

export default function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-heading" tabIndex={-1}>
      <div className="about-shell">
        <div className="about-profile">
          <header className="about-heading">
            <h2 id="about-heading">A little <span>about me.</span></h2>
            <p className="about-byline"><span>Yasser Mbarek</span> <span>Based in Morocco</span></p>
          </header>

          <div className="about-body">
            <p className="about-introduction">I'm Yasser, a developer who likes working on the whole product.</p>
            <p className="about-description">I work across the interface and backend. That can mean a live classroom, a legal research workflow, or a desktop tool that makes everyday work easier.</p>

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
          </div>

          <div className="about-landscape" aria-hidden="true">
            <img className="about-print about-print--distant" src="/scene/distant-hills.webp" alt="" decoding="async" />
            <img className="about-print about-print--foreground" src="/scene/foreground-detail.webp" alt="" decoding="async" />
          </div>
        </div>

        <TechStack />
      </div>
    </section>
  )
}
