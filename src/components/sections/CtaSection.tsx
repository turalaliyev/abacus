import { useRef } from "react"
import { ArrowRight, Phone } from "lucide-react"
import { motion, useScroll, useTransform } from "motion/react"
import { useTranslation } from "react-i18next"
import { Button } from "../ui/Button"
import { Magnetic } from "../ui/Magnetic"
import { RevealText } from "../ui/RevealText"
import { useLocalizedSiteSettings } from "../../hooks/useLocalizedData"
import { EASE, inView } from "../../lib/motion"
import { siteConfig } from "../../data/content"

/**
 * Closing call to action: a framed panel whose glow drifts against the
 * scroll and whose frame grows from inset to full as it arrives.
 */
export function CtaSection() {
  const { t } = useTranslation()
  const { data: settings } = useLocalizedSiteSettings()
  const phone = settings?.phone ?? siteConfig.phone
  const ref = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const glowY = useTransform(scrollYProgress, [0, 1], ["-30%", "30%"])
  const ringRotate = useTransform(scrollYProgress, [0, 1], [-25, 25])
  const scale = useTransform(scrollYProgress, [0, 0.4], [0.94, 1])

  return (
    <section ref={ref} className="bg-night px-3 py-10 lg:px-6 lg:py-16">
      <motion.div
        style={{ scale }}
        className="grain relative isolate mx-auto max-w-[1440px] overflow-hidden rounded-[32px] border border-bone/8 bg-forest px-5 py-24 lg:py-36"
      >
        <motion.div
          aria-hidden
          style={{ y: glowY }}
          className="absolute left-1/2 top-1/2 -z-10 h-[90vh] w-[90vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(63,94,58,0.75),transparent_62%)] blur-xl"
        />
        <motion.div
          aria-hidden
          style={{ rotate: ringRotate }}
          className="absolute left-1/2 top-1/2 -z-10 h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-bone/[0.06]"
        >
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sage shadow-[var(--shadow-glow)]" />
        </motion.div>
        <div
          aria-hidden
          className="absolute left-1/2 top-1/2 -z-10 h-[46vh] w-[46vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-bone/[0.05]"
        />

        <div className="relative z-[2] mx-auto max-w-4xl text-center">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inView}
            transition={{ duration: 0.6, ease: EASE }}
            className="chip"
          >
            {t("ui.getInTouch")}
          </motion.span>

          <RevealText
            as="h2"
            text={t("sections.ctaTitle")}
            className="mt-8 text-balance text-[clamp(36px,5.6vw,76px)] font-medium leading-[1.02] tracking-[-0.045em] text-bone"
          />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inView}
            transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
            className="mx-auto mt-7 max-w-xl text-[17px] leading-[1.6] text-mist"
          >
            {t("sections.ctaSubtitle")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inView}
            transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            className="mt-11 flex flex-wrap items-center justify-center gap-3"
          >
            <Magnetic>
              <Button to="/muraciet" size="lg">
                {t("sections.ctaButton")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </Button>
            </Magnetic>
            <Button href={`tel:${phone.replace(/\s/g, "")}`} variant="glass" size="lg">
              <Phone className="h-4 w-4 text-sage" /> {phone}
            </Button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={inView}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="label mt-8"
          >
            {t("trust.replyValue")} · {siteConfig.hours.days} {siteConfig.hours.time}
          </motion.p>
        </div>
      </motion.div>
    </section>
  )
}
