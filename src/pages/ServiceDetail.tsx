import { useState } from "react"
import { useParams, Link } from "react-router-dom"
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react"
import { useTranslation } from "react-i18next"
import { PageHeader } from "../components/ui/PageHeader"
import { AnimatedSection } from "../components/ui/AnimatedSection"
import { Button } from "../components/ui/Button"
import { Skeleton } from "../components/ui/Skeleton"
import { ParallaxImage } from "../components/ui/Parallax"
import { ServiceLottie, hasServiceLottie } from "../components/ui/ServiceLottie"
import { RichText } from "../components/ui/RichText"
import { CtaSection } from "../components/sections/CtaSection"
import { useLocalizedNavItems, useLocalizedServices, useLocalizedSiteSettings } from "../hooks/useLocalizedData"
import { findService, serviceImageUrl } from "../lib/serviceSlug"
import { siteConfig } from "../data/content"
import { NotFound } from "./NotFound"

function findServicesNav(navItems: { href: string; children?: { href: string; label: string }[] }[]) {
  return navItems.find(
    (i) => i.href === "/xidmetler" || i.children?.some((c) => c.href.startsWith("/xidmetler/")),
  )
}

export function ServiceDetail() {
  const { t } = useTranslation()
  const { slug } = useParams<{ slug: string }>()
  const { data: services, isLoading } = useLocalizedServices()
  const { data: navItems } = useLocalizedNavItems()
  const { data: settings } = useLocalizedSiteSettings()
  const [inlineImageFailed, setInlineImageFailed] = useState(false)

  // findService tolerates the kadr/hr-audit slug split between the CMS and the
  // public URL. An unknown slug is a real 404, not a reason to quietly render a
  // different service.
  const service = findService(services, slug)
  const title = service?.title ?? ""
  const heroImage = service ? service.image_url || serviceImageUrl(service.slug) : undefined
  const phone = settings?.phone ?? siteConfig.phone

  const serviceNav = findServicesNav(navItems ?? [])
  const otherServices = serviceNav?.children?.filter((c) => !c.href.endsWith(`/${slug}`)) ?? []
  const showLottie = hasServiceLottie(slug)

  if (!isLoading && services && !service) return <NotFound />

  return (
    <>
      <PageHeader
        title={title}
        breadcrumb={title}
        subtitle={service?.summary || undefined}
        image={heroImage}
        fallbackImage={service ? serviceImageUrl(service.slug) : undefined}
      />
      <section className="bg-night py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {isLoading || !service ? (
            <div className="space-y-4">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ) : (
            <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
              <AnimatedSection className="lg:col-span-7">
                <RichText content={service.description} />

                {service.image_url && !inlineImageFailed && (
                  <ParallaxImage
                    src={service.image_url}
                    alt={service.title}
                    strength={16}
                    className="mt-12 aspect-[16/10] w-full rounded-[28px] border border-bone/8 bg-moss"
                    onError={() => setInlineImageFailed(true)}
                  />
                )}

                <div className="mt-12 flex flex-wrap gap-3">
                  <Button to="/elaqe" size="lg">
                    {t("pages.serviceDetail.apply")}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                  </Button>
                  <Button href={`tel:${phone.replace(/\s/g, "")}`} variant="glass" size="lg">
                    <Phone className="h-4 w-4 text-sage" /> {phone}
                  </Button>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={0.1} className="lg:col-span-4 lg:col-start-9">
                <div className="space-y-4 lg:sticky lg:top-32">
                  {showLottie && <ServiceLottie slug={slug} />}

                  {otherServices.length > 0 && (
                    <div className="glass rounded-[28px] p-3">
                      <h4 className="label px-4 pb-3 pt-4">
                        {t("pages.serviceDetail.otherServices")}
                      </h4>
                      <ul>
                        {otherServices.map((s, i) => (
                          <li key={s.href}>
                            <Link
                              to={s.href}
                              className="group flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors duration-300 hover:bg-bone/[0.05]"
                            >
                              <span className="tabular w-5 text-[11px] text-mist/70">
                                {String(i + 1).padStart(2, "0")}
                              </span>
                              <span className="flex-1 text-[14px] text-bone/85 transition-colors group-hover:text-bone">
                                {s.label}
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-sage opacity-0 transition-all duration-300 group-hover:opacity-100" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </AnimatedSection>
            </div>
          )}
        </div>
      </section>
      <CtaSection />
    </>
  )
}
