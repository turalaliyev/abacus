import { useEffect, useRef, useState } from "react"
import { motion, useInView } from "motion/react"
import { StatsSkeleton } from "../ui/Skeleton"
import { useLocalizedStats } from "../../hooks/useLocalizedData"
import { EASE, prefersReducedMotion } from "../../lib/motion"

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "-10%" })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (prefersReducedMotion()) {
      setDisplay(value)
      return
    }

    const duration = 1800
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      // expo-out: fast start, long tail — reads as "settling on a figure"
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      setDisplay(Math.round(eased * value))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value])

  return (
    <span ref={ref} className="tabular">
      {display}
      <span className="text-sage">{suffix}</span>
    </span>
  )
}

/** Big-figure row: each stat sits under a hairline that draws itself in. */
export function StatsBar() {
  const { data: stats, isLoading } = useLocalizedStats()

  if (isLoading || !stats) return <StatsSkeleton />

  return (
    <section className="relative bg-night py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-14 px-5 lg:grid-cols-4 lg:px-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.id}
            initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.9, delay: i * 0.08, ease: EASE }}
            className="relative pt-8"
          >
            <motion.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, delay: 0.15 + i * 0.08, ease: EASE }}
              className="absolute inset-x-0 top-0 h-px origin-left bg-bone/12"
            />
            <span className="absolute left-0 top-[-3px] h-[7px] w-[7px] rounded-full bg-sage shadow-[var(--shadow-glow)]" />
            <div className="text-[clamp(48px,6vw,84px)] font-medium leading-none tracking-[-0.05em] text-bone">
              <Counter value={stat.value} suffix={stat.suffix} />
            </div>
            <div className="mt-4 max-w-[14rem] text-[14px] leading-snug text-mist">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
