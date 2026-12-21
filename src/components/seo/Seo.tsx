import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { blogPostSeo, getSeoForPath, headTags, jsonLdForPage } from '../../lib/seo'
import type { SiteLocale } from '../../lib/localePath'
import { useLocalizedBlogPosts, useLocalizedFaqItems } from '../../hooks/useLocalizedData'

/**
 * Keeps <head> in sync during client-side navigation.
 *
 * The build prerenders the correct head into every static HTML file (one per
 * page per language), so this only takes over once React drives navigation.
 * Both use headTags() from src/lib/seo.ts, and every tag they own carries
 * data-seo, so the set is swapped as a whole and never duplicated.
 */

const SEO_ATTR = 'data-seo'
const JSON_LD_ATTR = 'data-seo-jsonld'

function replaceTags(tags: ReturnType<typeof headTags>) {
  document.head.querySelectorAll(`[${SEO_ATTR}]`).forEach((el) => el.remove())
  const frag = document.createDocumentFragment()
  for (const { tag, attrs } of tags) {
    const el = document.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
    el.setAttribute(SEO_ATTR, '')
    frag.appendChild(el)
  }
  document.head.appendChild(frag)
}

function setJsonLd(blocks: Record<string, unknown>[]) {
  document.head.querySelectorAll(`script[${JSON_LD_ATTR}]`).forEach((el) => el.remove())
  for (const block of blocks) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute(JSON_LD_ATTR, '')
    script.textContent = JSON.stringify(block)
    document.head.appendChild(script)
  }
}

export function Seo() {
  // Router-relative: "/xidmetler" whether the address is /xidmetler or /ru/xidmetler.
  const { pathname } = useLocation()
  const { i18n } = useTranslation()
  const locale = (['az', 'en', 'ru'].includes(i18n.language) ? i18n.language : 'az') as SiteLocale
  const { data: faqItems } = useLocalizedFaqItems()

  // Article pages (/bloq/:slug) take their head from the CMS row, not the
  // static route table. The two bloq index pages are static routes.
  const blogSlug = /^\/bloq\/([^/]+)$/.exec(pathname.replace(/\/$/, ''))?.[1]
  const isBlogArticle = Boolean(blogSlug) && blogSlug !== 'xeberler' && blogSlug !== 'qanunvericilik'
  const { data: blogPosts } = useLocalizedBlogPosts()
  const blogPost = isBlogArticle ? blogPosts?.find((p) => p.slug === blogSlug) : undefined
  // Until the posts arrive we cannot tell a real article from a dead slug, so
  // leave the head alone rather than flash a noindex title.
  const awaitingBlog = isBlogArticle && !blogPosts

  useEffect(() => {
    if (awaitingBlog) return
    const seo = blogPost ? blogPostSeo(blogPost, locale) : getSeoForPath(pathname, locale)
    document.title = seo.title
    replaceTags(headTags(seo))
    // Pass the FAQ the page is actually rendering so the markup can't drift
    // from the visible content.
    setJsonLd(jsonLdForPage(seo, { faq: faqItems }))
  }, [pathname, locale, faqItems, blogPost, awaitingBlog])

  return null
}
