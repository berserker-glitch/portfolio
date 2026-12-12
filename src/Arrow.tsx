export default function Arrow({ direction = 'up-right' }: { direction?: 'up-right' | 'down' | 'up' }) {
  return (
    <svg className={`arrow arrow--${direction}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M3 12h17M12 4l8 8-8 8" />
    </svg>
  )
}
