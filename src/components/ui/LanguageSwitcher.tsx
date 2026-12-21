import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { LOCALES } from '../../lib/i18nContent'

/** Segmented locale toggle; the sage thumb slides between languages. */
export function LanguageSwitcher({
  className = '',
  layoutId = 'lang-thumb',
}: {
  className?: string
  /** Must be unique per mounted instance so the thumbs don't share a layout. */
  layoutId?: string
}) {
  const { i18n } = useTranslation()

  return (
    <div
      className={`flex items-center gap-0.5 rounded-full border border-bone/10 bg-night/40 p-1 ${className}`}
    >
      {LOCALES.map(({ code, label }) => {
        const active = i18n.language.startsWith(code)
        return (
          <button
            key={code}
            type="button"
            onClick={() => void i18n.changeLanguage(code)}
            aria-pressed={active}
            className={`relative rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 ${
              active ? 'text-night' : 'text-mist hover:text-bone'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-sage"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
