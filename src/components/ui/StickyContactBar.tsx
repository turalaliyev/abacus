import { MessageCircle, Phone } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useLocalizedSiteSettings } from "../../hooks/useLocalizedData"
import { siteConfig } from "../../data/content"

/**
 * Mobile-only call/WhatsApp dock. Most traffic to a local professional-services
 * site is mobile and the intent is "talk to someone", so both actions stay one
 * tap away. Floats as a glass pill rather than a full-width bar.
 */
export function StickyContactBar() {
  const { t } = useTranslation()
  const { data: settings } = useLocalizedSiteSettings()

  const phone = settings?.phone ?? siteConfig.phone
  const whatsapp = settings?.whatsapp_url ?? siteConfig.social.whatsapp

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
      <div className="glass grid grid-cols-2 gap-1 rounded-full p-1.5">
        <a
          href={`tel:${phone.replace(/\s/g, "")}`}
          className="flex items-center justify-center gap-2 rounded-full py-3 text-sm font-medium text-bone transition-colors active:bg-bone/10"
        >
          <Phone className="h-4 w-4 text-sage" />
          {t("common.callNow")}
        </a>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-full border border-sage/30 bg-fern py-3 text-sm font-medium text-bone"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </div>
  )
}
