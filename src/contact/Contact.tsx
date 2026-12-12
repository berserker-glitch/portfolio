import { useState } from 'react'
import Arrow from '../Arrow'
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
      <footer className="contact-footer shell">
        <h2 id="contact-heading">Let’s <em>talk.</em></h2>
        <div className="contact-address">
          <a className="contact-email" href={`mailto:${email}`}>{email} <Arrow /></a>
          <button className="contact-copy" type="button" onClick={copyEmail} aria-label="Copy email address" title="Copy email address">
            <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
              {copyStatus === 'copied' ? <path d="M3 12l6 6L21 5" /> : <>
                <rect x="8" y="8" width="13" height="13" rx="2" />
                <path d="M4 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 1" />
              </>}
            </svg>
          </button>
        </div>
        <p className="contact-copy-status" role="status">
          {copyStatus === 'copied' && 'Email address copied.'}
          {copyStatus === 'error' && 'Select the address to copy it manually.'}
        </p>
        <div className="contact-links">
          <span>© {new Date().getFullYear()} Yasser Mbarek</span>
          <a className="contact-github" href="https://github.com/berserker-glitch" target="_blank" rel="noopener noreferrer">GitHub <Arrow /></a>
          <a className="back-to-top" href="#home">Back to top <Arrow direction="up" /></a>
        </div>
      </footer>
    </section>
  )
}
