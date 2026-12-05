import './tech-stack.css'

const stackGroups = [
  { name: 'Languages', featured: ['TypeScript'], technologies: ['JavaScript', 'SQL', 'Python'] },
  { name: 'Frontend', featured: ['React', 'Next.js'], technologies: ['HTML', 'CSS', 'Tailwind CSS', 'GSAP'] },
  { name: 'Backend', featured: ['Node.js', 'NestJS'], technologies: ['Express', 'Redis', 'BullMQ'] },
  { name: 'Data & AI retrieval', featured: ['PostgreSQL'], technologies: ['MySQL', 'SQLite', 'Prisma', 'LanceDB', 'pgvector'] },
  { name: 'Desktop & real-time', technologies: ['Electron', 'WebRTC'] },
  { name: 'Testing & tooling', technologies: ['Jest', 'Vitest', 'Playwright', 'Docker', 'Git', 'Linux'] },
]

export default function TechStack() {
  return (
    <div className="tech-stack">
      <h3 id="tech-stack" tabIndex={-1}>Tech stack</h3>
      <dl className="tech-stack-groups">
        {stackGroups.map(({ name, featured, technologies }) => (
          <div className="tech-stack-group" key={name}>
            <dt>{name}</dt>
            <dd>
              {featured && (
                <ul className="tech-stack-featured" role="list">
                  {featured.map(technology => <li key={technology}>{technology}</li>)}
                </ul>
              )}
              <ul className="tech-stack-tools" role="list">
                {technologies.map(technology => <li key={technology}>{technology}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
