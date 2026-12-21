import { useTranslation } from "react-i18next"
import { ArrowRight } from "lucide-react"
import { SectionTitle } from "../ui/SectionTitle"
import { StaggerContainer, StaggerItem } from "../ui/AnimatedSection"
import { Marquee } from "../ui/Marquee"
import { Button } from "../ui/Button"
import { PartnersGridSkeleton } from "../ui/Skeleton"
import { useLocalizedPartners } from "../../hooks/useLocalizedData"
import type { Partner } from "../../types/database"

type PartnersSectionProps = {
  /**
   * Homepage variant: every partner as a continuously scrolling ticker
   * instead of a truncated grid — more names visible, and it moves.
   */
  marquee?: boolean
}

/**
 * Partner logos are drawn for white paper, so each one sits on its own bone
 * tile rather than being forced onto the dark ground.
 */
function LogoTile({ partner, className = "" }: { partner: Partner; className?: string }) {
  return partner.logo_url ? (
    <span className={`grid shrink-0 place-items-center rounded-xl bg-bone/95 p-1.5 ${className}`}>
      <img src={partner.logo_url} alt={partner.name} loading="lazy" className="h-full w-full object-contain" />
    </span>
  ) : (
    <span
      className={`grid shrink-0 place-items-center rounded-xl bg-fern/40 text-lg font-medium text-sage ${className}`}
    >
      {partner.name.charAt(0)}
    </span>
  )
}

function PartnerChip({ partner }: { partner: Partner }) {
  return (
    <div className="glass flex h-[76px] min-w-60 items-center gap-3.5 rounded-full py-2 pl-2 pr-6 transition-colors duration-500 hover:border-sage/30">
      <LogoTile partner={partner} className="h-[58px] w-[58px] rounded-full" />
      <span className="line-clamp-2 max-w-48 text-[14px] font-medium leading-snug text-bone/85">
        {partner.name}
      </span>
    </div>
  )
}

export function PartnersSection({ marquee = false }: PartnersSectionProps) {
  const { t } = useTranslation()
  const { data: partners, isLoading } = useLocalizedPartners()

  if (marquee) {
    const half = partners ? Math.ceil(partners.length / 2) : 0
    const rowA = partners?.slice(0, half) ?? []
    const rowB = partners?.slice(half) ?? []

    return (
      <section className="relative overflow-hidden border-y border-bone/8 bg-forest py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionTitle
            eyebrow={t("sections.partnersTitle")}
            title={t("sections.partnersSubtitle")}
            action={
              <Button to="/partnyorlar" variant="glass">
                {t("sections.showAllPartners")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </Button>
            }
          />
        </div>

        {isLoading || !partners ? (
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <PartnersGridSkeleton count={8} />
          </div>
        ) : (
          <div className="space-y-4">
            <Marquee speed={60}>
              {rowA.map((p) => (
                <PartnerChip key={p.id} partner={p} />
              ))}
            </Marquee>
            <Marquee speed={68} reverse>
              {rowB.map((p) => (
                <PartnerChip key={p.id} partner={p} />
              ))}
            </Marquee>
          </div>
        )}
      </section>
    )
  }

  return (
    <section className="bg-night py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {isLoading || !partners ? (
          <PartnersGridSkeleton count={12} />
        ) : (
          <StaggerContainer
            stagger={0.04}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4"
          >
            {partners.map((partner) => (
              <StaggerItem key={partner.id}>
                <div className="card card-hover group flex h-full flex-col p-2">
                  <div className="grid h-36 place-items-center overflow-hidden rounded-[18px] bg-bone/95 p-5 sm:h-40">
                    {partner.logo_url ? (
                      <img
                        src={partner.logo_url}
                        alt={partner.name}
                        className="h-full w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-4xl font-medium tracking-[-0.04em] text-night/25">
                        {partner.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-2 min-h-[3.25rem] px-3 pb-2 pt-4 text-[14px] font-medium leading-snug text-bone/85">
                    {partner.name}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </section>
  )
}
