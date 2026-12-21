import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { PageHeader } from "../components/ui/PageHeader"
import { StaggerContainer, StaggerItem } from "../components/ui/AnimatedSection"
import { SectionTitle } from "../components/ui/SectionTitle"
import { TeamMemberCard } from "../components/ui/TeamMemberCard"
import { TeamGridSkeleton, TextBlockSkeleton } from "../components/ui/Skeleton"
import { useLocalizedSiteSettings, useLocalizedTeamMembers } from "../hooks/useLocalizedData"
import { CtaSection } from "../components/sections/CtaSection"
import { StatsBar } from "../components/sections/StatsBar"
import { EASE, inView } from "../lib/motion"

export function About() {
  const { t } = useTranslation()
  const { data: settings, isLoading: settingsLoading } = useLocalizedSiteSettings()
  const { data: team, isLoading: teamLoading } = useLocalizedTeamMembers()

  const [lead, ...rest] = settings?.about_paragraphs ?? []

  return (
    <>
      <PageHeader title={t("pages.about.title")} subtitle={t("pages.about.subtitle")} />

      <section className="bg-night py-20 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-3">
            <span className="chip">{t("sections.aboutLabel")}</span>
          </div>
          <div className="lg:col-span-9">
            {settingsLoading || !settings ? (
              <TextBlockSkeleton lines={5} />
            ) : (
              <>
                {lead && (
                  <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={inView}
                    transition={{ duration: 0.9, ease: EASE }}
                    className="text-balance text-[clamp(24px,2.8vw,36px)] font-medium leading-[1.3] tracking-[-0.03em] text-bone"
                  >
                    {lead}
                  </motion.p>
                )}
                {rest.length > 0 && (
                  <StaggerContainer className="mt-12 grid gap-8 border-t border-bone/10 pt-12 md:grid-cols-2">
                    {rest.map((p, i) => (
                      <StaggerItem key={i}>
                        <p className="text-[16px] leading-[1.75] text-mist">{p}</p>
                      </StaggerItem>
                    ))}
                  </StaggerContainer>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <StatsBar />

      <section className="bg-forest py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionTitle eyebrow={t("ui.ourTeam")} title={t("sections.teamTitle")} />
          {teamLoading || !team ? (
            <TeamGridSkeleton />
          ) : (
            <StaggerContainer
              stagger={0.06}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4"
            >
              {team.map((member) => (
                <StaggerItem key={member.id}>
                  <TeamMemberCard member={member} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      <CtaSection />
    </>
  )
}
