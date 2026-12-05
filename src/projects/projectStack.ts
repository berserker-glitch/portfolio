const minimumInset = 24

export function mountProjectStack(list: HTMLDivElement) {
  const track = list.parentElement!
  const cards = [...list.querySelectorAll<HTMLElement>('.project-card')]
  const last = cards.length - 1
  if (last < 1) return

  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  let inset = 0
  let distance = 0
  let previousStep = -1
  let visible: number[] = []

  function render() {
    if (!distance) return
    const progress = Math.min(1, Math.max(0, (inset - track.getBoundingClientRect().top) / distance))
    const step = progress * last
    if (step === previousStep) return
    previousStep = step
    const current = Math.floor(step)
    const transition = Math.max(0, (step - current - 0.28) / 0.72)
    const next = transition > 0 ? [current, current + 1] : [current]

    for (const index of visible) {
      if (next.includes(index)) continue
      cards[index].removeAttribute('data-project-slide')
      cards[index].style.removeProperty('translate')
    }
    for (const index of next) {
      const card = cards[index]
      const offset = current === index ? -transition : 1 - transition
      if (!visible.includes(index)) card.setAttribute('data-project-slide', '')
      card.style.translate = offset ? `calc(${offset * 100}% + var(--project-slide-gap) * ${offset}) 0` : ''
    }
    visible = next
  }

  function clearStack() {
    distance = 0
    previousStep = -1
    list.classList.remove('projects-list--stacked')
    track.style.removeProperty('--project-track-height')
    track.style.removeProperty('--project-pin-top')
    for (const index of visible) {
      cards[index].removeAttribute('data-project-slide')
      cards[index].style.removeProperty('translate')
    }
    visible = []
  }

  function updateLayout() {
    if (!motion.matches) {
      clearStack()
      return
    }
    list.classList.add('projects-list--stacked')
    const height = list.offsetHeight
    if (height > innerHeight - minimumInset * 2) {
      clearStack()
      return
    }
    inset = Math.max(minimumInset, Math.floor((innerHeight - height) / 2))
    distance = Math.round(innerHeight * 0.75) * last
    track.style.setProperty('--project-pin-top', `${inset}px`)
    track.style.setProperty('--project-track-height', `${height + distance}px`)
    render()
  }

  function revealFocusedCard(event: FocusEvent) {
    const target = event.target
    if (!distance || !(target instanceof HTMLElement) || !target.matches(':focus-visible')) return
    const index = cards.findIndex(card => card.contains(target))
    const start = scrollY + track.getBoundingClientRect().top - inset
    if (index < 0 || (index === 0 && scrollY < start)) return
    scrollTo({ top: Math.ceil(start + distance * index / last), behavior: 'instant' })
    render()
  }

  const observer = new ResizeObserver(updateLayout)
  observer.observe(list)
  motion.addEventListener('change', updateLayout)
  window.addEventListener('resize', updateLayout)
  window.addEventListener('scroll', render, { passive: true })
  list.addEventListener('focusin', revealFocusedCard)
  updateLayout()

  return () => {
    observer.disconnect()
    motion.removeEventListener('change', updateLayout)
    window.removeEventListener('resize', updateLayout)
    window.removeEventListener('scroll', render)
    list.removeEventListener('focusin', revealFocusedCard)
    clearStack()
  }
}
