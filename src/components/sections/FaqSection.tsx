import { Plus } from "lucide-react"
import { useTranslation } from "react-i18next"
import { SectionTitle } from "../ui/SectionTitle"
import { AnimatedSection, StaggerContainer, StaggerItem } from "../ui/AnimatedSection"
import { Button } from "../ui/Button"
import { useLocalizedFaqItems } from "../../hooks/useLocalizedData"

/**
 * Built on native <details>/<summary>: keyboard accessible for free, and the
 * answers stay in the DOM whether open or closed, which is what the FAQPage
 * structured data on this page claims.
 */
export function FaqSection() {
  const { t } = useTranslation()
  const { data: faqItems } = useLocalizedFaqItems()

  if (!faqItems?.length) return null

  return (
    <section className="bg-night py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionTitle
              align="left"
              eyebrow={t("sections.faqEyebrow")}
              title={t("sections.faqTitle")}
              subtitle={t("sections.faqSubtitle")}
              className="!mb-10"
            />
            <AnimatedSection className="glass hidden rounded-[24px] p-6 lg:block">
              <p className="text-[15px] text-bone">{t("sections.faqMoreQuestions")}</p>
              <div className="mt-5">
                <Button to="/elaqe" size="sm">
                  {t("common.contactUs")}
                </Button>
              </div>
            </AnimatedSection>
          </div>
        </div>

        <StaggerContainer stagger={0.06} className="space-y-3 lg:col-span-7">
          {faqItems.map((item, i) => (
            <StaggerItem key={item.id}>
              <details
                name="faq"
                className="group rounded-[22px] border border-bone/8 bg-forest px-6 transition-colors duration-500 open:border-sage/25 open:bg-moss hover:border-bone/15"
              >
                <summary className="flex cursor-pointer list-none items-start gap-5 py-6 text-left [&::-webkit-details-marker]:hidden">
                  <span className="tabular pt-1 text-[12px] font-medium text-mist group-open:text-sage">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-[17px] font-medium leading-snug tracking-[-0.02em] text-bone">
                    {item.question}
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-bone/12 text-bone transition-all duration-500 group-open:rotate-45 group-open:border-sage/40 group-open:bg-sage group-open:text-night">
                    <Plus className="h-4 w-4" aria-hidden />
                  </span>
                </summary>
                <p className="pb-6 pl-[2.6rem] pr-12 text-[15px] leading-[1.7] text-mist">{item.answer}</p>
              </details>
            </StaggerItem>
          ))}

          <AnimatedSection className="glass rounded-[24px] p-6 lg:hidden">
            <p className="text-[15px] text-bone">{t("sections.faqMoreQuestions")}</p>
            <div className="mt-5">
              <Button to="/elaqe" size="sm">
                {t("common.contactUs")}
              </Button>
            </div>
          </AnimatedSection>
        </StaggerContainer>
      </div>
    </section>
  )
}
