import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from "motion/react"
import { ArrowRight, ArrowUpRight, ChevronDown, Mail, Phone } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useLocalizedNavItems, useLocalizedSiteSettings } from "../../hooks/useLocalizedData"
import { useMediaAssets } from "../../hooks/useSiteData"
import { getMediaUrl } from "../../lib/media"
import { Button } from "../ui/Button"
import { NavbarSkeleton } from "../ui/Skeleton"
import { LanguageSwitcher } from "../ui/LanguageSwitcher"
import { ScrollProgress } from "../ui/ScrollProgress"
import { EASE } from "../../lib/motion"
import type { NavItem } from "../../types/database"

const pad = (n: number) => String(n).padStart(2, "0")

function isItemActive(item: NavItem, pathname: string) {
  if (item.href === pathname) return true
  if (item.children?.some((c) => c.href === pathname)) return true
  return item.href !== "/" && pathname.startsWith(`${item.href}/`)
}

/* -------------------------------------------------------------------------- */
/* Desktop dropdown panel                                                      */
/* -------------------------------------------------------------------------- */

/**
 * One panel shared by every parent item. Moving between parents keeps the
 * panel open and morphs its size, while the contents cross-fade — so the
 * sub-navigation reads as one surface rather than a row of separate menus.
 */
function MegaPanel({
  item,
  pathname,
  onNavigate,
  ref,
}: {
  item: NavItem
  pathname: string
  onNavigate: () => void
  /** AnimatePresence's popLayout needs the DOM node to pop the leaving panel out. */
  ref?: Ref<HTMLDivElement>
}) {
  const { t } = useTranslation()
  const children = item.children ?? []
  const twoCols = children.length > 5

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -4, filter: "blur(6px)" }}
      transition={{ duration: 0.35, ease: EASE }}
      className={`grid gap-2 ${twoCols ? "w-[min(820px,90vw)]" : "w-[min(620px,90vw)]"} grid-cols-[230px_1fr]`}
    >
      {/* Intro card: names the section and links to its index page. */}
      <Link
        to={item.href}
        onClick={onNavigate}
        className="group/intro relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-bone/8 bg-forest p-5"
      >
        <div
          aria-hidden
          className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(63,94,58,0.7),transparent_70%)] transition-transform duration-700 group-hover/intro:scale-125"
        />
        <div className="relative">
          <span className="label">{t("ui.navigate")}</span>
          <p className="mt-3 text-[26px] font-medium leading-[1.05] tracking-[-0.035em] text-bone">
            {item.label}
          </p>
        </div>
        <div className="relative mt-10 flex items-center justify-between">
          <span className="text-[13px] text-mist">
            {pad(children.length)} {t("ui.sectionsCount")}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-sage">
            {t("ui.viewAll")}
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/intro:translate-x-0.5" />
          </span>
        </div>
      </Link>

      {/* Long lists fill down the first column, then the second. */}
      <ul
        className={`grid content-start gap-0.5 ${twoCols ? "grid-flow-col grid-cols-2" : "grid-cols-1"}`}
        style={twoCols ? { gridTemplateRows: `repeat(${Math.ceil(children.length / 2)}, auto)` } : undefined}
      >
        {children.map((child, i) => {
          const active = child.href === pathname
          return (
            <motion.li
              key={child.href}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.03 * i + 0.05, ease: EASE }}
            >
              <Link
                to={child.href}
                onClick={onNavigate}
                className={`group/link flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors duration-300 ${
                  active ? "bg-bone/[0.07]" : "hover:bg-bone/[0.05]"
                }`}
              >
                <span className="tabular w-5 shrink-0 text-[11px] font-medium text-mist/70">
                  {pad(i + 1)}
                </span>
                <span
                  className={`flex-1 text-[14px] leading-snug transition-colors ${
                    active ? "text-sage" : "text-bone/90 group-hover/link:text-bone"
                  }`}
                >
                  {child.label}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 -translate-x-1 text-sage opacity-0 transition-all duration-300 group-hover/link:translate-x-0 group-hover/link:opacity-100" />
              </Link>
            </motion.li>
          )
        })}
      </ul>
    </motion.div>
  )
}

/**
 * The dropdown's frame. It measures the panel inside it and animates its own
 * real width and height to match. A `layout` animation would get there with a
 * scale transform instead, which squashes the links while the frame resizes
 * between a long menu (Xidmətlər) and a short one (Biz kimik, Bloq).
 */
