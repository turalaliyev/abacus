import { useState } from "react"
import { useLocation, useOutlet } from "react-router-dom"
import { AnimatePresence, motion } from "motion/react"
import { Navbar } from "./Navbar"
import { Footer } from "./Footer"
import { StickyContactBar } from "../ui/StickyContactBar"
import { FloatingWhatsApp } from "../ui/FloatingWhatsApp"
import { scrollToTop } from "../ui/SmoothScroll"
import { pageVariants } from "../../lib/motion"

/**
 * Holds on to the route element it mounted with. While a page plays its exit
 * animation the router has already moved on, and a live <Outlet /> would swap
 * the leaving page's content for the arriving one mid-fade.
 */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return frozen
}

/**
 * Route transition, in two layers:
 *  - a forest curtain rises from the bottom over the leaving page, then lifts
 *    off the top of the arriving one;
 *  - underneath, the page content itself sinks into blur and the next rises
 *    out of it.
 * The scroll position resets while the curtain fully covers the screen, so
 * the jump to the top is never seen.
 */
export function Layout() {
  const location = useLocation()

  return (
    <div className="flex min-h-screen flex-col bg-night pb-20 lg:pb-0">
      <Navbar />

      <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(true)}>
        <motion.div key={location.pathname} className="flex flex-1 flex-col">
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[60] origin-bottom bg-forest"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 0 }}
            exit={{ scaleY: 1 }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[60] origin-top bg-forest"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0, transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] } }}
            exit={{ scaleY: 0, transition: { duration: 0 } }}
          />

          <motion.main
            variants={pageVariants}
            initial="initial"
            animate="enter"
            exit="exit"
            className="flex-1"
          >
            <FrozenOutlet />
          </motion.main>
        </motion.div>
      </AnimatePresence>

      <Footer />
      <StickyContactBar />
      <FloatingWhatsApp />
    </div>
  )
}
