/**
 * Post-build SEO step.
 *
 * Vite emits a single dist/index.html shell. Crawlers that don't execute
 * JavaScript — most notably the Facebook, WhatsApp and LinkedIn link-preview
 * fetchers — see only that shell, so every route would share one title and one
 * description. This script fixes that by writing a real static HTML file per
 * route with its own <head>, plus a crawlable content fallback inside #root.
 *
 * The app mounts with createRoot(), which replaces the container's contents,
 * so the fallback markup is discarded the moment React boots. Users never see
 * it; crawlers without JS do.
 *
 * Route metadata comes from src/lib/seo.ts — the same module the running app
 * uses — via Node's native TypeScript type-stripping. One source of truth.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  LOCALES,
  SITE_URL,
  allRoutes,
  alternatesFor,
  blogPostSeo,
  headTags,
  jsonLdForPage,
  pageUrl,
} from '../src/lib/seo.ts'
import { localizePath } from '../src/lib/localePath.ts'
import { navItems, siteConfig } from '../src/data/content.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// SEO_DIST lets a test build run against another output folder.
const dist = process.env.SEO_DIST || join(root, 'dist')

// Netlify injects env vars directly; locally they live in .env. Either is fine,
// and a missing file just means the FAQ falls back to the static list.
try {
  process.loadEnvFile(join(root, '.env'))
} catch {
  /* no .env — expected in CI */
}

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** JSON-LD sits in a <script>, so only the closing-tag sequence is dangerous. */
const escJsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c')

/**
 * Search-console ownership tags. Set the codes as Netlify environment
 * variables (Site configuration → Environment variables) and redeploy:
 * GOOGLE_SITE_VERIFICATION, YANDEX_VERIFICATION, BING_SITE_VERIFICATION.
 */
const VERIFICATION = [
  ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
  ['yandex-verification', process.env.YANDEX_VERIFICATION],
  ['msvalidate.01', process.env.BING_SITE_VERIFICATION],
].filter(([, v]) => v)

function headFor(seo, faq) {
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    ...headTags(seo).map(
      ({ tag, attrs }) =>
        `<${tag} ${Object.entries(attrs)
          .map(([k, v]) => `${k}="${esc(v)}"`)
          .join(' ')} data-seo />`,
    ),
    ...VERIFICATION.map(([name, v]) => `<meta name="${name}" content="${esc(v)}" />`),
  ]
  for (const block of jsonLdForPage(seo, { faq })) {
    tags.push(`<script type="application/ld+json" data-seo-jsonld>${escJsonLd(block)}</script>`)
  }
  return tags.join('\n    ')
}

/** Flat list of every internal link in this language, so a no-JS crawler can reach each page. */
function crawlableNav(locale) {
  const links = []
  for (const item of navItems) {
    links.push(`<a href="${esc(localizePath(item.href, locale))}">${esc(item.label)}</a>`)
    for (const child of item.children ?? []) {
      links.push(`<a href="${esc(localizePath(child.href, locale))}">${esc(child.label)}</a>`)
    }
  }
  // Cross-links between the language versions.
  for (const l of LOCALES) {
    if (l !== locale) links.push(`<a href="${esc(localizePath('/', l))}" hreflang="${l}">${l.toUpperCase()}</a>`)
  }
  return links.join('\n        ')
}

/**
 * Static markup placed inside #root. React replaces it on mount, but mounting
 * still takes a beat (bundle download + parse + execute), during which a
 * JS-enabled browser would otherwise paint this raw markup — visible as a
 * flash of unstyled content. It's visually hidden (off-screen, not
 * display:none) so sighted JS users never see it, while it stays fully
 * present in the HTML source and the accessibility tree for crawlers,
 * screen readers, and JS-disabled visitors.
 */
function fallbackBody(seo) {
  const trail = seo.breadcrumb ?? []
  return `
      <div id="seo-fallback" style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
        <nav aria-label="Naviqasiya">
        ${crawlableNav(seo.locale)}
        </nav>
        <nav aria-label="Breadcrumb">
        ${trail.map((c) => `<a href="${esc(localizePath(c.path, seo.locale))}">${esc(c.name)}</a>`).join('\n        ')}
        </nav>
        <main>
          <h1>${esc(seo.title.replace(/\s*\|\s*Abacus Audit$/, ''))}</h1>
          <p>${esc(seo.description)}</p>
          ${seo.body ? `<article>${seo.body}</article>` : ''}
        </main>
        <footer>
          <p>${esc(siteConfig.legalName)}</p>
          <address>${esc(siteConfig.address.full)}</address>
          <p><a href="tel:${esc(siteConfig.phone.replace(/\s/g, ''))}">${esc(siteConfig.phone)}</a></p>
          <p><a href="mailto:${esc(siteConfig.email)}">${esc(siteConfig.email)}</a></p>
          <p>${esc(siteConfig.hours.days)} ${esc(siteConfig.hours.time)}</p>
        </footer>
      </div>`
}

