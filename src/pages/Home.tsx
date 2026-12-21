import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import { Hero } from "../components/sections/Hero"
import { StatsBar } from "../components/sections/StatsBar"
import { ServicesGrid } from "../components/sections/ServicesGrid"
import { WhyUsSection } from "../components/sections/WhyUsSection"
import { ProcessSection } from "../components/sections/ProcessSection"
import { PartnersSection } from "../components/sections/PartnersSection"
import { FaqSection } from "../components/sections/FaqSection"
import { CtaSection } from "../components/sections/CtaSection"
import { RevealText } from "../components/ui/RevealText"
import { Button } from "../components/ui/Button"
import { ParallaxImage, ParallaxLayer } from "../components/ui/Parallax"
import { Skeleton, TextBlockSkeleton } from "../components/ui/Skeleton"
import { useMediaAssets } from "../hooks/useSiteData"
import { useLocalizedSiteSettings } from "../hooks/useLocalizedData"
import { getMediaUrl } from "../lib/media"
import { EASE, inView, revealClip } from "../lib/motion"
import { siteConfig } from "../data/content"

/** Company intro: statement and copy on the left, a drifting photo on the right. */
function AboutIntro() {
  const { t } = useTranslation()
  const { data: settings, isLoading } = useLocalizedSiteSettings()
  const { data: media } = useMediaAssets()
  const aboutImage = getMediaUrl(media, "about_image")
  const yearsActive = new Date().getFullYear() - siteConfig.foundedYear

  return (
    <section className="relative overflow-hidden bg-night py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {isLoading || !settings ? (
          <>
            <div className="lg:col-span-6">
              <TextBlockSkeleton lines={5} />
            </div>
            <Skeleton className="aspect-[4/5] w-full rounded-[28px] lg:col-span-6" />
          </>
        ) : (
          <>
            <div className="lg:col-span-6">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={inView}
                transition={{ duration: 0.6, ease: EASE }}
                className="chip"
              >
                {t("sections.aboutLabel")}
              </motion.span>

              <RevealText
                as="h2"
                text={settings.about_title}
                className="mt-6 text-balance text-[clamp(34px,4.6vw,56px)] font-medium leading-[1.04] tracking-[-0.04em] text-bone"
              />

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={inView}
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
                }}
                className="mt-8 max-w-xl space-y-5 text-[17px] leading-[1.7] text-mist"
              >
                {settings.about_paragraphs.slice(0, 2).map((p, i) => (
                  <motion.p
                    key={i}
                    variants={{
                      hidden: { opacity: 0, y: 18 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
                    }}
                  >
                    {p}
                  </motion.p>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={inView}
                transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
                className="mt-10"
              >
                <Button to="/haqqimizda" variant="glass">
                  {t("common.learnMore")}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                </Button>
              </motion.div>
            </div>

            <div className="relative lg:col-span-5 lg:col-start-8">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={inView}
                variants={revealClip}
                className="overflow-hidden rounded-[28px] border border-bone/8"
              >
                {aboutImage ? (
                  <ParallaxImage
                    src={aboutImage}
                    alt={settings.about_title}
                    strength={18}
                    className="aspect-[4/5] w-full bg-moss"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-night/60 via-transparent to-transparent" />
                  </ParallaxImage>
                ) : (
                  <div className="grid aspect-[4/5] place-items-center bg-[radial-gradient(circle_at_30%_30%,rgba(63,94,58,0.7),transparent_65%)] bg-forest">
                    <span className="text-9xl font-medium tracking-[-0.05em] text-sage/80">A</span>
                  </div>
                )}
              </motion.div>

              {/* Floats on its own, faster layer — it slides across the photo's edge. */}
              <ParallaxLayer speed={-140} className="absolute -bottom-8 -left-4 sm:-left-10">
                <div className="glass rounded-[22px] px-6 py-5">
                  <div className="text-[44px] font-medium leading-none tracking-[-0.05em] text-bone">
                    {yearsActive}
                    <span className="text-sage">+</span>
                  </div>
                  <div className="label mt-2">{t("common.yearsExperience")}</div>
                </div>
              </ParallaxLayer>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

/**
 * Section order is deliberate: prove credibility (hero facts, stats), then
 * show what's on offer, then answer "why you" and "what happens next", and
 * only ask for the contact at the end once objections are handled.
 */
export function Home() {
  return (
    <>
      <Hero />
      <StatsBar />
      <ServicesGrid />
      <WhyUsSection />
      <AboutIntro />
      <ProcessSection />
      <PartnersSection marquee />
      <FaqSection />
      <CtaSection />
    </>
  )
}
