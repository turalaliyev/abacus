import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion, useScroll, useTransform } from "motion/react"
import { RevealText } from "./RevealText"
import { EASE } from "../../lib/motion"

type PageHeaderProps = {
  title: string
  subtitle?: string
  breadcrumb?: string
  /** Optional background photo, e.g. the service image on a detail page. */
  image?: string
  /** Tried when `image` fails to load (e.g. a dead CMS link). */
  fallbackImage?: string
}

/**
 * Inner-page hero. A tall dark field with the title set large at the bottom
 * left, the way the reference site opens its sub-pages. The background (photo
 * or glow) drifts slower than the page and the copy lifts away faster, so the
 * header peels off in layers as you scroll.
 */
export function PageHeader({ title, subtitle, breadcrumb, image, fallbackImage }: PageHeaderProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  // 0 = primary image, 1 = fallback, 2 = give up and show the glow only.
  const [attempt, setAttempt] = useState(0)

  // A CMS photo can go dead after this header already rendered it once —
  // reset so a new `image` gets a fresh try.
  useEffect(() => setAttempt(0), [image, fallbackImage])

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.18])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -80])
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0])

  const src = attempt === 0 ? image || fallbackImage : attempt === 1 ? fallbackImage : undefined
  const showImage = Boolean(src)

  return (
    <section
      ref={ref}
      className="grain relative isolate flex min-h-[64vh] items-end overflow-hidden bg-night pb-16 pt-40 lg:min-h-[72vh] lg:pb-24"
    >
      {/* Base glow — always present, so a missing photo still reads as designed. */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -right-[10%] -top-[20%] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle,rgba(63,94,58,0.55),transparent_65%)] blur-2xl" />
        <div className="absolute -left-[15%] bottom-[-30%] h-[60vh] w-[60vh] rounded-full bg-[radial-gradient(circle,rgba(185,211,160,0.12),transparent_65%)] blur-2xl" />
      </motion.div>

      {showImage && (
        <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0 -z-10">
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden
            className="h-full w-full object-cover"
            onError={() => setAttempt((a) => (a === 0 && fallbackImage && src !== fallbackImage ? 1 : 2))}
          />
          <div className="absolute inset-0 bg-night/70" />
        </motion.div>
      )}

      {/* Bottom fade into the page and a top scrim under the navbar. */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-night to-transparent" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-night/80 to-transparent" />

      <motion.div
        style={{ y: contentY, opacity: fade }}
        className="relative z-[2] mx-auto w-full max-w-7xl px-5 lg:px-8"
      >
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
          className="chip mb-8 max-w-full"
        >
          <Link to="/" className="text-mist transition-colors hover:text-bone">
            {t("common.home")}
          </Link>
          <span className="text-bone/30">/</span>
          <span className="truncate">{breadcrumb ?? title}</span>
        </motion.nav>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <RevealText
            as="h1"
            text={title}
            delay={0.35}
            className="text-balance text-[clamp(40px,7vw,96px)] font-medium leading-[0.98] tracking-[-0.045em] text-bone lg:col-span-8"
          />

          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.65, ease: EASE }}
              className="max-w-md text-[17px] leading-[1.6] text-mist lg:col-span-4 lg:justify-self-end lg:pb-3"
            >
              {subtitle}
            </motion.p>
          )}
        </div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.2, delay: 0.7, ease: EASE }}
          className="mt-14 h-px origin-left bg-gradient-to-r from-bone/25 via-bone/10 to-transparent"
        />
      </motion.div>
    </section>
  )
}