function buildPage(shell, seo, faq) {
  let html = shell

  // Drop the shell's generic title/description so they can't compete.
  // Anchored to the start of a line (a real tag always is) so this can't
  // latch onto the word "<title>" if it ever appears inside prose in an
  // HTML comment above it — that previously ate everything through the
  // real tag's closing bracket, including the comment's own "-->", which
  // left the rest of the document — app script included — inside an
  // unterminated comment and rendered a blank page.
  html = html.replace(/^[ \t]*<title>[\s\S]*?<\/title>[ \t]*\n?/im, '')
  html = html.replace(/^[ \t]*<meta\b[^>]*\bname="description"[^>]*>[ \t]*\n?/im, '')

  html = html.replace(/<html lang="[^"]*">/, `<html lang="${seo.locale}">`)
  html = html.replace('</head>', `  ${headFor(seo, faq)}\n  </head>`)
  html = html.replace('<div id="root"></div>', `<div id="root">${fallbackBody(seo)}</div>`)

  return html
}

/** Sitemap with every language version listed against each other (xhtml:link). */
function sitemap(routes) {
  const urls = routes
    .filter((r) => !r.noindex)
    .map((r) => {
      const alternates = alternatesFor(r)
        .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}" />`)
        .join('\n')
      const lastmod = r.lastmod ? `\n    <lastmod>${esc(r.lastmod.slice(0, 10))}</lastmod>` : ''
      return `  <url>
    <loc>${esc(pageUrl(r.path, r.locale))}</loc>${lastmod}
${alternates}
  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
}

const robots = `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${SITE_URL}/sitemap.xml
`

/**
 * Pulls the published FAQ so the prerendered FAQPage markup matches what the
 * CMS will render. Any failure (offline build, table not created yet) falls
 * back to the static list rather than breaking the build.
 */
async function fetchFaq() {
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return undefined

  try {
    const res = await fetch(
      `${url}/rest/v1/faq_items?select=question,answer&is_published=eq.true&order=sort_order`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } },
    )
    if (!res.ok) return undefined
    const rows = await res.json()
    return Array.isArray(rows) && rows.length ? rows : undefined
  } catch {
    return undefined
  }
}

/** Published CMS articles, so each gets its own prerendered head and body. */
async function fetchBlogPosts() {
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return []

  try {
    const res = await fetch(
      `${url}/rest/v1/blog_posts?select=*&is_published=eq.true&order=published_at.desc`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } },
    )
    if (!res.ok) return []
    const rows = await res.json()
    return Array.isArray(rows) ? rows : []
  } catch {
    return []
  }
}

/**
 * One route per language a post is translated into (Azerbaijani always).
 * Mirrors localizeBlogPost in src/lib/localize.ts.
 */
function blogRoutesFromRow(row) {
  const pick = (i18n, fallback, locale) => i18n?.[locale]?.trim() || i18n?.az || fallback || ''
  const translations = LOCALES.filter((l) => l === 'az' || Boolean(row.title_i18n?.[l]?.trim()))
  return translations.map((locale) => ({
    ...blogPostSeo(
      {
        slug: row.slug,
        title: pick(row.title_i18n, row.title, locale),
        excerpt: pick(row.excerpt_i18n, row.excerpt, locale),
        category: pick(row.category_i18n, row.category, locale),
        cover_image_url: row.cover_image_url,
        published_at: row.published_at,
        post_type: row.post_type,
        translations,
      },
      locale,
    ),
    body: pick(row.content_i18n, row.content, locale),
  }))
}

/** dist path for a page: "/" → dist/index.html, "/ru/xidmetler" → dist/ru/xidmetler/index.html. */
function outPathFor(seo) {
  const url = localizePath(seo.path, seo.locale)
  return url === '/' ? join(dist, 'index.html') : join(dist, url.replace(/^\/|\/$/g, ''), 'index.html')
}

async function main() {
  const shellPath = join(dist, 'index.html')
  const shell = await readFile(shellPath, 'utf8')
  const blogRoutes = (await fetchBlogPosts()).flatMap(blogRoutesFromRow)
  const routes = [...LOCALES.flatMap((l) => allRoutes(l)), ...blogRoutes]
  console.log(`SEO: ${blogRoutes.length} blog article pages (all languages)`)

  const faq = await fetchFaq()
  console.log(faq ? `SEO: FAQ schema from CMS (${faq.length})` : 'SEO: FAQ schema from static fallback')

  for (const seo of routes) {
    // The CMS FAQ text is Azerbaijani; other languages carry no FAQ markup
    // rather than markup that doesn't match the page.
    const html = buildPage(shell, seo, seo.locale === 'az' ? faq : [])
    const outPath = outPathFor(seo)
    await mkdir(dirname(outPath), { recursive: true })
    await writeFile(outPath, html, 'utf8')
  }

  await writeFile(join(dist, 'sitemap.xml'), sitemap(routes), 'utf8')
  await writeFile(join(dist, 'robots.txt'), robots, 'utf8')

  console.log(`SEO: prerendered ${routes.length} pages + sitemap.xml + robots.txt`)
}

await main()
