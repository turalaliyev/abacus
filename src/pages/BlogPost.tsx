import { useParams } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { useTranslation } from "react-i18next"
import { PageHeader } from "../components/ui/PageHeader"
import { Button } from "../components/ui/Button"
import { RichText } from "../components/ui/RichText"
import { Skeleton } from "../components/ui/Skeleton"
import { AnimatedSection } from "../components/ui/AnimatedSection"
import { useMediaAssets } from "../hooks/useSiteData"
import { useLocalizedBlogPosts } from "../hooks/useLocalizedData"
import { formatBlogDate, getMediaUrl } from "../lib/media"
import { NotFound } from "./NotFound"

/** One published article at /bloq/:slug. */
export function BlogPost() {
  const { t } = useTranslation()
  const { slug } = useParams<{ slug: string }>()
  const { data: posts, isLoading } = useLocalizedBlogPosts()
  const { data: media } = useMediaAssets()

  const post = posts?.find((p) => p.slug === slug)

  // A slug with no published row is a real 404, not an empty article.
  if (!isLoading && posts && !post) return <NotFound />

  const isLaw = post?.post_type === "qanunvericilik"
  const section = isLaw
    ? { label: t("pages.blogLaw.title"), href: "/bloq/qanunvericilik" }
    : { label: t("pages.blogNews.title"), href: "/bloq/xeberler" }
  const cover = post?.cover_image_url || getMediaUrl(media, "blog_default")

  return (
    <>
      <PageHeader title={post?.title ?? ""} breadcrumb={post?.title} image={cover || undefined} />
      <section className="bg-night py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-12 lg:px-8">
          {isLoading || !post ? (
            <div className="space-y-4 lg:col-span-8 lg:col-start-3">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ) : (
            <>
              {/* Meta rail, pinned beside the article on desktop. */}
              <aside className="lg:col-span-3">
                <div className="space-y-6 border-t border-bone/10 pt-6 lg:sticky lg:top-32">
                  <div>
                    <div className="label">{section.label}</div>
                    {post.category && (
                      <div className="mt-3 text-[15px] text-bone">{post.category}</div>
                    )}
                    <time dateTime={post.published_at} className="mt-1 block text-[14px] text-mist">
                      {formatBlogDate(post.published_at)}
                    </time>
                  </div>
                  <Button to={section.href} variant="ghost" size="sm">
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:-translate-x-0.5" aria-hidden />
                    {section.label}
                  </Button>
                </div>
              </aside>

              <AnimatedSection className="lg:col-span-8 lg:col-start-5">
                <article>
                  {post.excerpt && (
                    <p className="mb-12 text-balance text-[clamp(20px,2.2vw,26px)] font-medium leading-[1.45] tracking-[-0.02em] text-bone">
                      {post.excerpt}
                    </p>
                  )}
                  <RichText content={post.content} />
                </article>
              </AnimatedSection>
            </>
          )}
        </div>
      </section>
    </>
  )
}
