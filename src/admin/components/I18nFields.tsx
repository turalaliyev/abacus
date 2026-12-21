import { useState } from 'react'
import { Input, Tooltip } from 'antd'
import { useTranslation } from 'react-i18next'
import type { I18nText, Locale } from '../lib/i18nContent'
import { LOCALES } from '../lib/i18nContent'
import { RichTextEditor } from './RichTextEditor'

const { TextArea } = Input

const NATIVE_NAMES: Record<Locale, string> = { az: 'Azərbaycanca', en: 'English', ru: 'Русский' }

function hasText(v?: string) {
  return Boolean(v && v.replace(/<[^>]+>/g, '').trim())
}

/**
 * Tabs for the content language of one field. Each tab shows whether that
 * translation is filled in, so a missing EN/RU text is visible without
 * clicking through.
 */
function LangTabs({
  lang,
  onLangChange,
  value,
}: {
  lang: Locale
  onLangChange: (l: Locale) => void
  value: I18nText
}) {
  const { t } = useTranslation()
  return (
    <div role="tablist" className="mb-2 inline-flex items-center gap-1 rounded-[10px] bg-[#f1f4ee] p-1">
      {LOCALES.map((l) => {
        const active = l.code === lang
        const filled = hasText(value[l.code])
        return (
          <Tooltip key={l.code} title={`${NATIVE_NAMES[l.code]} · ${filled ? t('i18nField.filled') : t('i18nField.empty')}`}>
            <button
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onLangChange(l.code)}
              className={`flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-semibold leading-none transition-colors ${
                active ? 'bg-white text-[#151c16] shadow-[0_1px_2px_rgba(21,28,22,0.1)]' : 'text-[#6b7568] hover:text-[#151c16]'
              }`}
            >
              <span
                aria-hidden
                className={`h-1.5 w-1.5 rounded-full ${filled ? 'bg-[#4c7046]' : 'border border-[#c9d1c4] bg-transparent'}`}
              />
              {l.label}
            </button>
          </Tooltip>
        )
      })}
    </div>
  )
}

export function I18nInput({
  value,
  onChange,
}: {
  value?: I18nText
  onChange?: (v: I18nText) => void
}) {
  const [lang, setLang] = useState<Locale>('az')
  const v = value ?? { az: '', en: '', ru: '' }

  return (
    <div>
      <LangTabs lang={lang} onLangChange={setLang} value={v} />
      <Input
        value={v[lang] ?? ''}
        onChange={(e) => onChange?.({ ...v, [lang]: e.target.value })}
      />
    </div>
  )
}

export function I18nTextArea({
  value,
  onChange,
  rows = 4,
}: {
  value?: I18nText
  onChange?: (v: I18nText) => void
  rows?: number
}) {
  const [lang, setLang] = useState<Locale>('az')
  const v = value ?? { az: '', en: '', ru: '' }

  return (
    <div>
      <LangTabs lang={lang} onLangChange={setLang} value={v} />
      <TextArea
        rows={rows}
        value={v[lang] ?? ''}
        onChange={(e) => onChange?.({ ...v, [lang]: e.target.value })}
      />
    </div>
  )
}

/** Paragraphs stored as plain text per language (blank line between paragraphs). */
export function I18nParagraphsInput({
  value,
  onChange,
  rows = 6,
}: {
  value?: I18nText
  onChange?: (v: I18nText) => void
  rows?: number
}) {
  return <I18nTextArea value={value} onChange={onChange} rows={rows} />
}

/** Rich HTML content per language (bold, lists, links, etc.). */
export function I18nRichText({
  value,
  onChange,
}: {
  value?: I18nText
  onChange?: (v: I18nText) => void
}) {
  const [lang, setLang] = useState<Locale>('az')
  const v = value ?? { az: '', en: '', ru: '' }

  return (
    <div>
      <LangTabs lang={lang} onLangChange={setLang} value={v} />
      <RichTextEditor
        key={lang}
        value={v[lang] ?? ''}
        onChange={(html) => onChange?.({ ...v, [lang]: html })}
      />
    </div>
  )
}
