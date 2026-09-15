import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { Move, RotateCcw } from 'lucide-react'
import './SkillsConstellation.css'

const capabilities = [
    { title: 'Interfaces', detail: 'React, Next.js, TypeScript, Tailwind CSS, GSAP' },
    { title: 'APIs & services', detail: 'Node.js, Express, Prisma, REST APIs, WebSockets' },
    { title: 'Data & deployment', detail: 'PostgreSQL, MySQL, Redis, Docker, Vercel' },
    { title: 'Engineering workflow', detail: 'Git / GitHub, CI/CD, Jest, Vite, ESLint' },
]

const presets = [
    { name: 'Fluid', stiffness: 180, damping: 22 },
    { name: 'Snappy', stiffness: 420, damping: 36 },
    { name: 'Playful', stiffness: 260, damping: 12 },
]

function MotionStudy() {
    const [config, setConfig] = useState({ stiffness: 180, damping: 22 })
    const reducedMotion = useReducedMotion()
    const canvasRef = useRef<HTMLButtonElement>(null)
    const canvasWidth = useMotionValue(0)
    const canvasHeight = useMotionValue(0)
    const targetX = useMotionValue(0)
    const targetY = useMotionValue(0)
    const x = useSpring(0, { ...config, mass: 1 })
    const y = useSpring(0, { ...config, mass: 1 })
    const visibleX = useTransform(() => Math.max(30, Math.min(canvasWidth.get() - 30, x.get())))
    const visibleY = useTransform(() => Math.max(30, Math.min(canvasHeight.get() - 36, y.get())))

    const moveTo = useCallback((nextX: number, nextY: number) => {
        const width = canvasWidth.get()
        const height = canvasHeight.get()
        if (!width || !height) return
        const boundedX = Math.max(38, Math.min(width - 38, nextX))
        const boundedY = Math.max(38, Math.min(height - 38, nextY))
        targetX.set(boundedX)
        targetY.set(boundedY)
        if (reducedMotion) {
            x.jump(boundedX)
            y.jump(boundedY)
        } else {
            x.set(boundedX)
            y.set(boundedY)
        }
    }, [canvasWidth, canvasHeight, reducedMotion, targetX, targetY, x, y])

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect
            const previousWidth = canvasWidth.get()
            const previousHeight = canvasHeight.get()
            const nextX = previousWidth ? targetX.get() / previousWidth * width : width * 0.34
            const nextY = previousHeight ? targetY.get() / previousHeight * height : height / 2
            canvasWidth.set(width)
            canvasHeight.set(height)
            const boundedX = Math.max(38, Math.min(width - 38, nextX))
            const boundedY = Math.max(38, Math.min(height - 38, nextY))
            targetX.set(boundedX)
            targetY.set(boundedY)
            x.jump(boundedX)
            y.jump(boundedY)
        })
        observer.observe(canvas)
        return () => observer.disconnect()
    }, [canvasWidth, canvasHeight, targetX, targetY, x, y])

    useEffect(() => {
        // Retune an in-flight spring when the controls change.
        if (reducedMotion) {
            x.jump(targetX.get())
            y.jump(targetY.get())
        } else {
            x.set(targetX.get())
            y.set(targetY.get())
        }
    }, [config, reducedMotion, targetX, targetY, x, y])

    const replay = () => {
        const width = canvasWidth.get()
        const height = canvasHeight.get()
        moveTo(targetX.get() < width / 2 ? width * 0.72 : width * 0.28, height / 2)
    }

    const moveFromPointer = (event: PointerEvent<HTMLButtonElement>) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        moveTo(event.clientX - bounds.left, event.clientY - bounds.top)
    }

    const releasePointer = (event: PointerEvent<HTMLButtonElement>) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
    }

    const moveFromKeyboard = (event: KeyboardEvent<HTMLButtonElement>) => {
        const step = event.shiftKey ? 48 : 24
        const directions: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0], ArrowRight: [step, 0],
            ArrowUp: [0, -step], ArrowDown: [0, step],
        }
        const direction = directions[event.key]
        if (direction) {
            event.preventDefault()
            moveTo(targetX.get() + direction[0], targetY.get() + direction[1])
        }
    }

    return (
        <div className="craft-study">
            <div className="craft-study-header">
                <div>
                    <span className="craft-study-caption">A small piece of the craft</span>
                    <h3>Motion study</h3>
                </div>
                <button className="craft-replay" type="button" onClick={replay}>
                    <RotateCcw size={14} aria-hidden="true" /> Replay
                </button>
            </div>
            <button
                ref={canvasRef}
                type="button"
                className="craft-canvas"
                aria-label="Move the spring target"
                aria-describedby="craft-canvas-help"
                onPointerDown={(event) => {
                    if (event.button !== 0) return
                    event.currentTarget.setPointerCapture(event.pointerId)
                    moveFromPointer(event)
                }}
                onPointerMove={(event) => {
                    if (event.currentTarget.hasPointerCapture(event.pointerId)) moveFromPointer(event)
                }}
                onPointerUp={releasePointer}
                onPointerCancel={releasePointer}
                onKeyDown={moveFromKeyboard}
                onClick={(event) => { if (event.detail === 0) replay() }}
            >
                <span className="craft-canvas-axis craft-canvas-axis-x" aria-hidden="true" />
                <span className="craft-canvas-axis craft-canvas-axis-y" aria-hidden="true" />
                <motion.span className="craft-target" style={{ x: targetX, y: targetY }} aria-hidden="true" />
                <motion.span className="craft-puck" style={{ x: visibleX, y: visibleY }} aria-hidden="true">
                    <Move size={24} strokeWidth={1.5} />
                </motion.span>
                <span className="craft-canvas-label" aria-hidden="true">Spring follows target</span>
            </button>
            <p id="craft-canvas-help" className="craft-canvas-help">
                {reducedMotion ? 'Reduced motion is on. Targets update instantly.' : (
                    <>
                        <span className="craft-help-pointer">Click or drag to move. Arrow keys work, too.</span>
                        <span className="craft-help-touch">Tap or drag sideways. Swipe vertically to scroll.</span>
                    </>
                )}
            </p>
            <div className="craft-study-settings">
                <fieldset className="craft-presets">
                    <legend>Try a different feel</legend>
                    <div className="craft-preset-options">
                        {presets.map((preset) => (
                            <button
                                key={preset.name}
                                type="button"
                                aria-pressed={config.stiffness === preset.stiffness && config.damping === preset.damping}
                                onClick={() => setConfig({ stiffness: preset.stiffness, damping: preset.damping })}
                            >
                                {preset.name}
                            </button>
                        ))}
                    </div>
                </fieldset>
                <div className="craft-parameters">
                    <div className="craft-parameter">
                        <label htmlFor="craft-stiffness">Stiffness <output htmlFor="craft-stiffness">{config.stiffness}</output></label>
                        <input id="craft-stiffness" type="range" min="80" max="500" step="10" value={config.stiffness}
                            onChange={(event) => setConfig((current) => ({ ...current, stiffness: Number(event.target.value) }))} />
                    </div>
                    <div className="craft-parameter">
                        <label htmlFor="craft-damping">Damping <output htmlFor="craft-damping">{config.damping}</output></label>
                        <input id="craft-damping" type="range" min="10" max="45" step="1" value={config.damping}
                            onChange={(event) => setConfig((current) => ({ ...current, damping: Number(event.target.value) }))} />
                    </div>
                </div>
            </div>
            <div className="craft-code">
                <span className="craft-code-label">Under the hood</span>
                <pre aria-label={`Spring configuration: stiffness ${config.stiffness}, damping ${config.damping}, mass 1`}>
                    <code>
                        <span className="craft-code-muted">const</span>{' x = '}<span className="craft-code-function">useSpring</span>{'(0, {\n'}
                        {'  stiffness: '}<span className="craft-code-value">{config.stiffness}</span>{', damping: '}<span className="craft-code-value">{config.damping}</span>{', mass: '}<span className="craft-code-value">1</span>{'\n'}
                        {'})\n'}
                        {'x.'}<span className="craft-code-function">set</span>{'(target)'}
                    </code>
                </pre>
            </div>
        </div>
    )
}

export default function Stack() {
    const reducedMotion = useReducedMotion()
    return (
        <section id="skills" aria-labelledby="skills-title" className="skills-section">
            <motion.div className="skills-layout"
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: reducedMotion ? 0 : 0.58, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="skills-content">
                    <span className="skills-section-label">About & approach</span>
                    <h2 id="skills-title" className="section-title skills-heading">
                        Good interfaces.<br /><span>Solid foundations.</span>
                    </h2>
                    <p className="section-copy skills-intro">
                        I'm Yasser Mbarek, a full-stack developer based in Morocco.
                        I build the interface, the API, and the data layer that connects them.
                    </p>
                    <p className="skills-philosophy">
                        I care about how an interaction feels and how the code holds together.
                        This little experiment is one way to see both.
                    </p>
                    <dl className="skills-capabilities">
                        {capabilities.map((capability, index) => (
                            <div className="skills-capability" key={capability.title}>
                                <dt><span className="skills-capability-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{capability.title}</dt><dd>{capability.detail}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <MotionStudy />
            </motion.div>
        </section>
    )
}
