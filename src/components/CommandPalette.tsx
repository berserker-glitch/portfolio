import { useEffect, useRef, useState } from 'react'
import { Command } from 'cmdk'
import { ArrowDown, ArrowUp, ArrowUpRight, Code2, CornerDownLeft, Cpu, Github, House, Mail, Search, X } from 'lucide-react'
import './CommandPalette.css'

export default function CommandPalette() {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const dialogRef = useRef<HTMLDialogElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const pendingSection = useRef<string | null>(null)

    useEffect(() => {
        const handleKeyboard = (event: KeyboardEvent) => {
            if (event.isComposing || event.repeat) return
            if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault()
                setSearch('')
                setOpen((current) => !current)
            }
        }
        const openPalette = () => {
            setSearch('')
            setOpen(true)
        }

        document.addEventListener('keydown', handleKeyboard)
        window.addEventListener('open-command-palette', openPalette)
        return () => {
            document.removeEventListener('keydown', handleKeyboard)
            window.removeEventListener('open-command-palette', openPalette)
        }
    }, [])

    useEffect(() => {
        if (!open || !dialogRef.current) return
        const dialog = dialogRef.current
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        if (!dialog.open) dialog.showModal()
        const focusFrame = window.requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))

        return () => {
            window.cancelAnimationFrame(focusFrame)
            if (dialog.open) dialog.close()
            document.body.style.overflow = previousOverflow
            if (opener?.isConnected && !opener.closest('[inert]')) opener.focus({ preventScroll: true })

            const sectionId = pendingSection.current
            pendingSection.current = null
            if (sectionId) {
                window.requestAnimationFrame(() => {
                    const section = document.getElementById(sectionId)
                    if (!section) return
                    if (!section.hasAttribute('tabindex')) section.setAttribute('tabindex', '-1')
                    section.focus({ preventScroll: true })
                    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                    section.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' })
                })
            }
        }
    }, [open])

    const navigateTo = (id: string) => {
        pendingSection.current = id
        setOpen(false)
    }

    return (
        <dialog
            ref={dialogRef}
            className="palette-dialog"
            aria-labelledby="palette-title"
            aria-describedby="palette-description"
            onCancel={(event) => {
                event.preventDefault()
                setOpen(false)
            }}
            onClose={() => setOpen(false)}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    const bounds = event.currentTarget.getBoundingClientRect()
                    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setOpen(false)
                }
            }}
        >
            <div className="palette-heading">
                <div><h2 id="palette-title">Quick navigation</h2><p id="palette-description">Explore the work or start a conversation.</p></div>
                <button type="button" className="palette-close" aria-label="Close command palette" onClick={() => setOpen(false)}><X size={17} aria-hidden="true" /></button>
            </div>
            <Command label="Portfolio commands" loop className="palette-command">
                <div className="palette-search">
                    <Search size={18} aria-hidden="true" />
                    <Command.Input ref={inputRef} value={search} onValueChange={setSearch} aria-label="Search navigation and actions" placeholder="Where would you like to go?" />
                    <kbd>esc</kbd>
                </div>
                <Command.List className="palette-list" label="Navigation and actions">
                    <Command.Empty className="palette-empty">No matches. Try work, craft, or email.</Command.Empty>
                    <Command.Group heading="Explore">
                        <Command.Item value="home" keywords={['intro', 'about', 'top']} onSelect={() => navigateTo('main-content')}><House aria-hidden="true" /><span>Back to the introduction</span><span className="palette-item-meta">Home</span></Command.Item>
                        <Command.Item value="work" keywords={['projects', 'portfolio', 'code']} onSelect={() => navigateTo('projects')}><Code2 aria-hidden="true" /><span>Selected work</span><span className="palette-item-meta">Projects</span></Command.Item>
                        <Command.Item value="craft" keywords={['skills', 'stack', 'engineering', 'technology']} onSelect={() => navigateTo('skills')}><Cpu aria-hidden="true" /><span>Engineering & craft</span><span className="palette-item-meta">Skills</span></Command.Item>
                        <Command.Item value="contact" keywords={['hire', 'talk', 'get in touch']} onSelect={() => navigateTo('footer')}><Mail aria-hidden="true" /><span>Get in touch</span><span className="palette-item-meta">Contact</span></Command.Item>
                    </Command.Group>
                    <Command.Separator className="palette-separator" />
                    <Command.Item value="github" keywords={['source', 'repositories', 'berserker-glitch']} onSelect={() => { window.open('https://github.com/berserker-glitch', '_blank', 'noopener,noreferrer'); setOpen(false) }}><Github aria-hidden="true" /><span>Explore my GitHub</span><ArrowUpRight className="palette-external" aria-hidden="true" /></Command.Item>
                    <Command.Item value="email" keywords={['mail', 'message', 'yassermbarek25@gmail.com']} onSelect={() => { window.location.href = 'mailto:yassermbarek25@gmail.com'; setOpen(false) }}><Mail aria-hidden="true" /><span>Write me an email</span><ArrowUpRight className="palette-external" aria-hidden="true" /></Command.Item>
                </Command.List>
                <div className="palette-hints" aria-hidden="true"><span><kbd><ArrowUp size={11} /><ArrowDown size={11} /></kbd> Navigate</span><span><kbd><CornerDownLeft size={12} /></kbd> Open</span><span className="palette-hint-close"><kbd>esc</kbd> Close</span></div>
            </Command>
        </dialog>
    )
}
