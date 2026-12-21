import type { ReactNode } from "react"
import { motion } from "motion/react"
import { RevealText } from "./RevealText"
import { EASE, inView } from "../../lib/motion"

type SectionTitleProps = {
  title: string
  subtitle?: string
  /** Small pill label above the heading. */
  eyebrow?: string
  /**
   * split  — heading left, supporting copy and actions right (default).
   * center — everything centred, for short sections.
   * left   — stacked, left aligned.
   */
  align?: "split" | "center" | "left"
  /** Optional action rendered beside the subtitle (split) or under it. */
  action?: ReactNode
  className?: string
}

export function SectionTitle({
  title,
  subtitle,
  eyebrow,
  align = "split",
  action,
  className = "",
}: SectionTitleProps) {
  const centered = align === "center"

  const heading = (
    <div className={centered ? "mx-auto max-w-3xl" : "max-w-2xl"}>
      {eyebrow && (
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={inView}
          transition={{ duration: 0.6, ease: EASE }}
          className="chip mb-6"
        >
          {eyebrow}
        </motion.span>
      )}
      <RevealText
        as="h2"
        text={title}
        className="text-balance text-[clamp(34px,4.6vw,56px)] font-medium leading-[1.04] tracking-[-0.04em] text-bone"
      />
    </div>
  )

  const aside = (subtitle || action) && (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inView}
      transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
      className={
        centered
          ? "mx-auto mt-6 max-w-xl"
          : align === "split"
            ? "max-w-md lg:pb-2"
            : "mt-6 max-w-xl"
      }
    >
      {subtitle && (
        <p className="text-[17px] leading-[1.6] text-mist">{subtitle}</p>
      )}
      {action && <div className={`mt-6 flex ${centered ? "justify-center" : ""}`}>{action}</div>}
    </motion.div>
  )

  if (align === "split") {
    return (
      <div
        className={`mb-14 flex flex-col gap-6 lg:mb-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16 ${className}`}
      >
        {heading}
        {aside}
      </div>
    )
  }

  return (
    <div className={`mb-14 lg:mb-20 ${centered ? "text-center" : ""} ${className}`}>
      {heading}
      {aside}
    </div>
  )
}
