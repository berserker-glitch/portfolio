import './about.css'

export default function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-heading" tabIndex={-1}>
      <div className="about-shell">
        <header className="about-heading">
          <h2 id="about-heading">A little about me.</h2>
          <p>Yasser Mbarek<br />Based in Morocco</p>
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
      </div>
    </section>
  )
}
