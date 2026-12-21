/**
 * Single source of truth for page metadata and structured data.
 *
 * Imported by the React app at runtime (the <Seo> component) *and* by the
 * build scripts in /scripts, which run it through Node's native TypeScript
 * type-stripping. Keep this file to erasable syntax only — no enums, no
 * parameter properties, no namespaces.
 *
 * Every page exists in three languages at its own URL (/x, /en/x, /ru/x; see
 * localePath.ts). Titles and descriptions are written per language around the
 * way people in Azerbaijan search: city and country names in the phrase
 * ("Bakıda", "in Baku", "в Баку"), the licence number, and the service name
 * as it is typed into a search box rather than the on-page heading.
 */

// Explicit .ts extensions: Node's ESM loader needs them when
// scripts/postbuild.mjs imports this module. Vite and tsc accept them.
import { faqItems, services, siteConfig } from '../data/content.ts'
import { serviceImageUrl } from './serviceSlug.ts'
import {
  DEFAULT_SITE_LOCALE,
  SITE_LOCALES,
  localizePath,
  type SiteLocale,
} from './localePath.ts'

export const SITE_URL = siteConfig.url
export const DEFAULT_LOCALE = DEFAULT_SITE_LOCALE
export const LOCALES = SITE_LOCALES

/**
 * Social share image. `public/og-image.svg` is the design source; run
 * `node scripts/gen-og-image.mjs` after editing it to refresh the rasterized
 * JPG actually served here — X, LinkedIn and WhatsApp handle SVG unreliably.
 */
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`

export const OG_LOCALE: Record<SiteLocale, string> = { az: 'az_AZ', en: 'en_US', ru: 'ru_RU' }

export type PageSeo = {
  locale: SiteLocale
  title: string
  description: string
  /** Language-neutral path, always starting with "/" (e.g. "/xidmetler"). */
  path: string
  /** Extra JSON-LD blocks for this page, beyond the site-wide ones. */
  jsonLd?: Record<string, unknown>[]
  /** Trail for BreadcrumbList (language-neutral paths); the home crumb is added automatically. */
  breadcrumb?: { name: string; path: string }[]
  /** schema.org type of the page itself. */
  pageType?: string
  /** Page-specific social share image (absolute URL). Falls back to OG_IMAGE. */
  image?: string
  /** Unmatched paths render this same route with a 200, so crawlers need an explicit signal to skip it. */
  noindex?: boolean
  /** Languages this page exists in. Defaults to all three. */
  locales?: readonly SiteLocale[]
  /**
   * Search phrases this page should rank for, in all three languages. Emitted
   * as <meta name="keywords"> (Yandex still reads it) and kept as the page's
   * search-intent checklist.
   */
  keywords?: readonly string[]
  /** Raw CMS HTML rendered into the crawlable fallback (blog posts only). */
  body?: string
  /** ISO date of the last content change, for the sitemap. */
  lastmod?: string
}

/** Absolute URL of a page in a locale. */
export function pageUrl(path: string, locale: SiteLocale): string {
  return `${SITE_URL}${localizePath(path, locale)}`
}

/** hreflang alternates for a page, x-default first (the Azerbaijani page). */
export function alternatesFor(seo: PageSeo): { hreflang: string; href: string }[] {
  const langs = seo.locales ?? SITE_LOCALES
  const xDefault = langs.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : langs[0]
  return [
    { hreflang: 'x-default', href: pageUrl(seo.path, xDefault) },
    ...langs.map((l) => ({ hreflang: l, href: pageUrl(seo.path, l) })),
  ]
}

/* ------------------------------------------------------------------ */
/* Search variants                                                     */
/* ------------------------------------------------------------------ */

/** Brand and core terms that every page carries. */
const CORE_KEYWORDS = [
  'Abacus Audit',
  'Abacus Audit And Consulting',
  'auditor şirkəti Bakı',
  'audit şirkəti Azərbaycan',
  'AT/135 auditor',
  'audit company Baku',
  'аудиторская компания Баку',
]

const PAGE_KEYWORDS: Record<string, readonly string[]> = {
  '/': [
    'audit xidmətləri Bakı',
    'audit şirkəti Bakı',
    'auditor xidməti',
    'vergi məsləhəti Bakı',
    'mühasibatlıq xidmətləri Bakı',
    'mühasib xidməti',
    'konsaltinq şirkəti Bakı',
    'maliyyə audit Azərbaycan',
    'kadr kargüzarlığı Bakı',
    'miqrasiya xidmətləri Bakı',
    'şirkət qeydiyyatı Bakı',
    'audit firm Baku',
    'tax consulting Azerbaijan',
    'accounting services Baku',
    'аудит Баку',
    'налоговый консалтинг Азербайджан',
    'бухгалтерские услуги Баку',
  ],
  '/haqqimizda': [
    'audit şirkəti haqqında',
    'Bakı auditor şirkəti 2017',
    'Auditorlar Palatası üzvü',
    'about Abacus Audit Baku',
    'о компании Abacus Audit',
  ],
  '/niye-biz': [
    'ən yaxşı audit şirkəti Bakı',
    'etibarlı auditor Bakı',
    'why choose Abacus Audit',
    'лучшая аудиторская компания Баку',
  ],
  '/partnyorlar': [
    'audit müştəriləri Bakı',
    'Abacus Audit partnyorlar',
    'Abacus Audit clients Baku',
    'клиенты аудиторской компании Баку',
  ],
  '/xidmetler': [
    'audit və konsaltinq xidmətləri',
    'mühasibat və vergi xidmətləri Bakı',
    'hüquqi və kadr xidmətləri Bakı',
    'accounting and audit services Azerbaijan',
    'аудит и консалтинг Баку',
  ],
  '/bloq': [
    'vergi xəbərləri Azərbaycan',
    'mühasibat bloqu',
    'audit məqalələri',
    'Azerbaijan tax news',
    'налоги Азербайджан новости',
  ],
  '/bloq/xeberler': [
    'audit xəbərləri',
    'vergi xəbərləri',
    'Azerbaijan audit news',
    'новости аудита Азербайджан',
  ],
  '/bloq/qanunvericilik': [
    'vergi qanunvericiliyi dəyişiklikləri',
    'Vergi Məcəlləsi dəyişiklik',
    'əmək məcəlləsi dəyişiklik',
    'Azerbaijan tax law changes',
    'изменения Налогового кодекса Азербайджана',
  ],
  '/akademiya': [
    'mühasibat kursu Bakı',
    'maliyyə təlimi Bakı',
    'dövlət satınalmaları təlim',
    'accounting course Baku',
    'курсы бухгалтерии Баку',
  ],
  '/kalkulyator': [
    'əmək haqqı kalkulyatoru',
    'maaş kalkulyatoru',
    'gross net kalkulyator',
    'əmək haqqından vergi hesablama',
    'salary calculator Azerbaijan',
    'калькулятор зарплаты Азербайджан',
  ],
  '/elaqe': [
    'Abacus Audit əlaqə',
    'audit şirkəti ünvan Bakı',
    'auditor telefon Bakı',
    'contact Abacus Audit Baku',
    'контакты Abacus Audit',
  ],
  '/muraciet': [
    'audit qiyməti',
    'audit təklifi almaq',
    'pulsuz vergi məsləhəti',
    'free audit consultation Baku',
    'бесплатная консультация аудит Баку',
  ],
}

function keywordsFor(path: string, extra: readonly string[] = []): string[] {
  return [...new Set([...extra, ...(PAGE_KEYWORDS[path] ?? []), ...CORE_KEYWORDS])]
}

/* ------------------------------------------------------------------ */
/* Page copy                                                           */
/* ------------------------------------------------------------------ */

type Copy = { title: string; description: string; crumb: string }
type ByLocale<T> = Record<SiteLocale, T>

const BRAND = 'Abacus Audit'
const b = (title: string) => `${title} | ${BRAND}`

const HOME_CRUMB: ByLocale<string> = { az: 'Əsas', en: 'Home', ru: 'Главная' }

const STATIC_PAGES: Record<string, { copy: ByLocale<Copy>; parent?: string; pageType?: string }> = {
  '/': {
    copy: {
      az: {
        title: 'Abacus Audit — Bakıda audit, vergi və mühasibatlıq xidmətləri',
        description:
          'Bakıda lisenziyalı auditor şirkəti (AT/135). Audit, vergi məsləhəti, mühasibat uçotu, konsaltinq, kadr və miqrasiya xidmətləri. Pulsuz ilkin məsləhət.',
        crumb: HOME_CRUMB.az,
      },
      en: {
        title: 'Abacus Audit — Audit, Tax & Accounting Firm in Baku, Azerbaijan',
        description:
          'Licensed audit firm in Baku (AT/135). Statutory audit, tax advice, accounting, consulting, HR and migration services across Azerbaijan. Free first consultation.',
        crumb: HOME_CRUMB.en,
      },
      ru: {
        title: 'Abacus Audit — аудит, налоги и бухгалтерия в Баку',
        description:
          'Аудиторская компания в Баку с лицензией AT/135. Аудит, налоговый консалтинг, бухгалтерский учёт, кадровые и миграционные услуги в Азербайджане.',
        crumb: HOME_CRUMB.ru,
      },
    },
  },
  '/haqqimizda': {
    pageType: 'AboutPage',
    copy: {
      az: {
        title: b('Haqqımızda — Bakıda auditor şirkəti'),
        description:
          'Abacus Audit And Consulting MMC 2017-ci ildən Bakıda audit, mühasibat, vergi və hüquq xidmətləri göstərir. Auditorlar Palatasının üzvü, lisenziya AT/135.',
        crumb: 'Haqqımızda',
      },
      en: {
        title: b('About Us — Audit Firm in Baku since 2017'),
        description:
          'Abacus Audit And Consulting has provided audit, accounting, tax and legal services in Baku since 2017. Member of the Chamber of Auditors of Azerbaijan, licence AT/135.',
        crumb: 'About us',
      },
      ru: {
        title: b('О компании — аудиторская фирма в Баку'),
        description:
          'Abacus Audit And Consulting с 2017 года оказывает в Баку услуги аудита, бухгалтерии, налогового и юридического консалтинга. Член Палаты аудиторов, лицензия AT/135.',
        crumb: 'О компании',
      },
    },
  },
  '/niye-biz': {
    copy: {
      az: {
        title: 'Niyə Abacus Audit — Bakıda etibarlı auditor',
        description:
          'Zəngin təcrübə, sertifikatlı auditorlar, çoxsəviyyəli keyfiyyət nəzarəti və şəffaf qiymət — Bakıda Abacus Audit-i seçməyin səbəbləri.',
        crumb: 'Niyə biz',
      },
      en: {
        title: 'Why Abacus Audit — a Trusted Auditor in Baku',
        description:
          'Years of practice, certified auditors, multi-level quality control and transparent pricing: why companies in Azerbaijan choose Abacus Audit.',
        crumb: 'Why us',
      },
      ru: {
        title: 'Почему Abacus Audit — надёжный аудитор в Баку',
        description:
          'Опыт, сертифицированные аудиторы, многоуровневый контроль качества и прозрачные цены — почему компании Азербайджана выбирают Abacus Audit.',
        crumb: 'Почему мы',
      },
    },
  },
  '/partnyorlar': {
    copy: {
      az: {
        title: b('Müştərilərimiz və partnyorlarımız'),
        description:
          'Bizə etibar edən dövlət qurumları və şirkətlər: Bakı Beynəlxalq Dəniz Ticarət Limanı, Dövlət İmtahan Mərkəzi, Aqrar Sığorta Fondu və digərləri.',
        crumb: 'Partnyorlarımız',
      },
      en: {
        title: b('Clients and Partners in Azerbaijan'),
        description:
          'State bodies and companies that trust us, including the Baku International Sea Trade Port, the State Examination Centre and the Agrarian Insurance Fund.',
        crumb: 'Partners',
      },
      ru: {
        title: b('Клиенты и партнёры в Азербайджане'),
        description:
          'Нам доверяют госструктуры и компании: Бакинский международный морской торговый порт, Государственный экзаменационный центр, Фонд аграрного страхования и другие.',
        crumb: 'Партнёры',
      },
    },
  },
  '/xidmetler': {
    pageType: 'CollectionPage',
    copy: {
      az: {
        title: b('Audit, vergi və mühasibat xidmətləri Bakıda'),
        description:
          'Audit, vergi uçotu, mühasibatlıq, konsaltinq, qiymətləndirmə, hüquqi xidmətlər, şirkət qeydiyyatı, kadr və miqrasiya — Azərbaycanda 9 istiqamət.',
        crumb: 'Xidmətlər',
      },
      en: {
        title: b('Audit, Tax & Accounting Services in Baku'),
        description:
          'Audit, tax, accounting, consulting, valuation, legal services, company registration, HR and migration support for businesses in Azerbaijan.',
        crumb: 'Services',
      },
      ru: {
        title: b('Аудит, налоги и бухгалтерские услуги в Баку'),
        description:
          'Аудит, налоговый учёт, бухгалтерия, консалтинг, оценка, юридические услуги, регистрация компаний, кадры и миграция — 9 направлений в Азербайджане.',
        crumb: 'Услуги',
      },
    },
  },
  '/bloq': {
    pageType: 'CollectionPage',
    copy: {
      az: {
        title: b('Vergi və audit bloqu — Azərbaycan'),
        description:
          'Azərbaycanda audit, vergi və mühasibatlıq üzrə xəbərlər, qanunvericilik dəyişiklikləri və praktik izahlar.',
        crumb: 'Bloq',
      },
      en: {
        title: b('Tax and Audit Blog — Azerbaijan'),
        description:
          'News, legislative changes and practical explanations on audit, tax and accounting in Azerbaijan.',
        crumb: 'Blog',
      },
      ru: {
        title: b('Блог о налогах и аудите в Азербайджане'),
        description:
          'Новости, изменения законодательства и практические разъяснения по аудиту, налогам и бухгалтерии в Азербайджане.',
        crumb: 'Блог',
      },
    },
  },
  '/bloq/xeberler': {
    parent: '/bloq',
    pageType: 'CollectionPage',
    copy: {
      az: {
        title: b('Audit və vergi xəbərləri'),
        description: 'Abacus Audit-dən və Azərbaycanın audit-konsaltinq sahəsindən ən son xəbərlər.',
        crumb: 'Xəbərlər',
      },
      en: {
        title: b('Audit and Tax News'),
        description: 'The latest news from Abacus Audit and the audit and consulting sector in Azerbaijan.',
        crumb: 'News',
      },
      ru: {
        title: b('Новости аудита и налогов'),
        description: 'Последние новости Abacus Audit и сферы аудита и консалтинга в Азербайджане.',
        crumb: 'Новости',
      },
    },
  },
  '/bloq/qanunvericilik': {
    parent: '/bloq',
    pageType: 'CollectionPage',
    copy: {
      az: {
        title: b('Vergi qanunvericiliyində dəyişikliklər'),
        description:
          'Vergi, əmək və mühasibat uçotu qanunvericiliyindəki dəyişikliklər və onların Azərbaycanda biznesə təsiri.',
        crumb: 'Qanunvericilik',
      },
      en: {
        title: b('Azerbaijan Tax Law Changes'),
        description:
          'Changes to tax, labour and accounting legislation in Azerbaijan and what they mean for your business.',
        crumb: 'Legislation',
      },
      ru: {
        title: b('Изменения налогового законодательства АР'),
        description:
          'Изменения налогового, трудового и бухгалтерского законодательства Азербайджана и их влияние на бизнес.',
        crumb: 'Законодательство',
      },
    },
  },
  '/akademiya': {
    copy: {
      az: {
        title: b('Mühasibatlıq və maliyyə kursları Bakıda'),
        description:
          'Abacus Akademiya: maliyyə və mühasibatlıq, insan resursları və dövlət satınalmaları üzrə praktiki təlimlər və pulsuz bilik testi.',
        crumb: 'Akademiya',
      },
      en: {
        title: b('Accounting and Finance Courses in Baku'),
        description:
          'Abacus Academy: practical training in finance and accounting, human resources and public procurement, plus a free knowledge test.',
        crumb: 'Academy',
      },
      ru: {
        title: b('Курсы бухгалтерии и финансов в Баку'),
        description:
          'Академия Abacus: практические курсы по финансам и бухучёту, управлению персоналом и госзакупкам, а также бесплатный тест знаний.',
        crumb: 'Академия',
      },
    },
  },
  '/kalkulyator': {
    copy: {
      az: {
        title: b('Əmək haqqı kalkulyatoru 2026 — GROSS və NET'),
        description:
          'Əmək haqqından tutulmaların onlayn hesablanması: gəlir vergisi, DSMF, işsizlik və icbari tibbi sığorta. GROSS-dan NET-ə və NET-dən GROSS-a.',
        crumb: 'Kalkulyator',
      },
      en: {
        title: b('Azerbaijan Salary Calculator 2026 — Gross to Net'),
        description:
          'Calculate payroll deductions in Azerbaijan online: income tax, social insurance, unemployment and medical insurance. Gross to net and net to gross.',
        crumb: 'Calculator',
      },
      ru: {
        title: b('Калькулятор зарплаты 2026 — Азербайджан'),
        description:
          'Онлайн-расчёт удержаний из зарплаты в Азербайджане: подоходный налог, ГФСЗ, страхование от безработицы и медстрахование. GROSS в NET и обратно.',
        crumb: 'Калькулятор',
      },
    },
  },
  '/elaqe': {
    pageType: 'ContactPage',
    copy: {
      az: {
        title: b('Əlaqə — Bakıdakı ofisimiz'),
        description: `${siteConfig.address.full}. Tel: ${siteConfig.phone}. İş saatları: ${siteConfig.hours.days}, ${siteConfig.hours.time}.`,
        crumb: 'Əlaqə',
      },
      en: {
        title: b('Contact Us — Office in Baku'),
        description: `${siteConfig.address.street}, Narimanov district, Baku. Phone: ${siteConfig.phone}. Open Monday–Friday, 09:00–18:00.`,
        crumb: 'Contact',
      },
      ru: {
        title: b('Контакты — офис в Баку'),
        description: `Баку, Наримановский район, ул. Масуда Ализаде 138. Тел.: ${siteConfig.phone}. Пн–Пт, 09:00–18:00.`,
        crumb: 'Контакты',
      },
    },
  },
  '/muraciet': {
    copy: {
      az: {
        title: b('Pulsuz məsləhət və qiymət təklifi'),
        description:
          'Layihəniz barədə qısa məlumat verin — bir iş günü ərzində sizinlə əlaqə saxlayıb uyğun həll və qiymət təklifi hazırlayırıq.',
        crumb: 'Müraciət',
      },
      en: {
        title: b('Free Consultation and Quote'),
        description:
          'Tell us briefly about your project and we will get back to you within one business day with a solution and a price quote.',
        crumb: 'Request a quote',
      },
      ru: {
        title: b('Бесплатная консультация и расчёт стоимости'),
        description:
          'Кратко опишите задачу — в течение одного рабочего дня мы свяжемся с вами и подготовим решение и коммерческое предложение.',
        crumb: 'Заявка',
      },
    },
  },
}

/** Service pages: the name as searched, then title and description per language. */
const SERVICE_COPY: Record<string, ByLocale<{ name: string; title: string; description: string }>> = {
  audit: {
    az: {
      name: 'Audit xidməti',
      title: b('Audit xidməti Bakıda — maliyyə hesabatlarının auditi'),
      description:
        'Lisenziyalı auditorlar tərəfindən illik maliyyə hesabatlarının auditi, MHBS üzrə yoxlama və daxili audit. Bakı və bütün Azərbaycan üzrə.',
    },
    en: {
      name: 'Audit services',
      title: b('Audit Services in Baku — Financial Statement Audit'),
      description:
        'Statutory and IFRS audits of annual financial statements and internal audit by licensed auditors in Baku and across Azerbaijan.',
    },
    ru: {
      name: 'Аудиторские услуги',
      title: b('Аудит в Баку — аудит финансовой отчётности'),
      description:
        'Обязательный аудит и аудит по МСФО годовой финансовой отчётности, внутренний аудит. Лицензированные аудиторы в Баку и по всему Азербайджану.',
    },
  },
  vergi: {
    az: {
      name: 'Vergi uçotu və vergitutma',
      title: b('Vergi məsləhəti və vergi uçotu Bakıda'),
      description:
        'Vergi bəyannamələrinin hazırlanması, vergi planlaşdırması, vergi yoxlamalarında təmsilçilik və vergi riskinin qiymətləndirilməsi.',
    },
    en: {
      name: 'Tax accounting and taxation',
      title: b('Tax Advice and Tax Compliance in Baku'),
      description:
        'Tax returns, tax planning, representation during tax audits and tax risk reviews for companies operating in Azerbaijan.',
    },
    ru: {
      name: 'Налоговый учёт и налогообложение',
      title: b('Налоговый консалтинг и налоговый учёт в Баку'),
      description:
        'Подготовка налоговых деклараций, налоговое планирование, сопровождение налоговых проверок и оценка налоговых рисков в Азербайджане.',
    },
  },
  muhasibat: {
    az: {
      name: 'Mühasibat uçotu',
      title: b('Mühasibatlıq xidmətləri Bakıda — autsorsinq'),
      description:
        'Mühasibat uçotunun aparılması, uçotun bərpası, maliyyə hesabatları və əmək haqqı hesablanması. Kiçik və orta biznes üçün autsorsinq.',
    },
    en: {
      name: 'Accounting',
      title: b('Accounting Services in Baku — Outsourced Bookkeeping'),
      description:
        'Bookkeeping, accounting recovery, financial reporting and payroll for small and medium-sized businesses in Azerbaijan.',
    },
    ru: {
      name: 'Бухгалтерский учёт',
      title: b('Бухгалтерские услуги в Баку — аутсорсинг'),
      description:
        'Ведение и восстановление бухучёта, финансовая отчётность и расчёт зарплаты. Бухгалтерский аутсорсинг для малого и среднего бизнеса.',
    },
  },
  konsaltinq: {
    az: {
      name: 'Konsaltinq',
      title: b('Biznes konsaltinq və maliyyə məsləhəti Bakıda'),
      description:
        'Maliyyə və idarəetmə konsaltinqi, biznes proseslərinin təhlili və təkmilləşdirilməsi, investisiya və restrukturizasiya üzrə məsləhət.',
    },
    en: {
      name: 'Consulting',
      title: b('Business and Financial Consulting in Baku'),
      description:
        'Financial and management consulting, business process review, investment and restructuring advice for companies in Azerbaijan.',
    },
    ru: {
      name: 'Консалтинг',
      title: b('Бизнес- и финансовый консалтинг в Баку'),
      description:
        'Финансовый и управленческий консалтинг, анализ и улучшение бизнес-процессов, консультации по инвестициям и реструктуризации.',
    },
  },
  qiymetlendirme: {
    az: {
      name: 'Qiymətləndirmə',
      title: b('Əmlak və biznesin qiymətləndirilməsi Bakıda'),
      description:
        'Daşınmaz və daşınar əmlakın, qeyri-maddi aktivlərin və biznesin müstəqil qiymətləndirilməsi. Bank, məhkəmə və hesabat üçün.',
    },
    en: {
      name: 'Valuation',
      title: b('Property and Business Valuation in Baku'),
      description:
        'Independent valuation of real estate, movable assets, intangible assets and businesses for banks, courts and financial reporting.',
    },
    ru: {
      name: 'Оценка',
      title: b('Оценка имущества и бизнеса в Баку'),
      description:
        'Независимая оценка недвижимости, движимого имущества, нематериальных активов и бизнеса — для банков, суда и отчётности.',
    },
  },
  huquq: {
    az: {
      name: 'Hüquqi xidmətlər',
      title: b('Hüquqi xidmətlər və korporativ hüquq Bakıda'),
      description:
        'Korporativ hüquq, müqavilələrin hazırlanması və ekspertizası, mübahisələrin həlli və dövlət orqanlarında təmsilçilik.',
    },
    en: {
      name: 'Legal services',
      title: b('Legal Services and Corporate Law in Baku'),
      description:
        'Corporate law, drafting and review of contracts, dispute resolution and representation before state bodies in Azerbaijan.',
    },
    ru: {
      name: 'Юридические услуги',
      title: b('Юридические услуги и корпоративное право в Баку'),
      description:
        'Корпоративное право, подготовка и экспертиза договоров, разрешение споров и представительство в госорганах Азербайджана.',
    },
  },
  qeydiyyat: {
    az: {
      name: 'Kommersiya hüquqi şəxslərin qeydiyyatı',
      title: b('Şirkət qeydiyyatı Bakıda — MMC açılması'),
      description:
        'MMC və digər kommersiya hüquqi şəxslərin dövlət qeydiyyatı, nizamnamə dəyişiklikləri, filial və nümayəndəliklərin açılması.',
    },
    en: {
      name: 'Company registration',
      title: b('Company Registration in Azerbaijan — LLC Setup'),
      description:
        'State registration of LLCs and other companies in Azerbaijan, charter amendments, and opening branches and representative offices.',
    },
    ru: {
      name: 'Регистрация юридических лиц',
      title: b('Регистрация компании в Азербайджане — открытие ООО'),
      description:
        'Государственная регистрация ООО и других коммерческих юрлиц, изменения в уставе, открытие филиалов и представительств.',
    },
  },
  kadr: {
    az: {
      name: 'Kadr kargüzarlığı və HR audit',
      title: b('Kadr kargüzarlığı və HR audit Bakıda'),
      description:
        'Kadr sənədlərinin aparılması və bərpası, əmək müqavilələri, e-gov kadr əməliyyatları və Əmək Məcəlləsinə uyğunluq üzrə HR audit.',
    },
    en: {
      name: 'HR administration and HR audit',
      title: b('HR Administration and HR Audit in Baku'),
      description:
        'Personnel records and their recovery, employment contracts, e-government HR filings and HR audits for Labour Code compliance.',
    },
    ru: {
      name: 'Кадровое делопроизводство и HR-аудит',
      title: b('Кадровое делопроизводство и HR-аудит в Баку'),
      description:
        'Ведение и восстановление кадровых документов, трудовые договоры, кадровые операции через e-gov и HR-аудит на соответствие Трудовому кодексу.',
    },
  },
  miqrasiya: {
    az: {
      name: 'Miqrasiya xidmətləri',
      title: b('Miqrasiya xidmətləri — iş icazəsi Azərbaycanda'),
      description:
        'Əcnəbilər üçün iş icazəsi, müvəqqəti və daimi yaşamaq icazəsi, qeydiyyat və Dövlət Miqrasiya Xidməti ilə işlərin aparılması.',
    },
    en: {
      name: 'Migration services',
      title: b('Work Permits and Residence Permits in Azerbaijan'),
      description:
        'Work permits, temporary and permanent residence permits and registration for foreign nationals, handled with the State Migration Service.',
    },
    ru: {
      name: 'Миграционные услуги',
      title: b('Разрешение на работу и ВНЖ в Азербайджане'),
      description:
        'Разрешения на работу, временный и постоянный вид на жительство и регистрация иностранцев — сопровождение в Государственной миграционной службе.',
    },
  },
}

const SERVICE_KEYWORDS: Record<string, readonly string[]> = {
  audit: ['audit xidməti Bakı', 'maliyyə hesabatlarının auditi', 'MHBS audit', 'audit qiyməti', 'audit services Baku', 'аудит Баку', 'обязательный аудит Азербайджан'],
  vergi: ['vergi məsləhəti', 'vergi bəyannaməsi hazırlanması', 'vergi yoxlaması', 'tax advisor Baku', 'налоговый консультант Баку'],
  muhasibat: ['mühasibat xidməti', 'mühasibatlıq autsorsinq', 'mühasib Bakı', 'accounting outsourcing Baku', 'бухгалтерский аутсорсинг Баку', 'бухгалтер Баку'],
  konsaltinq: ['konsaltinq şirkəti Bakı', 'maliyyə məsləhəti', 'business consulting Baku', 'консалтинговая компания Баку'],
  qiymetlendirme: ['əmlakın qiymətləndirilməsi', 'biznesin qiymətləndirilməsi', 'valuation Baku', 'оценка имущества Баку'],
  huquq: ['hüquqi xidmətlər Bakı', 'korporativ hüquqşünas', 'legal services Baku', 'юридические услуги Баку'],
  qeydiyyat: ['şirkət qeydiyyatı', 'MMC açmaq', 'company registration Azerbaijan', 'регистрация ООО Азербайджан'],
  kadr: ['kadr kargüzarlığı', 'kadr işləri autsorsinq', 'HR audit', 'кадровое делопроизводство Баку'],
  miqrasiya: ['iş icazəsi Azərbaycan', 'yaşamaq icazəsi', 'work permit Azerbaijan', 'разрешение на работу Азербайджан', 'ВНЖ Азербайджан'],
}

/* ------------------------------------------------------------------ */
/* Route table                                                         */
/* ------------------------------------------------------------------ */

function trailFor(path: string, locale: SiteLocale): { name: string; path: string }[] {
  const page = STATIC_PAGES[path]
  if (!page || path === '/') return []
  const parent = page.parent ? trailFor(page.parent, locale) : []
  return [...parent, { name: page.copy[locale].crumb, path }]
}

function staticSeo(path: string, locale: SiteLocale): PageSeo {
  const page = STATIC_PAGES[path]
  const copy = page.copy[locale]
  return {
    locale,
    path,
    title: copy.title,
    description: copy.description,
    pageType: page.pageType,
    breadcrumb: trailFor(path, locale),
    keywords: keywordsFor(path),
  }
}

function serviceSeo(service: (typeof services)[number], locale: SiteLocale): PageSeo {
  const path = `/xidmetler/${service.slug}`
  const image = `${SITE_URL}${serviceImageUrl(service.slug)}`
  const copy = SERVICE_COPY[service.slug]?.[locale] ?? {
    name: service.title,
    title: b(service.title),
    description: service.summary,
  }
  return {
    locale,
    path,
    title: copy.title,
    description: copy.description,
    image,
    keywords: keywordsFor('/xidmetler', SERVICE_KEYWORDS[service.slug] ?? []),
    breadcrumb: [...trailFor('/xidmetler', locale), { name: copy.name, path }],
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        '@id': `${pageUrl(path, locale)}#service`,
        name: copy.name,
        description: copy.description,
        serviceType: copy.name,
        url: pageUrl(path, locale),
        image,
        inLanguage: locale,
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: AREA_SERVED,
      },
    ],
  }
}

