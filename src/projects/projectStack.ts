import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const topInset = 24

export function mountProjectStack(list: HTMLDivElement) {
  const cards = [...list.querySelectorAll<HTMLElement>('.project-card')]
  const media = gsap.matchMedia()

  media.add('(prefers-reduced-motion: no-preference)', () => {
    let pin: ScrollTrigger | undefined

    function render({ progress }: ScrollTrigger) {
      const step = progress * (cards.length - 1)
      const current = Math.floor(step)
      const transition = gsap.utils.clamp(0, 1, (step - current - 0.28) / 0.72)
      const incoming = transition > 0 ? current + 1 : -1
      cards.forEach((card, index) => {
        card.toggleAttribute('data-project-slide', index === current || index === incoming)
        const offset = index === incoming ? 1 - transition : index === current ? -transition : 0
        card.style.translate = offset ? `calc(${offset * 100}% + var(--project-slide-gap) * ${offset}) 0` : ''
      })
    }

    function clearStack() {
      pin?.kill()
      pin = undefined
      list.classList.remove('projects-list--stacked')
      cards.forEach(card => {
        card.removeAttribute('data-project-slide')
        card.style.removeProperty('translate')
      })
    }

    function updateLayout() {
      list.classList.add('projects-list--stacked')
      if (list.offsetHeight > window.innerHeight - topInset * 2) {
        clearStack()
        return
      }

      if (pin) return
      pin = ScrollTrigger.create({
        trigger: list,
        start: () => `top ${Math.max(topInset, Math.floor((window.innerHeight - list.offsetHeight) / 2))}px`,
        end: () => `+=${Math.round(window.innerHeight * 0.75) * (cards.length - 1)}`,
        pin: true,
        onUpdate: render,
        onRefresh: render,
      })
      render(pin)
    }

    function revealFocusedCard(event: FocusEvent) {
      const target = event.target
      if (!pin || !(target instanceof HTMLElement) || !target.matches(':focus-visible')) return
      const index = cards.findIndex(card => card.contains(target))
      if (index < 0 || (index === 0 && window.scrollY < pin.start)) return
      const top = pin.start + (pin.end - pin.start) * index / (cards.length - 1)
      window.scrollTo({ top: Math.ceil(top), behavior: 'instant' })
      ScrollTrigger.update()
    }

    const observer = new ResizeObserver(updateLayout)
    observer.observe(list)
    window.addEventListener('resize', updateLayout)
    list.addEventListener('focusin', revealFocusedCard)
    updateLayout()

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateLayout)
      list.removeEventListener('focusin', revealFocusedCard)
      clearStack()
    }
  })

  return () => media.revert()
}
