import { useRef } from "react"
import { Link } from "react-router-dom"
import { motion, useScroll, useTransform } from "motion/react"
import { ArrowUp, Facebook, Instagram, Linkedin, MessageCircle } from "lucide-react"
import { useTranslation } from "react-i18next"
import { siteConfig } from "../../data/content"
import { useMediaAssets } from "../../hooks/useSiteData"
import { useLocalizedNavItems, useLocalizedSiteSettings } from "../../hooks/useLocalizedData"
import { getMediaUrl } from "../../lib/media"
import { Skeleton } from "../ui/Skeleton"
import { scrollToTop } from "../ui/SmoothScroll"

function findServicesNav(navItems: { href: string; children?: { href: string; label: string }[] }[]) {
  return navItems.find(
    (i) => i.href === "/xidmetler" || i.children?.some((c) => c.href.startsWith("/xidmetler/")),
  )
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center text-[15px] text-bone/75 transition-colors duration-300 hover:text-bone"
    >
      <span className="mr-0 h-px w-0 bg-sage transition-all duration-500 group-hover:mr-2 group-hover:w-3" />
      {children}
    </Link>
  )
}

export function Footer() {
  const { t } = useTranslation()
  const { data: settings, isLoading } = useLocalizedSiteSettings()
  const { data: navItems } = useLocalizedNavItems()
  const { data: media } = useMediaAssets()
  const wordmarkRef = useRef<HTMLDivElement>(null)

  // The oversized wordmark slides up into place as the footer arrives.
  const { scrollYProgress } = useScroll({ target: wordmarkRef, offset: ["start end", "end end"] })
  const wordY = useTransform(scrollYProgress, [0, 1], ["45%", "0%"])
  const wordOpacity = useTransform(scrollYProgress, [0, 1], [0.2, 1])

  const logoUrl = getMediaUrl(media, "logo")
  const services = findServicesNav(navItems ?? [])?.children?.slice(0, 6) ?? []

  const companyLinks = [
    { href: "/haqqimizda", label: t("footer.links.about") },
    { href: "/niye-biz", label: t("footer.links.whyUs") },
    { href: "/partnyorlar", label: t("footer.links.partners") },
    { href: "/bloq/xeberler", label: t("footer.links.news") },
    { href: "/kalkulyator", label: t("footer.links.calculator") },
  ]

  if (isLoading || !settings) {
    return (
      <footer className="border-t border-bone/8 bg-night py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="mt-6 h-4 w-full max-w-sm" />
        </div>
      </footer>
    )
  }

  const socials = [
    { href: settings.facebook_url, label: "Facebook", icon: Facebook },
    { href: settings.instagram_url, label: "Instagram", icon: Instagram },
    { href: settings.linkedin_url, label: "LinkedIn", icon: Linkedin },
    { href: settings.whatsapp_url, label: "WhatsApp", icon: MessageCircle },
  ].filter((s) => s.href)

  return (
    <footer className="relative overflow-hidden border-t border-bone/8 bg-night text-mist">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-1/3 left-1/2 h-[70vh] w-[90vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(63,94,58,0.35),transparent_65%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 pt-20 lg:px-8 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <img src={logoUrl || "/logo.png"} alt="Abacus Audit" className="logo-mono h-9 w-auto" />
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed">
              {settings.tagline}. {t("footer.taglineExtra")}
            </p>
            <p className="mt-6 inline-flex max-w-sm rounded-2xl border border-bone/8 bg-forest/60 px-4 py-3 text-[12px] leading-relaxed text-mist">
              {t("trust.licenseFooter", {
                authority: siteConfig.license.authority,
                number: siteConfig.license.number,
                year: siteConfig.foundedYear,
              })}
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="label mb-6">{t("footer.services")}</h3>
              <ul className="space-y-3">
                {services.map((s) => (
                  <li key={s.href}>
                    <FooterLink to={s.href}>{s.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="label mb-6">{t("footer.company")}</h3>
              <ul className="space-y-3">
                {companyLinks.map((link) => (
                  <li key={link.href}>
                    <FooterLink to={link.href}>{link.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="label mb-6">{t("footer.contact")}</h3>
              <ul className="space-y-4 text-[15px]">
                <li>
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="text-bone transition-colors hover:text-sage"
                  >
                    {settings.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-bone transition-colors hover:text-sage"
                  >
                    {settings.email}
                  </a>
                </li>
                <li className="leading-relaxed">{settings.address}</li>
                <li className="leading-relaxed">
                  {siteConfig.hours.days}
                  <br />
                  {siteConfig.hours.time}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-bone/8 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full border border-bone/10 text-bone/80 transition-all duration-300 hover:border-sage/40 hover:bg-fern hover:text-bone"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-6 text-[13px]">
            <span>
              © {new Date().getFullYear()} Abacus Audit. {t("footer.rights")}
            </span>
            <button
              type="button"
              onClick={() => scrollToTop(false)}
              className="group inline-flex items-center gap-2 text-bone/80 transition-colors hover:text-bone"
            >
              {t("ui.backToTop")}
              <span className="grid h-8 w-8 place-items-center rounded-full border border-bone/12 transition-colors group-hover:border-sage/40">
                <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Oversized wordmark, cropped by the page edge. */}
      <div ref={wordmarkRef} className="relative select-none overflow-hidden" aria-hidden>
        <motion.div
          style={{ y: wordY, opacity: wordOpacity }}
          className="flex items-end justify-center whitespace-nowrap px-4 text-[clamp(72px,19vw,300px)] font-semibold leading-[0.78] tracking-[-0.06em]"
        >
          <span className="bg-gradient-to-b from-bone/[0.14] to-bone/[0.02] bg-clip-text text-transparent">
            Abacus
          </span>
        </motion.div>
      </div>
    </footer>
  )
}
