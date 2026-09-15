import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import './Projects.css'

gsap.registerPlugin(ScrollTrigger)

const projects = [
    {
        title: '9anon AI',
        eyebrow: 'Legal research assistant',
        description: 'A Moroccan legal research assistant that retrieves relevant passages from a large document library and turns them into source-backed answers.',
        stack: ['React', 'Node.js', 'Prisma', 'RAG', 'Tailwind'],
        link: 'https://9anonai.com',
        domain: '9anonai.com',
        image: '/9anonai.png',
        imageAlt: '9anon AI interface with a legal question input and a sidebar of research conversations.',
        slug: '9anon',
    },
    {
        title: 'MohibiMaths',
        eyebrow: 'Learning platform',
        description: 'A learning platform built around structured lessons, practice, and a single place for students and teachers to work.',
        stack: ['React', 'Node.js', 'Prisma', 'Tailwind'],
        link: 'https://mohibimaths.com',
        domain: 'mohibimaths.com',
        image: '/mohibimaths.png',
        imageAlt: 'MohibiMaths dashboard showing course management, lessons, and student administration.',
        slug: 'mohibi',
    },
    {
        title: 'El Patio',
        eyebrow: 'Cultural landing page',
        description: 'A conversion-focused cultural landing page with a strong visual system, responsive layouts, and a fast path to booking.',
        stack: ['React', 'Tailwind', 'Responsive UI'],
        link: 'https://elpatiocultural.com',
        domain: 'elpatiocultural.com',
        image: '/elpatio.png',
        imageAlt: 'El Patio Cultural website featuring traditional architecture and the story of the cultural space.',
        slug: 'patio',
    },
    {
        title: 'Scolink',
        eyebrow: 'Education operations',
        description: 'A central workspace for educational centers to organize daily operations, staff, and student records.',
        stack: ['React', 'Node.js', 'Prisma', 'Tailwind'],
        link: 'https://scolink.ink',
        domain: 'scolink.ink',
        image: '/scolink.png',
        imageAlt: 'Scolink homepage introducing its workspace for educational centers.',
        slug: 'scolink',
    },
    {
        title: 'Dobe',
        eyebrow: 'AI workspace',
        description: 'A single workspace for using multiple AI models without jumping between separate tabs and tools.',
        stack: ['React', 'Node.js', 'AI integrations', 'Tailwind'],
        link: 'https://dobe.chat',
        domain: 'dobe.chat',
        image: '/dobe.png',
        imageAlt: 'Dobe chat workspace with conversation history, a message composer, and AI model selection.',
        slug: 'dobe',
    },
    {
        title: 'ArticleMaster',
        eyebrow: 'Content pipeline',
        description: 'A pipeline that turns YouTube videos into structured, SEO-ready article drafts.',
        stack: ['React', 'Node.js', 'YouTube pipeline', 'SEO'],
        link: 'https://github.com/berserker-glitch/article-master',
        domain: 'github.com / article-master',
        image: '/articlemaster.png',
        imageAlt: 'ArticleMaster dashboard with a YouTube URL input, article generation status, and recent drafts.',
        slug: 'articlemaster',
    },
    {
        title: 'Lea4n',
        eyebrow: 'Study assistant',
        description: 'A study tool that lets students ask questions against their own PDF materials and find grounded answers.',
        stack: ['React', 'Node.js', 'PDF retrieval', 'Tailwind'],
        link: 'https://lea4n.com',
        domain: 'lea4n.com',
        image: '/lea4n.png',
        imageAlt: 'Lea4n study workspace with a sidebar for organizing learning materials by subject.',
        slug: 'lea4n',
    },
]

type Project = (typeof projects)[number]

