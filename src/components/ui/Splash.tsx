import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { EASE, prefersReducedMotion } from "../../lib/motion"
import { useMediaAssets } from "../../hooks/useSiteData"
import { getMediaUrl } from "../../lib/media"

const HOLD_MS = 2000

/** Once per page load: switching language remounts the site but must not replay the intro. */
let played = false

/**
 * First-paint intro: the logo alone on the dark field with a hairline that
 * fills underneath, while the page mounts and fetches behind it. The panel
 * then lifts away upward to reveal the site. Runs once per full page load.
 */
export function Splash() {
  const [visible, setVisible] = useState(() => !played && !prefersReducedMotion())
  const { data: media } = useMediaAssets()
  const logoUrl = getMediaUrl(media, "logo")

  useEffect(() => {
    if (!visible) return
    document.documentElement.style.overflow = "hidden"
    const timer = setTimeout(() => setVisible(false), HOLD_MS)
    return () => clearTimeout(timer)
  }, [visible])

  useEffect(() => {
    if (!visible) {
      played = true
      document.documentElement.style.overflow = ""
    }
  }, [visible])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] grid place-items-center bg-night"
          aria-hidden
        >
          <div className="flex flex-col items-center gap-8">
            {/* Blur animates on the wrapper: an inline filter on the <img>
                would override the .logo-mono recolouring filter. */}
            <motion.div
              initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <img src={logoUrl || "/logo.png"} alt="Abacus Audit" className="logo-mono h-14 w-auto sm:h-16" />
            </motion.div>
            <div className="h-px w-40 overflow-hidden bg-bone/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: HOLD_MS / 1000 - 0.2, ease: [0.65, 0, 0.35, 1] }}
                className="h-full origin-left bg-sage shadow-[var(--shadow-glow)]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
