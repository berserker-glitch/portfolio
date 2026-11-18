import { useState } from 'react'
import './contact.css'

const email = 'yassermbarek25@gmail.com'

export default function Contact() {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('error')
    }
  }

  return (
    <section className="contact" id="contact" aria-labelledby="contact-heading" tabIndex={-1}>
      <footer className="contact-footer">
        <div className="contact-main contact-shell">
          <h2 id="contact-heading">Tell me what you're building.</h2>
          <div className="contact-byline">
            <a className="contact-github" href="https://github.com/berserker-glitch" target="_blank" rel="noopener noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
            <p>© {new Date().getFullYear()} Yasser Mbarek</p>
          </div>
        </div>

        <div className="contact-slip">
          <div className="contact-slip-inner contact-shell">
            <div className="contact-address">
              <span className="contact-email-label">Email</span>
              <a className="contact-email" href={`mailto:${email}`}>{email}</a>
            </div>
            <div className="contact-copy">
              <button type="button" onClick={copyEmail}>
                {copyStatus === 'copied' ? 'Copied!' : 'Copy email'}
              </button>
              <span className={`contact-copy-status contact-copy-status--${copyStatus}`} role="status">
                {copyStatus === 'copied' && 'Email address copied.'}
                {copyStatus === 'error' && "Couldn't copy. You can select the address to copy it."}
              </span>
            </div>
            <a className="back-to-top" href="#home">Back to top <span aria-hidden="true">↑</span></a>
          </div>
        </div>
      </footer>
    </section>
  )
}
