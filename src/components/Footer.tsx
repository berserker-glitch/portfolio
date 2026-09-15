import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Github } from 'lucide-react'
import './Footer.css'

const email = 'yassermbarek25@gmail.com'

export default function Footer() {
    const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
    const emailRef = useRef<HTMLAnchorElement>(null)
    const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const mounted = useRef(false)

    useEffect(() => {
        mounted.current = true
        return () => {
            mounted.current = false
            if (resetTimer.current) clearTimeout(resetTimer.current)
        }
    }, [])

    const copyEmail = async () => {
        if (resetTimer.current) clearTimeout(resetTimer.current)
        let copied = false

        if (navigator.clipboard?.writeText) {
            try {
                await navigator.clipboard.writeText(email)
                copied = true
            } catch {
                // Older browsers and denied clipboard permissions use the selection fallback below.
            }
        }

        if (!mounted.current) return
        if (!copied && emailRef.current) {
            const selection = window.getSelection()
            const range = document.createRange()
            range.selectNodeContents(emailRef.current)
            selection?.removeAllRanges()
            selection?.addRange(range)
            try {
                copied = document.execCommand('copy')
            } catch {
                copied = false
            }
            if (copied) selection?.removeAllRanges()
        }

        setCopyStatus(copied ? 'copied' : 'error')
        resetTimer.current = setTimeout(() => setCopyStatus('idle'), copied ? 3500 : 7000)
    }

    return (
        <footer id="footer" aria-labelledby="footer-title" className="contact-section">
            <div className="contact-shell">
                <div className="contact-heading-row">
                    <span className="contact-eyebrow"><span aria-hidden="true" /> Get in touch</span>
                    <span className="contact-note">Good work starts with a conversation.</span>
                </div>

                <div className="contact-main">
                    <h2 id="footer-title" className="contact-title">Have something<br /><em>in mind?</em></h2>
                    <a href={`mailto:${email}`} className="contact-cta" aria-label="Get in touch by email">
                        <ArrowUpRight aria-hidden="true" />
                    </a>
                </div>

                <div className="contact-details">
                    <p className="contact-copy">A project, a role, or an idea worth exploring.<br />Tell me what you're thinking.</p>
                    <div className="contact-email-block">
                        <div className="contact-email-row">
                            <a ref={emailRef} href={`mailto:${email}`} className="contact-email">{email}</a>
                            <button type="button" className="contact-copy-button" onClick={copyEmail} aria-label={copyStatus === 'copied' ? 'Email address copied' : 'Copy email address'}>
                                {copyStatus === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                            </button>
                        </div>
                        <p className="contact-copy-status" role="status" aria-live="polite">
                            {copyStatus === 'copied' ? 'Email address copied.' : copyStatus === 'error' ? 'Copy unavailable. Select the address to copy it manually.' : 'Send an email or copy the address.'}
                        </p>
                    </div>
                </div>

                <div className="contact-bottom">
                    <a href="#main-content" className="contact-signature">Yasser Mbarek<span>© {new Date().getFullYear()}</span></a>
                    <span className="contact-colophon">Designed with intent. Built with code.</span>
                    <nav aria-label="Footer links" className="contact-links">
                        <a href="https://github.com/berserker-glitch" target="_blank" rel="noopener noreferrer"><Github size={15} aria-hidden="true" /> GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
                        <a href="#main-content">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
                    </nav>
                </div>
            </div>
        </footer>
    )
}
