import { useEffect, useRef } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import GenerativeSculpture from './GenerativeSculpture'
import './Hero.css'

export default function Hero() {
  const container = useRef<HTMLElement>(null)

  useEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hero-enter', {
        y: 16,
        opacity: 0,
        stagger: 0.05,
        duration: 0.72,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    }, container)
    return () => media.revert()
  }, [])

  return (
    <section id="hero" ref={container} className="hero" aria-labelledby="hero-title">
      <div className="hero-main">
        <div className="hero-copy">
          <p className="hero-intro hero-enter"><span className="hero-intro-dot" aria-hidden="true" /> Full-stack developer <span aria-hidden="true">/</span> Morocco</p>
          <h1 id="hero-title" className="hero-title">
            <span className="hero-title-line hero-enter">Yasser</span>
            <span className="hero-title-line hero-enter">Mbarek<span className="hero-period">.</span></span>
          </h1>
          <p className="hero-statement hero-enter">Engineering with a visual instinct.</p>
          <div className="hero-actions hero-enter">
            <a href="#projects" className="button-primary">View work <span className="button-icon"><ArrowDown aria-hidden="true" strokeWidth={1.6} /></span></a>
            <a href="https://github.com/berserker-glitch" target="_blank" rel="noopener noreferrer" className="text-link">Explore GitHub <ArrowUpRight aria-hidden="true" strokeWidth={1.5} /></a>
          </div>
        </div>
        <GenerativeSculpture />
      </div>
      <div className="hero-bottom hero-enter">
        <p className="hero-description">I build web products, from the interface you interact with to the systems that make it work.</p>
        <a href="#projects" className="hero-scroll" aria-label="Scroll to selected work"><span className="hero-scroll-label">A few things I've built</span><span className="hero-scroll-icon"><ArrowDown size={15} strokeWidth={1.5} aria-hidden="true" /></span></a>
      </div>
    </section>
  )
}
