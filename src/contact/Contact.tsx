import './contact.css'

export default function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-heading" tabIndex={-1}>
      <div className="contact-shell">
        <div className="contact-main">
          <header className="contact-heading">
            <p className="contact-label">Contact</p>
            <h2 id="contact-heading">Have something<br className="contact-heading-break" /> in mind?</h2>
            <p className="contact-description">Tell me what you're building and where you need a hand.</p>
          </header>

          <div className="contact-address">
            <span className="contact-email-label">Email</span>
            <a className="contact-email" href="mailto:yassermbarek25@gmail.com">
              <span>yassermbarek25@gmail.com</span>
              <span className="contact-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <footer className="contact-footer">
          <p>© {new Date().getFullYear()} Yasser Mbarek</p>
          <nav aria-label="Footer navigation">
            <a href="https://github.com/berserker-glitch" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
            <a className="back-to-top" href="#home">Back to top <span aria-hidden="true">↑</span></a>
          </nav>
        </footer>
      </div>
    </section>
  )
}
