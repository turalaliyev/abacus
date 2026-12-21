import { ArrowRight } from "lucide-react"
import { motion } from "motion/react"
import { useTranslation } from "react-i18next"
import { RevealText } from "../ui/RevealText"
import { Button } from "../ui/Button"
import { WhyUsGridSkeleton } from "../ui/Skeleton"
import { useLocalizedWhyUsItems } from "../../hooks/useLocalizedData"
import { EASE, appear, inView } from "../../lib/motion"
import type { WhyUsItem } from "../../types/database"

/** Numbered reason list. Shared by the homepage section and /niye-biz. */
export function WhyUsList({ items }: { items: WhyUsItem[] }) {
  return (
    <motion.ol
      initial="hidden"
      whileInView="visible"
      viewport={inView}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
      className="border-t border-bone/10"
    >
      {items.map((item, i) => (
        <motion.li
          key={item.id}
          variants={appear}
          className="group relative grid grid-cols-[3rem_1fr] gap-x-4 border-b border-bone/10 py-8 sm:grid-cols-[4.5rem_1fr] lg:py-10"
        >
          {/* Sage rule sweeps across on hover. */}
          <span className="absolute -bottom-px left-0 h-px w-0 bg-sage transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
          <span className="tabular pt-1.5 text-[13px] font-medium text-mist transition-colors duration-500 group-hover:text-sage">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <h3 className="text-[clamp(22px,2.4vw,30px)] font-medium leading-[1.15] tracking-[-0.03em] text-bone">
              {item.title}
            </h3>
            <p className="mt-3 max-w-xl text-[15px] leading-[1.65] text-mist">{item.description}</p>
          </div>
        </motion.li>
      ))}
    </motion.ol>
  )
}

/**
 * Split layout: the heading holds still on the left while the numbered
 * reasons scroll past on the right.
 */
export function WhyUsSection() {
  const { t } = useTranslation()
  const { data: items, isLoading } = useLocalizedWhyUsItems()

  return (
    <section className="relative bg-forest py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={inView}
              transition={{ duration: 0.6, ease: EASE }}
              className="chip"
            >
              {t("sections.whyUsEyebrow")}
            </motion.span>
            <RevealText
              as="h2"
              text={t("sections.whyUsTitle")}
              className="mt-6 text-balance text-[clamp(34px,4.6vw,56px)] font-medium leading-[1.04] tracking-[-0.04em] text-bone"
            />
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={inView}
              transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
              className="mt-6 max-w-md text-[17px] leading-[1.6] text-mist"
            >
              {t("sections.whyUsSubtitle")}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={inView}
              transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
              className="mt-10"
            >
              <Button to="/niye-biz" variant="glass">
                {t("common.learnMore")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </Button>
            </motion.div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {isLoading || !items ? <WhyUsGridSkeleton /> : <WhyUsList items={items} />}
        </div>
      </div>
    </section>
  )
}
