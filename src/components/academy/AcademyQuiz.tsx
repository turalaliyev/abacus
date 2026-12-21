import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
} from 'lucide-react'
import { Button } from '../ui/Button'
import { useLocalizedSiteSettings } from '../../hooks/useLocalizedData'
import type { AcademyQuizQuestion } from '../../types/database'
import { gradeFromPercent, pickQuizQuestions, scoreQuiz, type QuizGrade } from '../../lib/academyQuiz'

type AcademyQuizProps = {
  questions: AcademyQuizQuestion[]
}

type Phase = 'intro' | 'quiz' | 'results'

export function AcademyQuiz({ questions }: AcademyQuizProps) {
  const { t } = useTranslation()
  const { data: settings } = useLocalizedSiteSettings()
  const [phase, setPhase] = useState<Phase>('intro')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [sessionQuestions, setSessionQuestions] = useState<AcademyQuizQuestion[]>([])

  const current = sessionQuestions[index]
  const progress = sessionQuestions.length ? ((index + 1) / sessionQuestions.length) * 100 : 0

  const startQuiz = () => {
    setSessionQuestions(pickQuizQuestions(questions))
    setAnswers({})
    setIndex(0)
    setPhase('quiz')
  }

  const selectAnswer = (optionIndex: number) => {
    if (!current) return
    setAnswers((prev) => ({ ...prev, [current.id]: optionIndex }))
  }

  const goNext = () => {
    if (!current || answers[current.id] === undefined) return
    if (index < sessionQuestions.length - 1) setIndex((i) => i + 1)
    else setPhase('results')
  }

  const goPrev = () => {
    if (index > 0) setIndex((i) => i - 1)
  }

  const retake = () => {
    setPhase('intro')
    setSessionQuestions([])
    setAnswers({})
    setIndex(0)
  }

  const result =
    phase === 'results' ? scoreQuiz(sessionQuestions, answers) : null
  const grade: QuizGrade | null = result ? gradeFromPercent(result.percent) : null

  if (!questions.length) {
    return (
      <p className="text-center text-mist">{t('academy.quiz.unavailable')}</p>
    )
  }

  return (
    <div className="card p-6 sm:p-10">
      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="text-center"
          >
            <span className="chip">{t('ui.explore')}</span>
            <h3 className="mt-6 text-[clamp(28px,3.4vw,40px)] font-medium tracking-[-0.04em] text-bone">{t('academy.quiz.title')}</h3>
            <p className="mx-auto mt-4 max-w-xl text-[16px] leading-[1.6] text-mist">{t('academy.quiz.description')}</p>
            <p className="label mt-4">
              {t('academy.quiz.questionCount', { count: Math.min(20, questions.length) })}
            </p>
            <Button className="mt-8" onClick={startQuiz}>
              {t('academy.quiz.start')} <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        )}

        {phase === 'quiz' && current && (
          <motion.div
            key={`q-${current.id}`}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
          >
            <div className="mb-6">
              <div className="mb-3 flex items-center justify-between text-[13px] text-mist">
                <span>
                  {t('academy.quiz.question')} {index + 1} {t('academy.quiz.of')}{' '}
                  {sessionQuestions.length}
                </span>
                <span className="rounded-full border border-sage/25 bg-sage/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-sage">
                  {t(`academy.quiz.topics.${current.topic}`)}
                </span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-bone/10">
                <div
                  className="h-full rounded-full bg-sage shadow-[var(--shadow-glow)] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <h4 className="mt-8 text-[clamp(20px,2.2vw,26px)] font-medium leading-snug tracking-[-0.025em] text-bone">{current.question}</h4>

            <ul className="mt-6 space-y-3">
              {current.options.map((option: string, optionIndex: number) => {
                const selected = answers[current.id] === optionIndex
                return (
                  <li key={optionIndex}>
                    <button
                      type="button"
                      onClick={() => selectAnswer(optionIndex)}
                      className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] transition-all duration-300 ${
                        selected
                          ? 'border-sage/50 bg-fern/40 text-bone'
                          : 'border-bone/10 bg-night/40 text-bone/80 hover:border-bone/25 hover:text-bone'
                      }`}
                    >
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${selected ? 'bg-sage text-night' : 'border border-bone/15 text-mist'}`}>
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      {option}
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="ghost"
                onClick={goPrev}
                disabled={index === 0}
              >
                <ArrowLeft className="h-4 w-4" /> {t('academy.quiz.previous')}
              </Button>
              <Button onClick={goNext} disabled={answers[current.id] === undefined}>
                {index < sessionQuestions.length - 1 ? (
                  <>
                    {t('academy.quiz.next')} <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    {t('academy.quiz.submit')} <CheckCircle2 className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}

        {phase === 'results' && result && grade && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-sage/30 bg-fern/40 text-sage shadow-[var(--shadow-glow)]">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h3 className="mt-6 text-[28px] font-medium tracking-[-0.035em] text-bone">{t('academy.quiz.results.title')}</h3>
            <p className="tabular mt-3 text-[64px] font-medium leading-none tracking-[-0.05em] text-sage">
              {result.correct}/{result.total}
            </p>
            <p className="mt-3 text-[16px] text-mist">
              {t('academy.quiz.results.score')}: {result.percent}%
            </p>
            <p className="mt-4 text-[20px] font-medium text-bone">
              {t(`academy.quiz.results.grade.${grade}`)}
            </p>

            <div className="mx-auto mt-10 max-w-lg rounded-[22px] border border-bone/10 bg-night/50 p-6 text-left">
              <h4 className="text-[17px] font-medium text-bone">{t('academy.quiz.results.contactTitle')}</h4>
              <p className="mt-2 text-[14px] leading-relaxed text-mist">{t('academy.quiz.results.contactText')}</p>
              <ul className="mt-5 space-y-2.5 text-[14px] text-bone/85">
                {settings?.phone && (
                  <li className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-sage" />
                    <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="hover:text-sage">
                      {settings.phone}
                    </a>
                  </li>
                )}
                {settings?.email && (
                  <li className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-sage" />
                    <a href={`mailto:${settings.email}`} className="hover:text-sage">
                      {settings.email}
                    </a>
                  </li>
                )}
                {settings?.address && (
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                    <span>{settings.address}</span>
                  </li>
                )}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to="/elaqe">{t('common.contactUs')}</Button>
                <Button variant="ghost" onClick={retake}>
                  <RotateCcw className="h-4 w-4" /> {t('academy.quiz.results.retake')}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
