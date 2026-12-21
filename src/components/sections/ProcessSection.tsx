import { useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { useTranslation } from "react-i18next"
import { SectionTitle } from "../ui/SectionTitle"
import { appear, inView } from "../../lib/motion"
import { processSteps } from "../../data/content"

/**
 * Four steps from first call to final report. The rail above the cards fills
 * with the scroll, and each node lights up as the fill reaches it, so the
 * steps read as one sequence.
 */
export function ProcessSection() {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] })
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <section className="relative overflow-hidden bg-night py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionTitle
          eyebrow={t("sections.processEyebrow")}
          title={t("sections.processTitle")}
          subtitle={t("sections.processSubtitle")}
        />

        <div ref={ref} className="relative">
          <div className="absolute left-0 right-0 top-[7px] hidden h-px bg-bone/10 lg:block" aria-hidden />
          <motion.div
            style={{ scaleX: fill }}
            className="absolute left-0 right-0 top-[7px] hidden h-px origin-left bg-sage shadow-[var(--shadow-glow)] lg:block"
            aria-hidden
          />

          <motion.ol
            initial="hidden"
            whileInView="visible"
            viewport={inView}
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
          >
            {processSteps.map((step, i) => (
              <motion.li key={step.title} variants={appear} className="group relative lg:pt-12">
                <span
                  className="absolute left-0 top-0 hidden h-[15px] w-[15px] rounded-full border border-sage/50 bg-night lg:block"
                  aria-hidden
                >
                  <span className="absolute inset-[3px] rounded-full bg-sage shadow-[var(--shadow-glow)]" />
                </span>
                <div className="card card-hover flex h-full flex-col p-7">
                  <span className="text-[clamp(44px,4vw,60px)] font-medium leading-none tracking-[-0.05em] text-bone/15 transition-colors duration-500 group-hover:text-sage/60">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-10 text-[20px] font-medium leading-snug tracking-[-0.025em] text-bone">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.6] text-mist">{step.description}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  )
}
