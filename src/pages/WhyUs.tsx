import { ArrowRight } from "lucide-react"
import { useTranslation } from "react-i18next"
import { PageHeader } from "../components/ui/PageHeader"
import { AnimatedSection } from "../components/ui/AnimatedSection"
import { WhyUsGridSkeleton } from "../components/ui/Skeleton"
import { WhyUsLottie } from "../components/ui/WhyUsLottie"
import { Button } from "../components/ui/Button"
import { useLocalizedWhyUsItems } from "../hooks/useLocalizedData"
import { CtaSection } from "../components/sections/CtaSection"
import { ProcessSection } from "../components/sections/ProcessSection"
import { WhyUsList } from "../components/sections/WhyUsSection"

export function WhyUs() {
  const { t } = useTranslation()
  const { data: items, isLoading } = useLocalizedWhyUsItems()

  return (
    <>
      <PageHeader title={t("pages.whyUs.title")} subtitle={t("pages.whyUs.subtitle")} />

      <section className="bg-night py-20 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-start gap-14 px-5 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="lg:col-span-7">
            {isLoading || !items ? <WhyUsGridSkeleton /> : <WhyUsList items={items} />}

            <AnimatedSection className="mt-12">
              <Button to="/elaqe">
                {t("common.contactUs")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </Button>
            </AnimatedSection>
          </div>

          <AnimatedSection delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-32">
              <WhyUsLottie />
            </div>
          </AnimatedSection>
        </div>
      </section>

      <ProcessSection />
      <CtaSection />
    </>
  )
}