/** Every canonical page in one locale, in sitemap order. */
export function allRoutes(locale: SiteLocale = DEFAULT_LOCALE): PageSeo[] {
  const statics = Object.keys(STATIC_PAGES).map((path) => staticSeo(path, locale))
  const serviceRoutes = services.map((s) => serviceSeo(s, locale))
  // Slot the service detail pages directly after /xidmetler.
  const idx = statics.findIndex((r) => r.path === '/xidmetler')
  return [...statics.slice(0, idx + 1), ...serviceRoutes, ...statics.slice(idx + 1)]
}

const NOT_FOUND: ByLocale<{ title: string; description: string }> = {
  az: { title: b('Səhifə tapılmadı'), description: 'Axtardığınız səhifə mövcud deyil və ya köçürülüb.' },
  en: { title: b('Page not found'), description: 'The page you are looking for does not exist or has moved.' },
  ru: { title: b('Страница не найдена'), description: 'Запрашиваемая страница не существует или была перемещена.' },
}

/** SEO for a language-neutral path (as the router sees it) in a locale. */
export function getSeoForPath(pathname: string, locale: SiteLocale = DEFAULT_LOCALE): PageSeo {
  const path = pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname

  const serviceMatch = /^\/xidmetler\/([^/]+)$/.exec(path)
  if (serviceMatch) {
    const slug = serviceMatch[1] === 'hr-audit' ? 'kadr' : serviceMatch[1]
    const service = services.find((s) => s.slug === slug)
    if (service) return serviceSeo(service, locale)
  }

  if (STATIC_PAGES[path]) return staticSeo(path, locale)

  return { locale, path, ...NOT_FOUND[locale], noindex: true }
}

