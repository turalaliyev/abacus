import { GlobalOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { LOCALES } from '../lib/i18nContent'

/** Interface language of the admin panel (not the content being edited). */
export function LanguageSwitcher() {
  const { i18n } = useTranslation()

  return (
    <div
      role="radiogroup"
      aria-label="Language"
      className="flex h-8 items-center gap-0.5 rounded-full border border-[#e6ebe2] bg-white pl-2.5 pr-0.5 leading-none"
    >
      <GlobalOutlined className="mr-1 text-[13px] text-[#98a394]" aria-hidden />
      {LOCALES.map(({ code, label }) => {
        const active = i18n.language.startsWith(code)
        return (
          <button
            key={code}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => void i18n.changeLanguage(code)}
            className={`h-6 rounded-full px-2.5 text-[11px] font-semibold leading-none tracking-wide transition-colors ${
              active ? 'bg-[#3f5e3a] text-white' : 'text-[#6b7568] hover:bg-[#f4f6f1] hover:text-[#151c16]'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
