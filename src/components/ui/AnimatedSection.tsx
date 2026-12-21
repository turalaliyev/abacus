import { motion, type Variants } from "motion/react"
import type { ReactNode } from "react"
import { EASE, appear } from "../../lib/motion"

type AnimatedSectionProps = {
  children: ReactNode
  className?: string
  delay?: number
}

/** Rises 40px out of a soft blur when scrolled into view. */
export function AnimatedSection({ children, className = "", delay = 0 }: AnimatedSectionProps) {
  const variants: Variants = {
    hidden: appear.hidden,
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transitionEnd: { filter: "none" },
      transition: { duration: 0.9, ease: EASE, delay },
    },
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={variants}
    >
      {children}
    </motion.div>
  )
}

export function StaggerContainer({
  children,
  className = "",
  stagger = 0.08,
}: {
  children: ReactNode
  className?: string
  stagger?: number
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <motion.div className={className} variants={appear}>
      {children}
    </motion.div>
  )
}
