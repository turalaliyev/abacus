import { useState } from "react"
import { useTranslation } from "react-i18next"
import { motion, AnimatePresence } from "motion/react"
import { CheckCircle2, ArrowRight, ArrowLeft, Send, Home } from "lucide-react"
import { PageHeader } from "../components/ui/PageHeader"
import { Button } from "../components/ui/Button"
import { getSupabase, isSupabaseConfigured } from "../lib/supabase"

const INPUT_CLS = "field"

type Step1 = { fullName: string; companyName: string; phone: string; email: string }
type Step2 = { services: string[]; goal: string; timeline: string }
type Step3 = { budget: string; notes: string }

const SERVICE_KEYS = [
  "audit", "vergi", "muhasibat", "konsaltinq",
  "qiymetlendirme", "huquq", "qeydiyyat", "kadr", "miqrasiya",
]

const TIMELINE_KEYS = ["asap", "month1", "months3", "flexible"]
const BUDGET_KEYS = ["lt1000", "1000to5000", "5000to10000", "gt10000", "unsure"]

const TOTAL_STEPS = 3

function StepDots({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className={`rounded-full transition-all duration-300 ${
            i < current
              ? "h-1.5 w-1.5 bg-sage"
              : i === current
              ? "h-1.5 w-8 bg-sage shadow-[var(--shadow-glow)]"
              : "h-1.5 w-1.5 bg-bone/15"
          }`}
        />
      ))}
    </div>
  )
}

function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-2">
      <label className="block text-[14px] font-medium text-bone">{children}</label>
      {hint && <p className="mt-1 text-[12px] text-mist">{hint}</p>}
    </div>
  )
}

