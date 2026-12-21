import { useRef, type ReactNode } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { prefersReducedMotion } from "../../lib/motion"

type ParallaxImageProps = {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  /** Total drift as a percentage of the frame height. 12 = ±6%. */
  strength?: number
  loading?: "lazy" | "eager"
  onError?: React.ReactEventHandler<HTMLImageElement>
  children?: ReactNode
}

/**
 * A clipped frame whose image drifts against the scroll. The image is scaled
 * up just enough to cover the drift, so no edge ever shows.
 */
export function ParallaxImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  strength = 14,
  loading = "lazy",
  onError,
  children,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const half = strength / 2
  const y = useTransform(scrollYProgress, [0, 1], [`-${half}%`, `${half}%`])
  const reduced = prefersReducedMotion()

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={onError}
        style={reduced ? undefined : { y, scale: 1 + strength / 100 + 0.02 }}
        className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
      />
      {children}
    </div>
  )
}

/**
 * Moves its children at a different rate from the page. Negative speed rises
 * faster than the scroll, positive lags behind it.
 */
export function ParallaxLayer({
  children,
  speed = -60,
  className = "",
}: {
  children: ReactNode
  /** Pixels of travel across the element's full pass through the viewport. */
  speed?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], [-speed / 2, speed / 2])

  if (prefersReducedMotion()) return <div className={className}>{children}</div>

  // The measured element stays still; only the inner layer moves, so the
  // scroll offsets are never read off a transformed box.
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full">
        {children}
      </motion.div>
    </div>
  )
}