/* ------------------------------------------------------------------ */
/* Structured data                                                     */
/* ------------------------------------------------------------------ */

const AREA_SERVED = [
  { '@type': 'Country', name: 'Azerbaijan', alternateName: 'Azərbaycan' },
  { '@type': 'City', name: 'Baku', alternateName: 'Bakı' },
]

const ORG_DESCRIPTION: ByLocale<string> = {
  az: 'Bakıda audit, vergi uçotu, mühasibatlıq, konsaltinq, hüquqi xidmətlər, kadr kargüzarlığı və miqrasiya xidmətləri göstərən lisenziyalı auditor-konsaltinq şirkəti.',
  en: 'Licensed audit and consulting firm in Baku providing audit, tax, accounting, consulting, legal, HR and migration services across Azerbaijan.',
  ru: 'Лицензированная аудиторско-консалтинговая компания в Баку: аудит, налоги, бухгалтерия, консалтинг, юридические, кадровые и миграционные услуги.',
}

/** Site-wide Organization + local business node, referenced by @id elsewhere. */
export function organizationJsonLd(locale: SiteLocale = DEFAULT_LOCALE): Record<string, unknown> {
  const mapQuery = encodeURIComponent(`${siteConfig.address.street}, ${siteConfig.address.city}, Azerbaijan`)
  return {
    '@context': 'https://schema.org',
    '@type': ['AccountingService', 'ProfessionalService'],
    '@id': `${SITE_URL}/#organization`,
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    alternateName: [siteConfig.shortName, 'Abacus Audit And Consulting', 'Abacus Audit MMC'],
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    image: OG_IMAGE,
    description: ORG_DESCRIPTION[locale],
    slogan: siteConfig.tagline,
    foundingDate: siteConfig.license.since,
    email: siteConfig.email,
    telephone: siteConfig.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.district,
      addressCountry: siteConfig.address.country,
    },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
    ],
    priceRange: '$$',
    currenciesAccepted: 'AZN',
    areaServed: AREA_SERVED,
    knowsLanguage: ['az', 'en', 'ru'],
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'license',
      identifier: siteConfig.license.number,
      recognizedBy: { '@type': 'Organization', name: siteConfig.license.authority },
    },
    sameAs: [siteConfig.social.facebook, siteConfig.social.instagram, siteConfig.social.linkedin],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: siteConfig.phone,
        email: siteConfig.email,
        contactType: 'customer service',
        areaServed: 'AZ',
        availableLanguage: ['Azerbaijani', 'English', 'Russian'],
      },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: STATIC_PAGES['/xidmetler'].copy[locale].crumb,
      itemListElement: services.map((s) => {
        const copy = SERVICE_COPY[s.slug]?.[locale]
        return {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: copy?.name ?? s.title,
            url: pageUrl(`/xidmetler/${s.slug}`, locale),
          },
        }
      }),
    },
  }
}