function ServiceChip({
  label,
  selected,
  onClick,
}: {
  label: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2.5 text-[14px] font-medium transition-all duration-300 ${
        selected
          ? "border-sage/50 bg-fern/50 text-bone"
          : "border-bone/10 bg-night/40 text-mist hover:border-bone/25 hover:text-bone"
      }`}
    >
      {selected && <span className="mr-1.5 text-sage">✓</span>}
      {label}
    </button>
  )
}

export function Inquiry() {
  const { t } = useTranslation()
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [s1, setS1] = useState<Step1>({ fullName: "", companyName: "", phone: "", email: "" })
  const [s2, setS2] = useState<Step2>({ services: [], goal: "", timeline: "" })
  const [s3, setS3] = useState<Step3>({ budget: "", notes: "" })

  const toggleService = (key: string) => {
    setS2((prev) => ({
      ...prev,
      services: prev.services.includes(key)
        ? prev.services.filter((s) => s !== key)
        : [...prev.services, key],
    }))
  }

  const canProceedStep0 = s1.fullName.trim() && s1.phone.trim() && s1.email.trim()
  const canProceedStep1 = s2.services.length > 0 && s2.goal.trim() && s2.timeline
  const canSubmit = s3.budget

  const handleSubmit = async () => {
    if (!canSubmit) return
    setLoading(true)
    setError("")
    try {
      if (isSupabaseConfigured) {
        const { error: dbError } = await getSupabase()
          .from("inquiry_submissions")
          .insert({
            full_name: s1.fullName.trim(),
            company_name: s1.companyName.trim(),
            phone: s1.phone.trim(),
            email: s1.email.trim(),
            services: s2.services,
            goal: s2.goal.trim(),
            timeline: s2.timeline,
            budget: s3.budget,
            notes: s3.notes.trim(),
          })
        if (dbError) throw dbError
      }
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xəta baş verdi")
    } finally {
      setLoading(false)
    }
  }

  const stepTitles = [
    t("inquiry.step1Title"),
    t("inquiry.step2Title"),
    t("inquiry.step3Title"),
  ]

  return (
    <>
      <PageHeader
        title={t("inquiry.pageTitle")}
        subtitle={t("inquiry.pageSubtitle")}
      />
      <section className="bg-night py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-10 text-center sm:p-14"
            >
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-sage/30 bg-fern/40 shadow-[var(--shadow-glow)]">
                <CheckCircle2 className="h-10 w-10 text-sage" />
              </div>
              <h2 className="mt-8 text-[clamp(26px,3vw,36px)] tracking-[-0.035em]">
                {t("inquiry.successTitle")}
              </h2>
              <p className="mx-auto mt-4 max-w-sm leading-relaxed text-mist">
                {t("inquiry.successText")}
              </p>
              <div className="mt-8 flex justify-center gap-4 flex-wrap">
                <Button to="/">
                  <Home className="h-4 w-4" /> {t("common.backHome")}
                </Button>
                <Button to="/elaqe" variant="glass">
                  {t("common.contactUs")} <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          ) : (
            <div className="card overflow-hidden">
              {/* Header */}
              <div className="border-b border-bone/8 bg-moss/60 px-6 py-6 sm:px-10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-sage">
                    {t("inquiry.step")} {step + 1} {t("inquiry.of")} {TOTAL_STEPS}
                  </span>
                  <span className="text-[15px] font-medium text-bone">{stepTitles[step]}</span>
                </div>
                <div className="mt-4 h-px rounded-full bg-bone/10">
                  <div
                    className="h-full rounded-full bg-sage shadow-[var(--shadow-glow)] transition-all duration-700"
                    style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
                  />
                </div>
              </div>

              {/* Body */}
              <div className="px-6 py-8 sm:px-10 sm:py-10">
                <StepDots current={step} />

                <AnimatePresence mode="wait">
                  {step === 0 && (
                    <motion.div
                      key="step0"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <FieldLabel>{t("inquiry.fullName")} *</FieldLabel>
                          <input
                            className={INPUT_CLS}
                            placeholder="Əli Hüseyinov"
                            value={s1.fullName}
                            onChange={(e) => setS1((p) => ({ ...p, fullName: e.target.value }))}
                          />
                        </div>
                        <div>
                          <FieldLabel>{t("inquiry.companyName")}</FieldLabel>
                          <input
                            className={INPUT_CLS}
                            placeholder="Şirkət MMC"
                            value={s1.companyName}
                            onChange={(e) => setS1((p) => ({ ...p, companyName: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div>
                        <FieldLabel>{t("inquiry.phone")} *</FieldLabel>
                        <input
                          className={INPUT_CLS}
                          type="tel"
                          placeholder="+994 50 000 00 00"
                          value={s1.phone}
                          onChange={(e) => setS1((p) => ({ ...p, phone: e.target.value }))}
                        />
                      </div>
                      <div>
                        <FieldLabel>{t("inquiry.email")} *</FieldLabel>
                        <input
                          className={INPUT_CLS}
                          type="email"
                          placeholder="ali@company.az"
                          value={s1.email}
                          onChange={(e) => setS1((p) => ({ ...p, email: e.target.value }))}
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div>
                        <FieldLabel hint={t("inquiry.servicesHint")}>
                          {t("inquiry.servicesLabel")} *
                        </FieldLabel>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {SERVICE_KEYS.map((key) => (
                            <ServiceChip
                              key={key}
                              label={t(`inquiry.services.${key}`)}
                              selected={s2.services.includes(key)}
                              onClick={() => toggleService(key)}
                            />
                          ))}
                        </div>
                      </div>
                      <div>
                        <FieldLabel>{t("inquiry.goalLabel")} *</FieldLabel>
                        <textarea
                          rows={4}
                          className={INPUT_CLS}
                          placeholder={t("inquiry.goalPlaceholder")}
                          value={s2.goal}
                          onChange={(e) => setS2((p) => ({ ...p, goal: e.target.value }))}
                        />
                      </div>
                      <div>
                        <FieldLabel>{t("inquiry.timelineLabel")} *</FieldLabel>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {TIMELINE_KEYS.map((key) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setS2((p) => ({ ...p, timeline: key }))}
                              className={`rounded-2xl border px-4 py-3.5 text-left text-[14px] font-medium transition-all duration-300 ${
                                s2.timeline === key
                                  ? "border-sage/50 bg-fern/50 text-bone"
                                  : "border-bone/10 bg-night/40 text-mist hover:border-bone/25 hover:text-bone"
                              }`}
                            >
                              {s2.timeline === key && <span className="mr-1.5">✓</span>}
                              {t(`inquiry.timelineOptions.${key}`)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div>
                        <FieldLabel>{t("inquiry.budgetLabel")} *</FieldLabel>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {BUDGET_KEYS.map((key) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setS3((p) => ({ ...p, budget: key }))}
                              className={`rounded-2xl border px-4 py-3.5 text-left text-[14px] font-medium transition-all duration-300 ${
                                s3.budget === key
                                  ? "border-sage/50 bg-fern/50 text-bone"
                                  : "border-bone/10 bg-night/40 text-mist hover:border-bone/25 hover:text-bone"
                              }`}
                            >
                              {s3.budget === key && <span className="mr-1.5">✓</span>}
                              {t(`inquiry.budgetOptions.${key}`)}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <FieldLabel>{t("inquiry.notesLabel")}</FieldLabel>
                        <textarea
                          rows={4}
                          className={INPUT_CLS}
                          placeholder={t("inquiry.notesPlaceholder")}
                          value={s3.notes}
                          onChange={(e) => setS3((p) => ({ ...p, notes: e.target.value }))}
                        />
                      </div>

                      {/* Summary strip */}
                      <div className="space-y-1 rounded-2xl border border-bone/8 bg-night/40 p-4 text-[13px] text-mist">
                        <p><span className="font-medium text-bone">{s1.fullName}</span>{s1.companyName ? ` · ${s1.companyName}` : ""}</p>
                        <p>{s1.phone} · {s1.email}</p>
                        <p>{s2.services.map((k) => t(`inquiry.services.${k}`)).join(", ")}</p>
                      </div>

                      {error && (
                        <p className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-[14px] text-red-300">
                          {error}
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Navigation */}
                <div className="mt-8 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className={`inline-flex items-center gap-2 rounded-full border border-bone/12 px-5 py-2.5 text-sm font-medium text-bone transition-all hover:border-bone/30 hover:bg-bone/5 ${step === 0 ? "invisible" : ""}`}
                  >
                    <ArrowLeft className="h-4 w-4" /> {t("inquiry.back")}
                  </button>

                  {step < TOTAL_STEPS - 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s + 1)}
                      disabled={step === 0 ? !canProceedStep0 : !canProceedStep1}
                      className="inline-flex items-center gap-2 rounded-full border border-sage/30 bg-fern px-6 py-2.5 text-sm font-medium text-bone shadow-[var(--shadow-pill)] transition-all duration-300 hover:bg-fern-light disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {t("inquiry.next")} <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={!canSubmit || loading}
                      className="inline-flex items-center gap-2 rounded-full border border-sage/30 bg-fern px-6 py-2.5 text-sm font-medium text-bone shadow-[var(--shadow-pill)] transition-all duration-300 hover:bg-fern-light disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {loading ? t("inquiry.submitting") : t("inquiry.submit")}
                      <Send className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
