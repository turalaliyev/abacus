import { useState } from "react"
import { ArrowUpRight, CheckCircle2, Send } from "lucide-react"
import { useTranslation } from "react-i18next"
import { PageHeader } from "../components/ui/PageHeader"
import { AnimatedSection } from "../components/ui/AnimatedSection"
import { Button } from "../components/ui/Button"
import { ContactInfoSkeleton } from "../components/ui/Skeleton"
import { useLocalizedSiteSettings } from "../hooks/useLocalizedData"
import { siteConfig } from "../data/content"

export function Contact() {
  const { t } = useTranslation()
  const [submitted, setSubmitted] = useState(false)
  const { data: settings, isLoading } = useLocalizedSiteSettings()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <>
      <PageHeader title={t("pages.contact.title")} subtitle={t("pages.contact.subtitle")} />
      <section className="bg-night py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 lg:grid-cols-12 lg:px-8">
          {/* Details column */}
          <AnimatedSection className="lg:col-span-5">
            {isLoading || !settings ? (
              <ContactInfoSkeleton />
            ) : (
              <div className="flex h-full flex-col gap-5">
                <div className="card p-2">
                  <h2 className="label px-5 pb-2 pt-5">{t("ui.contactDetails")}</h2>
                  {[
                    { label: t("pages.contact.phone"), value: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` },
                    { label: t("pages.contact.email"), value: settings.email, href: `mailto:${settings.email}` },
                    { label: t("pages.contact.address"), value: settings.address },
                    { label: t("trust.hoursTitle"), value: `${siteConfig.hours.days}, ${siteConfig.hours.time}` },
                  ].map((item) => {
                    const body = (
                      <>
                        <div className="label">{item.label}</div>
                        <div className="mt-2 flex items-start justify-between gap-4 text-[18px] font-medium leading-snug tracking-[-0.02em] text-bone">
                          {item.value}
                          {item.href && (
                            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-sage opacity-50 transition-all duration-300 group-hover:rotate-45 group-hover:opacity-100" />
                          )}
                        </div>
                      </>
                    )
                    return item.href ? (
                      <a
                        key={item.label}
                        href={item.href}
                        className="group block rounded-[18px] px-5 py-4 transition-colors hover:bg-bone/[0.04]"
                      >
                        {body}
                      </a>
                    ) : (
                      <div key={item.label} className="px-5 py-4">
                        {body}
                      </div>
                    )
                  })}
                </div>

                <div className="card min-h-64 flex-1 overflow-hidden p-2">
                  <iframe
                    title={t("ui.map")}
                    src="https://www.openstreetmap.org/export/embed.html?bbox=49.82%2C40.37%2C49.88%2C40.41&layer=mapnik"
                    className="h-full min-h-60 w-full rounded-[18px] opacity-80 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.4)_brightness(0.95)]"
                    loading="lazy"
                  />
                </div>
              </div>
            )}
          </AnimatedSection>

          {/* Form column */}
          <AnimatedSection delay={0.1} className="lg:col-span-7">
            <div className="card h-full p-6 sm:p-10">
              <span className="chip">{t("ui.getInTouch")}</span>
              <h2 className="mt-6 text-[clamp(28px,3.4vw,44px)] font-medium tracking-[-0.04em] text-bone">
                {t("pages.contact.writeUs")}
              </h2>
              <p className="mt-3 max-w-lg text-[16px] leading-[1.6] text-mist">
                {t("pages.contact.formHint")}
              </p>

              {submitted ? (
                <div className="mt-10 flex items-center gap-4 rounded-[20px] border border-sage/30 bg-fern/30 p-6">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-sage" />
                  <p className="text-[15px] text-bone">{t("pages.contact.success")}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-10 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input required placeholder={t("pages.contact.name")} className="field" />
                    <input required type="tel" placeholder={t("pages.contact.phone")} className="field" />
                  </div>
                  <input required type="email" placeholder={t("pages.contact.email")} className="field" />
                  <textarea
                    required
                    rows={6}
                    placeholder={t("pages.contact.message")}
                    className="field resize-none"
                  />
                  <div className="pt-2">
                    <Button type="submit" size="lg">
                      {t("common.send")}
                      <Send className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  )
}
