import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Command, Menu, X } from 'lucide-react'
import './Navigation.css'

const navigationItems = [
    { href: '#projects', label: 'Work', number: '01' },
    { href: '#skills', label: 'Craft', number: '02' },
    { href: '#footer', label: 'Contact', number: '03' },
]

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false)
    const [activeSection, setActiveSection] = useState('')
    const [menuOpen, setMenuOpen] = useState(false)
    const navRef = useRef<HTMLElement>(null)
    const menuButtonRef = useRef<HTMLButtonElement>(null)
    const mobileMenuRef = useRef<HTMLDivElement>(null)
    const progressRef = useRef<HTMLDivElement>(null)
    const [shortcut] = useState(() => (
        typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
            ? '⌘ K'
            : 'Ctrl K'
    ))

    useEffect(() => {
        let frame = 0
        const updateScroll = () => {
            const distance = document.documentElement.scrollHeight - window.innerHeight
            const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`
            setScrolled(window.scrollY > 24)
            frame = 0
        }
        const requestUpdate = () => {
            if (!frame) frame = window.requestAnimationFrame(updateScroll)
        }

        updateScroll()
        window.addEventListener('scroll', requestUpdate, { passive: true })
        window.addEventListener('resize', requestUpdate)
        const resizeObserver = new ResizeObserver(requestUpdate)
        resizeObserver.observe(document.body)

        return () => {
            window.removeEventListener('scroll', requestUpdate)
            window.removeEventListener('resize', requestUpdate)
            resizeObserver.disconnect()
            window.cancelAnimationFrame(frame)
        }
    }, [])

    useEffect(() => {
        const visibleSections = new Set<string>()
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) visibleSections.add(entry.target.id)
                else visibleSections.delete(entry.target.id)
            })
            const active = navigationItems.find((item) => visibleSections.has(item.href.slice(1)))
            setActiveSection(active?.href ?? '')
        }, { rootMargin: '-20% 0px -35% 0px' })

        navigationItems.forEach(({ href }) => {
            const section = document.getElementById(href.slice(1))
            if (section) observer.observe(section)
        })

        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        const breakpoint = window.matchMedia('(min-width: 768px)')
        const handleResize = () => {
            if (breakpoint.matches) setMenuOpen(false)
        }
        breakpoint.addEventListener('change', handleResize)
        return () => breakpoint.removeEventListener('change', handleResize)
    }, [])

    useEffect(() => {
        if (!menuOpen) return
        const frame = window.requestAnimationFrame(() => {
            mobileMenuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true })
        })
        const dismissOnEscape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return
            event.preventDefault()
            setMenuOpen(false)
            menuButtonRef.current?.focus({ preventScroll: true })
        }
        const dismissOutside = (event: PointerEvent) => {
            if (event.target instanceof Node && !navRef.current?.contains(event.target)) setMenuOpen(false)
        }

        document.addEventListener('keydown', dismissOnEscape)
        document.addEventListener('pointerdown', dismissOutside)
        return () => {
            window.cancelAnimationFrame(frame)
            document.removeEventListener('keydown', dismissOnEscape)
            document.removeEventListener('pointerdown', dismissOutside)
        }
    }, [menuOpen])

    return (
        <header className="nav-header" data-scrolled={scrolled || menuOpen}>
            <div className="nav-progress" aria-hidden="true"><div ref={progressRef} /></div>
            <nav
                ref={navRef}
                className="nav-shell"
                aria-label="Primary navigation"
                onBlur={(event) => {
                    if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
                        setMenuOpen(false)
                    }
                }}
            >
                <a href="#main-content" className="nav-identity" aria-label="Yasser Mbarek, home" onClick={() => setMenuOpen(false)}>
                    <span className="nav-name">Yasser Mbarek</span>
                </a>

                <div className="nav-links">
                    {navigationItems.map((item) => (
                        <a key={item.href} href={item.href} className="nav-link" aria-current={activeSection === item.href ? 'location' : undefined}>
                            {item.label}<span aria-hidden="true" />
                        </a>
                    ))}
                </div>

                <div className="nav-actions">
                    <button
                        type="button"
                        className="nav-command"
                        aria-label="Open command palette"
                        aria-keyshortcuts="Control+k Meta+k"
                        onClick={() => {
                            setMenuOpen(false)
                            window.dispatchEvent(new Event('open-command-palette'))
                        }}
                    >
                        <Command size={16} aria-hidden="true" />
                        <kbd>{shortcut}</kbd>
                    </button>
                    <a href="#footer" className="nav-contact" onClick={() => setMenuOpen(false)}>
                        Get in touch <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                    <button
                        ref={menuButtonRef}
                        type="button"
                        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-navigation"
                        className="nav-menu-toggle"
                        onClick={() => setMenuOpen((current) => !current)}
                    >
                        {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
                    </button>
                </div>

                <div ref={mobileMenuRef} id="mobile-navigation" className="nav-mobile" data-open={menuOpen} inert={!menuOpen} aria-hidden={!menuOpen}>
                    {navigationItems.map((item) => (
                        <a key={item.href} href={item.href} aria-current={activeSection === item.href ? 'location' : undefined} onClick={() => setMenuOpen(false)}>
                            <span className="nav-mobile-number">{item.number}</span>
                            {item.label}
                            <ArrowUpRight size={21} aria-hidden="true" />
                        </a>
                    ))}
                </div>
            </nav>
        </header>
    )
}