export function websiteJsonLd(locale: SiteLocale = DEFAULT_LOCALE): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: siteConfig.shortName,
    alternateName: siteConfig.name,
    inLanguage: locale,
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
}

/** The page itself, tied to the site and the business. */
function webPageJsonLd(seo: PageSeo): Record<string, unknown> {
  const url = pageUrl(seo.path, seo.locale)
  return {
    '@context': 'https://schema.org',
    '@type': seo.pageType ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: seo.title,
    description: seo.description,
    inLanguage: seo.locale,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
    ...(seo.image ? { primaryImageOfPage: seo.image } : {}),
  }
}

export type FaqEntry = { question: string; answer: string }

/**
 * Google requires FAQ markup to match the FAQ a visitor actually sees, so the
 * caller passes in whatever the page is rendering — the live CMS rows at
 * runtime, or the same rows fetched at build time. The static list is only the
 * fallback.
 */
export function faqJsonLd(items: readonly FaqEntry[] = faqItems): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

export function breadcrumbJsonLd(
  trail: { name: string; path: string }[],
  locale: SiteLocale = DEFAULT_LOCALE,
): Record<string, unknown> {
  const crumbs = [{ name: HOME_CRUMB[locale], path: '/' }, ...trail]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: pageUrl(c.path, locale),
    })),
  }
}

