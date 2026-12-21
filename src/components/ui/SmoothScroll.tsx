import { useEffect } from "react"
import Lenis from "lenis"
import { prefersReducedMotion } from "../../lib/motion"

let lenisInstance: Lenis | null = null

/** Lets other components (e.g. anchor links) drive the smooth scroller. */
export function scrollToTop(immediate = true) {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate })
  else window.scrollTo({ top: 0, behavior: immediate ? "instant" : "smooth" })
}

/**
 * Momentum scrolling for the whole document.
 *
 * Disabled outright under prefers-reduced-motion — hijacking the scroll wheel
 * is exactly the kind of thing that setting is asking us not to do.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    })
    lenisInstance = lenis

    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])

  // Route changes reset the scroller from <Layout>, once the leaving page's
  // transition has finished — resetting here would jump the old page to the
  // top while it is still fading out.

  return null
}
