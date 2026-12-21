import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { ArrowLeft } from "lucide-react"
import { Button } from "../components/ui/Button"
import { EASE } from "../lib/motion"

export function NotFound() {
  const { t } = useTranslation()

  return (
    <section className="grain relative isolate grid min-h-[90vh] place-items-center overflow-hidden bg-night px-5 pb-24 pt-40">
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 -z-10 h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(63,94,58,0.55),transparent_62%)] blur-xl"
      />
      <div className="relative z-[2] text-center">
        <motion.div
          initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, ease: EASE }}
          className="bg-gradient-to-b from-bone to-bone/20 bg-clip-text text-[clamp(120px,24vw,280px)] font-medium leading-[0.85] tracking-[-0.07em] text-transparent"
        >
          404
        </motion.div>
        <h1 className="mt-8 text-[clamp(24px,3vw,36px)] tracking-[-0.03em]">{t("pages.notFound.title")}</h1>
        <p className="mx-auto mt-3 max-w-md text-mist">{t("pages.notFound.subtitle")}</p>
        <div className="mt-10 flex justify-center">
          <Button to="/" variant="glass">
            <ArrowLeft className="h-4 w-4" /> {t("common.backHome")}
          </Button>
        </div>
      </div>
    </section>
  )
}