/** Pages that carry the full business node (the ones a searcher for the company lands on). */
const ORG_PAGES = new Set(['/', '/haqqimizda', '/elaqe'])

/** Every JSON-LD block that belongs on a given page. */
export function jsonLdForPage(
  seo: PageSeo,
  options: { faq?: readonly FaqEntry[] } = {},
): Record<string, unknown>[] {
  if (seo.noindex) return []
  const blocks: Record<string, unknown>[] = [webPageJsonLd(seo)]

  if (ORG_PAGES.has(seo.path)) blocks.push(organizationJsonLd(seo.locale))
  if (seo.path === '/') {
    blocks.push(websiteJsonLd(seo.locale))
    if (options.faq?.length !== 0) blocks.push(faqJsonLd(options.faq))
  }
  if (seo.breadcrumb?.length) blocks.push(breadcrumbJsonLd(seo.breadcrumb, seo.locale))
  if (seo.jsonLd?.length) blocks.push(...seo.jsonLd)
  return blocks
}

/* ------------------------------------------------------------------ */
/* Head tags                                                           */
/* ------------------------------------------------------------------ */

export type HeadTag = { tag: 'meta' | 'link'; attrs: Record<string, string> }

/**
 * Every <meta>/<link> a page needs, in one list. scripts/postbuild.mjs writes
 * them into the prerendered HTML and the <Seo> component swaps them during
 * client-side navigation, so both always emit the same set.
 */
