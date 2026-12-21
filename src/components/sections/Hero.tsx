import { Suspense, lazy, useRef, useState } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { ArrowDown, ArrowRight, Phone } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "../ui/Button"
import { Magnetic } from "../ui/Magnetic"
import { RevealText } from "../ui/RevealText"
import { HeroSkeleton } from "../ui/Skeleton"
import { useMediaAssets } from "../../hooks/useSiteData"
import { useLocalizedSiteSettings } from "../../hooks/useLocalizedData"
import { getMediaUrl } from "../../lib/media"
import { EASE } from "../../lib/motion"
import { siteConfig } from "../../data/content"

// three.js is ~150 kB gzipped — kept out of the initial bundle so first paint
// is the copy, not the graphics.
const DataSurface = lazy(() => import("../three/DataSurface"))

const GLOW =
  "bg-[radial-gradient(circle_at_75%_20%,rgba(63,94,58,0.55),transparent_50%),radial-gradient(circle_at_10%_90%,rgba(185,211,160,0.10),transparent_45%)]"

/**
 * Full-bleed opener. The background sits on the slowest layer, the copy on a
 * faster one, and the trust strip fastest — so the hero separates into depth
 * as it scrolls away.
 */
export function Hero() {
  const { t } = useTranslation()
  const { data: settings, isLoading } = useLocalizedSiteSettings()
  const { data: media } = useMediaAssets()
  const sectionRef = useRef<HTMLElement>(null)
  const [videoReady, setVideoReady] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] })
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.2])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -140])
  const stripY = useTransform(scrollYProgress, [0, 1], [0, -220])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  if (isLoading || !settings) return <HeroSkeleton />

  const videoUrl = getMediaUrl(media, "hero_video")
  const posterUrl = getMediaUrl(media, "hero_poster")
  const showVideo = Boolean(videoUrl) && !videoFailed
  const phone = settings.phone || siteConfig.phone

  const facts = [
    {
      term: t("trust.licenseTitle"),
      desc: t("trust.licenseValue", { number: siteConfig.license.number }),
    },
    {
      term: t("trust.sinceTitle"),
      desc: t("trust.sinceValue", { year: siteConfig.foundedYear }),
    },
    { term: t("trust.clientsTitle"), desc: t("trust.clientsValue") },
    { term: t("trust.replyTitle"), desc: t("trust.replyValue") },
  ]

  return (
    <section
      ref={sectionRef}
      className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-night"
    >
      <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0 -z-10">
        <div className={`absolute inset-0 ${GLOW}`} />
        {showVideo ? (
          <video
            key={videoUrl}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              videoReady ? "opacity-60" : "opacity-0"
            }`}
            autoPlay
            muted
            loop
            playsInline
            poster={posterUrl || undefined}
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
          >
            <source src={videoUrl} type="video/mp4" />
          </video>
        ) : (
          <Suspense fallback={null}>
            <div className="absolute inset-0 opacity-80">
              <DataSurface />
            </div>
          </Suspense>
        )}
      </motion.div>

      {showVideo && (
        <div className="absolute inset-0 -z-10 opacity-60 mix-blend-screen">
          <Suspense fallback={null}>
            <DataSurface variant="overlay" />
          </Suspense>
        </div>
      )}

      {/* Scrims: dark under the copy (bottom-left), clear toward the top right. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-night via-night/70 to-night/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-night to-transparent" />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-[2] mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pb-10 pt-36 lg:px-8 lg:pb-14"
      >
        {settings.hero_badge && (
          <motion.span
            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            className="chip self-start"
          >
            {settings.hero_badge}
          </motion.span>
        )}

        <RevealText
          as="h1"
          text={settings.hero_title}
          delay={0.3}
          className="mt-7 max-w-5xl text-balance text-[clamp(44px,7.4vw,112px)] font-medium leading-[0.96] tracking-[-0.05em] text-bone"
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7, ease: EASE }}
            className="max-w-xl text-[17px] leading-[1.6] text-mist lg:col-span-6 lg:text-[19px]"
          >
            {settings.hero_subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85, ease: EASE }}
            className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end"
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
        </div>
      </motion.div>

      {/* Trust strip: glass cells across the foot of the hero. */}
      <motion.div
        style={{ y: stripY, opacity: contentOpacity }}
        className="relative z-[2] mx-auto w-full max-w-7xl px-5 pb-8 lg:px-8 lg:pb-10"
      >
        <motion.dl
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 1 } } }}
          className="glass grid grid-cols-2 overflow-hidden rounded-[24px] lg:grid-cols-4"
        >
          {facts.map((item, i) => (
            <motion.div
              key={item.term}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
              }}
              className={`px-5 py-5 lg:px-7 ${i % 2 === 1 ? "border-l border-bone/8" : ""} ${
                i >= 2 ? "border-t border-bone/8 lg:border-t-0" : ""
              } ${i === 2 ? "lg:border-l" : ""}`}
            >
              <dt className="label">{item.term}</dt>
              <dd className="mt-2 text-[15px] font-medium leading-snug text-bone">{item.desc}</dd>
            </motion.div>
          ))}
        </motion.dl>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.8 }}
          className="mt-6 hidden items-center gap-3 text-[12px] text-mist lg:flex"
          aria-hidden
        >
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="grid h-7 w-7 place-items-center rounded-full border border-bone/12"
          >
            <ArrowDown className="h-3 w-3" />
          </motion.span>
          {t("ui.scroll")}
        </motion.div>
      </motion.div>
    </section>
  )
}
