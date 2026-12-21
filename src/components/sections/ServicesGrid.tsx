import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"
import { motion } from "motion/react"
import { useTranslation } from "react-i18next"
import { SectionTitle } from "../ui/SectionTitle"
import { ServiceIcon } from "../ui/ServiceIcon"
import { ServicesGridSkeleton } from "../ui/Skeleton"
import { useLocalizedServices } from "../../hooks/useLocalizedData"
import { serviceHref, serviceImageUrl } from "../../lib/serviceSlug"
import { stripHtml } from "../../lib/richText"
import { appear, inView } from "../../lib/motion"

export function ServicesGrid({ showTitle = true }: { showTitle?: boolean }) {
  const { t } = useTranslation()
  const { data: services, isLoading } = useLocalizedServices()

  return (
    <section className="relative bg-night py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {showTitle && (
          <SectionTitle
            eyebrow={t("sections.servicesEyebrow")}
            title={t("sections.servicesTitle")}
            subtitle={t("sections.servicesSubtitle")}
          />
        )}

        {isLoading || !services ? (
          <ServicesGridSkeleton count={9} />
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={inView}
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          >
            {services.map((service, i) => (
              <motion.div key={service.id} variants={appear}>
                <Link
                  to={serviceHref(service.slug)}
                  className="card card-hover group flex h-full flex-col p-2"
                >
                  <div className="relative aspect-[16/11] overflow-hidden rounded-[18px] bg-moss">
                    <img
                      src={service.image_url || serviceImageUrl(service.slug)}
                      alt={service.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full scale-[1.02] object-cover opacity-85 transition-all duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08] group-hover:opacity-100"
                      onError={(e) => {
                        // The CMS image can go dead without the CMS knowing —
                        // drop to the bundled photo, and only hide as a last resort.
                        const img = e.currentTarget
                        if (!img.dataset.fallback) {
                          img.dataset.fallback = "1"
                          img.src = serviceImageUrl(service.slug)
                        } else {
                          img.style.visibility = "hidden"
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-transparent to-transparent" />

                    <span className="glass absolute left-3 top-3 inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-[11px] font-medium tracking-[0.08em] text-bone">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-sage/15 text-sage">
                        <ServiceIcon name={service.icon} className="h-3.5 w-3.5" />
                      </span>
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-bone/15 bg-night/40 text-bone backdrop-blur-md transition-all duration-500 group-hover:rotate-45 group-hover:border-sage/40 group-hover:bg-sage group-hover:text-night">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
                    <h3 className="text-[22px] font-medium leading-[1.15] tracking-[-0.03em] text-bone">
                      {service.title}
                    </h3>
                    <p className="mt-3 line-clamp-3 flex-1 text-[15px] leading-[1.6] text-mist">
                      {service.summary || stripHtml(service.description)}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-2 border-t border-bone/8 pt-4 text-[13px] font-medium text-bone/80 transition-colors group-hover:text-sage">
                      {t("common.learnMore")}
                      <span className="h-px w-4 bg-current transition-all duration-500 group-hover:w-8" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  )
}