function ProjectImage({ project, featured = false }: { project: Project; featured?: boolean }) {
    return (
        <a
            className={`project-visual project-visual--${project.slug}${featured ? ' project-visual--featured' : ''}`}
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title} ${project.slug === 'articlemaster' ? 'on GitHub' : 'website'} (opens in a new tab)`}
        >
            <div className="project-screen">
                <div className="project-screen-bar" aria-hidden="true">
                    <span className="project-screen-dots"><i /><i /><i /></span>
                    <span>{project.domain}</span>
                    <span className="project-screen-bar-end" />
                </div>
                <img
                    src={project.image}
                    alt={project.imageAlt}
                    width="1920"
                    height="1080"
                    loading={featured ? 'eager' : 'lazy'}
                    fetchPriority={featured ? 'high' : undefined}
                    decoding="async"
                    className="project-screenshot"
                />
            </div>
            <span className="project-visual-link" aria-hidden="true">
                {project.slug === 'articlemaster' ? 'Explore the code' : 'Explore project'}
                <ArrowUpRight size={17} strokeWidth={1.6} />
            </span>
            {featured && <span className="project-feature-label" aria-hidden="true">Featured project / 01</span>}
        </a>
    )
}

function ProjectStack({ project }: { project: Project }) {
    return (
        <ul className="project-stack" aria-label={`${project.title} technologies`}>
            {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
    )
}

function ProjectLink({ project }: { project: Project }) {
    return (
        <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="project-text-link"
            aria-label={`${project.slug === 'articlemaster' ? 'View code for' : 'Visit'} ${project.title} (opens in a new tab)`}
        >
            {project.slug === 'articlemaster' ? 'View code' : 'Visit project'}
            <ArrowUpRight size={17} strokeWidth={1.6} aria-hidden="true" />
        </a>
    )
}

export default function Projects() {
    const container = useRef<HTMLElement>(null)
    const featured = projects[0]

    useEffect(() => {
        const media = gsap.matchMedia()

        media.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.utils.toArray<HTMLElement>('[data-work-reveal]').forEach((element) => {
                gsap.from(element, {
                    y: 18,
                    opacity: 0,
                    duration: 0.58,
                    ease: 'power2.out',
                    clearProps: 'transform,opacity',
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 89%',
                        once: true,
                    },
                })
            })
        }, container)

        return () => media.revert()
    }, [])

    return (
        <section id="projects" ref={container} aria-labelledby="projects-title" className="work-section">
            <header className="work-heading" data-work-reveal>
                <div>
                    <p className="work-eyebrow"><span>Selected work</span><span className="work-count">{String(projects.length).padStart(2, '0')} projects</span></p>
                    <h2 id="projects-title" className="section-title">Ideas, made <em>real.</em></h2>
                </div>
                <p className="section-copy work-intro">AI tools, learning platforms, and the systems behind them. A selection of what I build.</p>
            </header>

            <article className="project-featured" aria-labelledby="project-9anon-title" data-work-reveal>
                <ProjectImage project={featured} featured />

                <div className="project-featured-content">
                    <div className="project-featured-title">
                        <p className="project-eyebrow">{featured.eyebrow}</p>
                        <h3 id="project-9anon-title">{featured.title}</h3>
                        <p className="project-featured-line">Legal research.<br /><em>Grounded in sources.</em></p>
                    </div>
                    <div className="project-featured-description">
                        <p className="project-description">{featured.description}</p>
                        <ProjectStack project={featured} />
                        <ProjectLink project={featured} />
                    </div>
                </div>

                <details className="project-details" onToggle={() => ScrollTrigger.refresh()}>
                    <summary>
                        <span className="project-details-label"><span aria-hidden="true">↳</span> A closer look at the system</span>
                        <Plus size={18} strokeWidth={1.5} className="project-details-icon" aria-hidden="true" />
                    </summary>
                    <div className="project-details-content">
                        <div className="project-details-intro">
                            <p className="project-eyebrow">Retrieval-augmented generation</p>
                            <p>The answer starts with the documents. Relevant legal passages give each response a source to refer back to.</p>
                        </div>
                        <ol className="project-flow">
                            <li><span className="project-flow-index">01</span><strong>Ask a question</strong><span>A question about Moroccan law.</span><ArrowRight size={18} aria-hidden="true" /></li>
                            <li><span className="project-flow-index">02</span><strong>Find the passages</strong><span>Relevant material from the document library.</span><ArrowRight size={18} aria-hidden="true" /></li>
                            <li><span className="project-flow-index">03</span><strong>Answer with sources</strong><span>A response grounded in retrieved material.</span></li>
                        </ol>
                    </div>
                </details>
            </article>

            <div className="work-gallery">
                {projects.slice(1).map((project, index) => (
                    <article className="project-entry" key={project.slug} aria-labelledby={`project-${project.slug}-title`} data-work-reveal>
                        <div className="project-meta"><span>{String(index + 2).padStart(2, '0')}</span><span>{project.eyebrow}</span></div>
                        <ProjectImage project={project} />
                        <div className="project-entry-heading">
                            <h3 id={`project-${project.slug}-title`}>{project.title}</h3>
                            <ProjectLink project={project} />
                        </div>
                        <p className="project-description">{project.description}</p>
                        <ProjectStack project={project} />
                    </article>
                ))}
            </div>

            <div className="work-endnote">
                <span className="work-endnote-mark" aria-hidden="true">↳</span>
                <p>From the first interface to the logic behind it.</p>
                <a href="#skills">Explore my toolkit <ArrowRight size={16} aria-hidden="true" /></a>
            </div>
        </section>
    )
}
