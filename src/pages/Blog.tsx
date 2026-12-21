import { Link, NavLink } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"
import { useTranslation } from "react-i18next"
import { PageHeader } from "../components/ui/PageHeader"
import { AnimatedSection, StaggerContainer, StaggerItem } from "../components/ui/AnimatedSection"
import { BlogGridSkeleton } from "../components/ui/Skeleton"
import { useMediaAssets } from "../hooks/useSiteData"
import { useLocalizedBlogPosts } from "../hooks/useLocalizedData"
import { formatBlogDate, getMediaUrl } from "../lib/media"
import type { BlogPost } from "../types/database"

type BlogProps = {
  /** "all" is /bloq: both sections together, newest first. */
  variant?: "all" | "xeberler" | "qanunvericilik"
}

function Cover({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[18px] bg-[radial-gradient(circle_at_30%_20%,rgba(63,94,58,0.6),transparent_70%)] bg-moss ${className}`}
    >
      {src && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover opacity-90 transition-all duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] group-hover:opacity-100"
          onError={(e) => {
            // Dead CMS link — fall back to the gradient tile.
            e.currentTarget.style.display = "none"
          }}
        />
      )}
    </div>
  )
}

function Meta({ post }: { post: BlogPost }) {
  const { i18n } = useTranslation()
  return (
    <div className="flex flex-wrap items-center gap-3 text-[12px] text-mist">
      {post.category && (
        <span className="rounded-full border border-sage/25 bg-sage/10 px-2.5 py-1 font-medium uppercase tracking-[0.08em] text-sage">
          {post.category}
        </span>
      )}
      <time dateTime={post.published_at}>{formatBlogDate(post.published_at, i18n.language)}</time>
    </div>
  )
}

const HEADINGS = {
  all: "pages.blogAll",
  xeberler: "pages.blogNews",
  qanunvericilik: "pages.blogLaw",
} as const

export function Blog({ variant = "all" }: BlogProps) {
  const { t } = useTranslation()
  const { data: posts, isLoading } = useLocalizedBlogPosts(variant === "all" ? undefined : variant)
  const { data: media } = useMediaAssets()
  // The "blog_default" media asset is the banner at the top of the blog pages.
  // Posts without their own cover show the plain gradient tile instead.
  const banner = getMediaUrl(media, "blog_default") || undefined

  const tabs = [
    { to: "/bloq", label: t("ui.allPosts") },
    { to: "/bloq/xeberler", label: t("pages.blogNews.title") },
    { to: "/bloq/qanunvericilik", label: t("pages.blogLaw.title") },
  ]

  const [featured, ...rest] = posts ?? []

  return (
    <>
      <PageHeader
        title={t(`${HEADINGS[variant]}.title`)}
        subtitle={t(`${HEADINGS[variant]}.subtitle`)}
        image={banner}
      />
      <section className="bg-night py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {/* Section switcher: all posts, or one section. */}
          <nav className="mb-10 flex flex-wrap gap-2" aria-label={t("pages.blogAll.title")}>
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end
                className={({ isActive }) =>
                  `rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${
                    isActive
                      ? "border-sage/40 bg-sage/15 text-bone"
                      : "border-bone/10 text-mist hover:border-bone/25 hover:text-bone"
                  }`
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>

          {isLoading ? (
            <BlogGridSkeleton />
          ) : !featured ? (
            <p className="glass rounded-[24px] p-10 text-center text-mist">{t("common.noPosts")}</p>
          ) : (
            <>
              {/* Lead story runs wide. */}
              <AnimatedSection>
                <Link
                  to={`/bloq/${featured.slug}`}
                  className="card card-hover group grid gap-2 p-2 lg:grid-cols-2"
                >
                  <Cover
                    src={featured.cover_image_url || undefined}
                    alt={featured.title}
                    className="aspect-[16/10] lg:aspect-auto lg:min-h-[420px]"
                  />
                  <div className="flex flex-col p-5 lg:p-10">
                    <Meta post={featured} />
                    <h2 className="mt-6 text-balance text-[clamp(26px,3vw,40px)] font-medium leading-[1.1] tracking-[-0.035em] text-bone">
                      {featured.title}
                    </h2>
                    <p className="mt-5 line-clamp-4 text-[16px] leading-[1.7] text-mist">
                      {featured.excerpt}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-2 pt-8 text-[14px] font-medium text-bone transition-colors group-hover:text-sage">
                      {t("common.readMore")}
                      <span className="grid h-8 w-8 place-items-center rounded-full border border-bone/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-sage group-hover:bg-sage group-hover:text-night">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </span>
                  </div>
                </Link>
              </AnimatedSection>

              {rest.length > 0 && (
                <StaggerContainer className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post) => (
                    <StaggerItem key={post.id}>
                      <Link
                        to={`/bloq/${post.slug}`}
                        className="card card-hover group flex h-full flex-col p-2"
                      >
                        <Cover
                          src={post.cover_image_url || undefined}
                          alt={post.title}
                          className="aspect-[16/10]"
                        />
                        <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
                          <Meta post={post} />
                          <h3 className="mt-4 text-[20px] font-medium leading-[1.2] tracking-[-0.025em] text-bone">
                            {post.title}
                          </h3>
                          <p className="mt-3 line-clamp-3 flex-1 text-[15px] leading-[1.6] text-mist">
                            {post.excerpt}
                          </p>
                          <span className="mt-6 inline-flex items-center gap-2 border-t border-bone/8 pt-4 text-[13px] font-medium text-bone/80 transition-colors group-hover:text-sage">
                            {t("common.readMore")}
                            <span className="h-px w-4 bg-current transition-all duration-500 group-hover:w-8" />
                          </span>
                        </div>
                      </Link>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