function PanelFrame({ children }: { children: ReactNode }) {
  const innerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)

  useLayoutEffect(() => {
    const el = innerRef.current
    if (!el) return
    // +2 for the frame's own 1px border (border-box sizing).
    const measure = () => setSize({ width: el.offsetWidth + 2, height: el.offsetHeight + 2 })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <motion.div
      initial={false}
      animate={size ?? undefined}
      transition={{ duration: 0.45, ease: EASE }}
      className="overflow-hidden rounded-[28px] border border-bone/10 bg-forest/90 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
    >
      {/* w-max: sized by the panel, never squeezed by the animating frame.
          relative: the leaving panel is popped out against this box. */}
      <div ref={innerRef} className="relative w-max p-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {children}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/* Mobile overlay                                                              */
/* -------------------------------------------------------------------------- */

function MobileMenu({
  navItems,
  pathname,
  phone,
  email,
  onClose,
}: {
  navItems: NavItem[]
  pathname: string
  phone: string
  email: string
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState<string | null>(
    () => navItems.find((i) => i.children?.some((c) => c.href === pathname))?.label ?? null,
  )

  return (
    <motion.div
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[45] flex flex-col overflow-y-auto bg-night lg:hidden"
      data-lenis-prevent
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-1/3 top-0 h-[60vh] w-[60vh] rounded-full bg-[radial-gradient(circle,rgba(63,94,58,0.45),transparent_65%)] blur-2xl"
      />

      <nav className="relative flex-1 px-5 pb-8 pt-28">
        <ul className="divide-y divide-bone/8 border-y border-bone/8">
          {navItems.map((item, i) => {
            const hasChildren = Boolean(item.children?.length)
            const open = expanded === item.label
            const active = isItemActive(item, pathname)
            return (
              <motion.li
                key={item.label}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 + i * 0.05, ease: EASE }}
              >
                <div className="flex items-center">
                  <Link
                    to={item.href}
                    onClick={onClose}
                    className="flex flex-1 items-baseline gap-4 py-4"
                  >
                    <span className="tabular w-6 text-[11px] font-medium text-mist/70">
                      {pad(i + 1)}
                    </span>
                    <span
                      className={`text-[28px] font-medium leading-none tracking-[-0.035em] ${
                        active ? "text-sage" : "text-bone"
                      }`}
                    >
                      {item.label}
                    </span>
                  </Link>
                  {hasChildren && (
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : item.label)}
                      aria-expanded={open}
                      aria-label={item.label}
                      className="grid h-10 w-10 place-items-center rounded-full border border-bone/12 text-bone"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-500 ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                  )}
                </div>

                <AnimatePresence initial={false}>
                  {hasChildren && open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <ul className="mb-4 ml-10 space-y-0.5 border-l border-bone/10 pl-4">
                        {item.children!.map((child) => (
                          <li key={child.href}>
                            <Link
                              to={child.href}
                              onClick={onClose}
                              className={`block py-2 text-[15px] ${
                                child.href === pathname ? "text-sage" : "text-mist"
                              }`}
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            )
          })}
        </ul>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: EASE }}
          className="mt-10 space-y-6"
        >
          <Button to="/elaqe" size="lg" className="w-full" onClick={onClose}>
            {t("common.getOffer")} <ArrowRight className="h-4 w-4" />
          </Button>
          <div className="flex items-center justify-between gap-4">
            <LanguageSwitcher layoutId="lang-thumb-mobile" />
            <div className="flex gap-2">
              <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                aria-label={phone}
                className="grid h-10 w-10 place-items-center rounded-full border border-bone/12 text-bone"
              >
                <Phone className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${email}`}
                aria-label={email}
                className="grid h-10 w-10 place-items-center rounded-full border border-bone/12 text-bone"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </motion.div>
      </nav>
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/* Navbar                                                                      */
/* -------------------------------------------------------------------------- */

export function Navbar() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openItem, setOpenItem] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const closeTimer = useRef<number | undefined>(undefined)

  const { data: settings, isLoading: settingsLoading } = useLocalizedSiteSettings()
  const { data: navItems, isLoading: navLoading } = useLocalizedNavItems()
  const { data: media } = useMediaAssets()
  const logoUrl = getMediaUrl(media, "logo")

  // Tuck the bar away while reading down the page; bring it back on any
  // upward scroll. Never hide while a menu is open.
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 40)
    if (openItem || mobileOpen) return
    setHidden(y > prev && y > 200)
  })

  // Any navigation closes every menu.
  useEffect(() => {
    setMobileOpen(false)
    setOpenItem(null)
  }, [pathname])

  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? "hidden" : ""
    return () => {
      document.documentElement.style.overflow = ""
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!openItem) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenItem(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openItem])

  if (settingsLoading || navLoading || !settings || !navItems) {
    return <NavbarSkeleton />
  }

  const openMenu = (label: string | null) => {
    window.clearTimeout(closeTimer.current)
    setOpenItem(label)
  }
  // Short grace period so a diagonal mouse path to the panel doesn't close it.
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpenItem(null), 140)
  }

  const activePanel = navItems.find((i) => i.label === openItem && i.children?.length)

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: hidden ? "-140%" : 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 lg:px-6 lg:pt-4"
      >
        <div className="relative mx-auto max-w-7xl" onMouseLeave={scheduleClose}>
          <nav
            className={`relative flex items-center gap-3 rounded-full border py-2 pl-5 pr-2 transition-[background-color,border-color,box-shadow] duration-500 ${
              scrolled || openItem || mobileOpen
                ? "border-bone/10 bg-forest/75 shadow-[var(--shadow-glass)] backdrop-blur-xl"
                : "border-bone/8 bg-forest/35 backdrop-blur-md"
            }`}
          >
            <Link to="/" className="flex shrink-0 items-center" aria-label="Abacus Audit">
              <img
                src={logoUrl || "/logo.png"}
                alt="Abacus Audit"
                className="logo-mono h-7 w-auto lg:h-8"
              />
            </Link>

            <ul
              className="hidden min-w-0 flex-1 items-center justify-center lg:flex"
              onMouseLeave={() => setHovered(null)}
            >
              {navItems.map((item) => {
                const hasChildren = Boolean(item.children?.length)
                const active = isItemActive(item, pathname)
                const open = openItem === item.label
                return (
                  <li
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => {
                      setHovered(item.label)
                      openMenu(hasChildren ? item.label : null)
                    }}
                  >
                    <Link
                      to={item.href}
                      onFocus={() => openMenu(hasChildren ? item.label : null)}
                      aria-haspopup={hasChildren || undefined}
                      aria-expanded={hasChildren ? open : undefined}
                      className={`relative flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-colors duration-300 xl:px-3.5 xl:text-[14px] ${
                        active || open ? "text-bone" : "text-bone/70 hover:text-bone"
                      }`}
                    >
                      {hovered === item.label && (
                        <motion.span
                          layoutId="nav-hover"
                          className="absolute inset-0 rounded-full bg-bone/[0.07]"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative">{item.label}</span>
                      {hasChildren && (
                        <ChevronDown
                          className={`relative h-3.5 w-3.5 opacity-60 transition-transform duration-300 ${
                            open ? "rotate-180" : ""
                          }`}
                        />
                      )}
                      {active && (
                        <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sage shadow-[var(--shadow-glow)]" />
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex">
              <LanguageSwitcher />
              <Button to="/elaqe" size="sm" className="whitespace-nowrap py-2.5 pl-4 pr-3">
                {t("common.getOffer")}
                <span className="grid h-5 w-5 place-items-center rounded-full bg-sage/20">
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover/btn:rotate-45" />
                </span>
              </Button>
            </div>

            {/* Mobile toggle: two lines that cross into an X. */}
            <button
              type="button"
              className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-bone/12 bg-moss/60 lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? t("ui.close") : t("ui.menu")}
              aria-expanded={mobileOpen}
            >
              <span className="relative block h-3 w-4">
                <motion.span
                  animate={mobileOpen ? { top: 5, rotate: 45 } : { top: 1, rotate: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="absolute left-0 h-[1.5px] w-4 rounded-full bg-bone"
                />
                <motion.span
                  animate={mobileOpen ? { top: 5, rotate: -45 } : { top: 9, rotate: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="absolute left-0 h-[1.5px] w-4 rounded-full bg-bone"
                />
              </span>
            </button>

            {!mobileOpen && (
              <div className="pointer-events-none absolute inset-x-6 bottom-0 h-px overflow-hidden">
                <ScrollProgress />
              </div>
            )}
          </nav>

          {/* Desktop dropdown. pt-2 bridges the gap so hover isn't lost. */}
          <AnimatePresence>
            {activePanel && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="absolute left-1/2 top-full hidden -translate-x-1/2 pt-2 lg:block"
                onMouseEnter={() => window.clearTimeout(closeTimer.current)}
              >
                <PanelFrame>
                  <MegaPanel
                    key={activePanel.label}
                    item={activePanel}
                    pathname={pathname}
                    onNavigate={() => setOpenItem(null)}
                  />
                </PanelFrame>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Dim the page behind an open dropdown. */}
      <AnimatePresence>
        {activePanel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none fixed inset-0 z-40 hidden bg-night/50 backdrop-blur-[2px] lg:block"
            aria-hidden
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <MobileMenu
            navItems={navItems}
            pathname={pathname}
            phone={settings.phone}
            email={settings.email}
            onClose={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