export function headTags(seo: PageSeo): HeadTag[] {
  const canonical = pageUrl(seo.path, seo.locale)
  const image = seo.image ?? OG_IMAGE
  const meta = (attrs: Record<string, string>): HeadTag => ({ tag: 'meta', attrs })
  const link = (attrs: Record<string, string>): HeadTag => ({ tag: 'link', attrs })

  const tags: HeadTag[] = [meta({ name: 'description', content: seo.description })]

  if (seo.noindex) {
    tags.push(meta({ name: 'robots', content: 'noindex, nofollow' }))
    return tags
  }

  tags.push(
    meta({ name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1' }),
    ...(seo.keywords?.length ? [meta({ name: 'keywords', content: seo.keywords.join(', ') })] : []),
    link({ rel: 'canonical', href: canonical }),
    ...alternatesFor(seo).map((a) => link({ rel: 'alternate', hreflang: a.hreflang, href: a.href })),

    // Local signals (read by Bing and Yandex; harmless elsewhere).
    meta({ name: 'geo.region', content: 'AZ-BA' }),
    meta({ name: 'geo.placename', content: seo.locale === 'ru' ? 'Баку' : seo.locale === 'en' ? 'Baku' : 'Bakı' }),

    meta({ property: 'og:type', content: seo.jsonLd?.some((b) => b['@type'] === 'Article') ? 'article' : 'website' }),
    meta({ property: 'og:site_name', content: siteConfig.shortName }),
    meta({ property: 'og:title', content: seo.title }),
    meta({ property: 'og:description', content: seo.description }),
    meta({ property: 'og:url', content: canonical }),
    meta({ property: 'og:image', content: image }),
    meta({ property: 'og:locale', content: OG_LOCALE[seo.locale] }),
    ...(seo.locales ?? SITE_LOCALES)
      .filter((l) => l !== seo.locale)
      .map((l) => meta({ property: 'og:locale:alternate', content: OG_LOCALE[l] })),

    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    meta({ name: 'twitter:title', content: seo.title }),
    meta({ name: 'twitter:description', content: seo.description }),
    meta({ name: 'twitter:image', content: image }),
  )
  return tags
}

/* ------------------------------------------------------------------ */
/* Blog posts                                                          */
/* ------------------------------------------------------------------ */

export type BlogSeoInput = {
  slug: string
  title: string
  excerpt: string
  category?: string
  cover_image_url?: string
  published_at: string
  post_type: 'xeberler' | 'qanunvericilik'
  /** Languages the post has its own title in; others are not published as separate pages. */
  translations?: readonly SiteLocale[]
}

/** SEO for one published post at /bloq/:slug in a locale. */
export function blogPostSeo(post: BlogSeoInput, locale: SiteLocale = DEFAULT_LOCALE): PageSeo {
  const path = `/bloq/${post.slug}`
  const section = post.post_type === 'qanunvericilik' ? '/bloq/qanunvericilik' : '/bloq/xeberler'
  const image = post.cover_image_url || undefined
  const description = (post.excerpt || post.title).replace(/\s+/g, ' ').trim().slice(0, 300)
  const locales = post.translations?.length ? post.translations : SITE_LOCALES

  return {
    locale,
    path,
    title: b(post.title),
    description,
    image,
    locales,
    // An untranslated post still opens under /en or /ru (in Azerbaijani);
    // keep that copy out of the index so it can't compete with the original.
    noindex: !locales.includes(locale),
    lastmod: post.published_at,
    keywords: [post.title, post.category ? `${post.category} Azərbaycan` : '', ...CORE_KEYWORDS].filter(Boolean),
    breadcrumb: [...trailFor(section, locale), { name: post.title, path }],
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title.slice(0, 110),
        description,
        datePublished: post.published_at,
        dateModified: post.published_at,
        inLanguage: locale,
        ...(image ? { image } : {}),
        mainEntityOfPage: pageUrl(path, locale),
        articleSection: post.category || undefined,
        author: { '@type': 'Organization', name: siteConfig.shortName, url: SITE_URL },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
    ],
  }
}
