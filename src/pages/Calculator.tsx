import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '../components/ui/PageHeader'
import { AnimatedSection } from '../components/ui/AnimatedSection'
import {
  calculateSalary,
  formatMoney,
  TAX_BENEFIT_OPTIONS,
  type CalcType,
  type JobType,
  type SalaryResult,
  type SectorType,
} from '../lib/salaryCalculator'

function OptionBox({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full cursor-pointer select-none items-center gap-3 rounded-2xl border px-4 py-4 text-left text-[15px] transition-all duration-300 ${
        active
          ? 'border-sage/50 bg-fern/40'
          : 'border-bone/10 bg-night/40 hover:border-bone/25'
      }`}
    >
      <span
        className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border ${
          active ? 'border-sage' : 'border-bone/25'
        }`}
      >
        {active && <span className="h-2 w-2 rounded-full bg-sage shadow-[var(--shadow-glow)]" />}
      </span>
      <span className="text-bone">{children}</span>
    </button>
  )
}

function ResultTable({ result }: { result: SalaryResult }) {
  const { t } = useTranslation()

  const employeeRows = [
    { key: 'gross', value: result.gross },
    { key: 'taxable', value: result.taxableDisplay },
    { key: 'incomeTax', value: result.incomeTax },
    { key: 'dsmf', value: result.dsmfEmp },
    { key: 'unemployment', value: result.unemployment },
    { key: 'medical', value: result.medical },
    { key: 'union', value: result.unionFee },
    { key: 'net', value: result.net, highlight: true },
  ]

  const employerRows = [
    { key: 'dsmf', value: result.dsmfEmployer },
    { key: 'unemployment', value: result.unemploymentEmployer },
    { key: 'medical', value: result.medicalEmployer },
    { key: 'superGross', value: result.superGross, highlight: true },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mt-8 overflow-hidden rounded-[22px] border border-bone/10 bg-night/40"
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th
              colSpan={2}
              className="border-b border-bone/10 bg-moss px-5 py-4 text-left text-[11px] font-medium uppercase tracking-[0.08em] text-sage"
            >
              {t('calculator.employee')}
            </th>
          </tr>
        </thead>
        <tbody>
          {employeeRows.map((row) => (
            <tr
              key={row.key}
              className={row.highlight ? 'bg-fern/25' : ''}
            >
              <td className="border-b border-bone/[0.06] px-5 py-3.5 text-[14px] text-mist">
                {t(`calculator.rows.${row.key}`)}
              </td>
              <td
                className={`tabular border-b border-bone/[0.06] px-5 py-3.5 text-right ${
                  row.highlight ? 'text-[18px] font-medium text-sage' : 'text-[14px] font-medium text-bone'
                }`}
              >
                {formatMoney(row.value)}
              </td>
            </tr>
          ))}
        </tbody>
        <thead>
          <tr>
            <th
              colSpan={2}
              className="border-b border-bone/10 bg-moss px-5 py-4 text-left text-[11px] font-medium uppercase tracking-[0.08em] text-sage"
            >
              {t('calculator.employer')}
            </th>
          </tr>
        </thead>
        <tbody>
          {employerRows.map((row) => (
            <tr
              key={row.key}
              className={row.highlight ? 'bg-fern/25' : ''}
            >
              <td className="border-b border-bone/[0.06] px-5 py-3.5 text-[14px] text-mist">
                {t(`calculator.rows.${row.key}`)}
              </td>
              <td
                className={`tabular border-b border-bone/[0.06] px-5 py-3.5 text-right ${
                  row.highlight ? 'text-[18px] font-medium text-sage' : 'text-[14px] font-medium text-bone'
                }`}
              >
                {formatMoney(row.value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  )
}

export function Calculator() {
  const { t } = useTranslation()
  const [calcType, setCalcType] = useState<CalcType>('gross')
  const [sectorType, setSectorType] = useState<SectorType>('private')
  const [jobType, setJobType] = useState<JobType>('main')
  const [salary, setSalary] = useState('0')
  const [unionFee, setUnionFee] = useState('0')
  const [taxBenefit, setTaxBenefit] = useState(false)
  const [guzesht, setGuzesht] = useState(800)
  const [result, setResult] = useState<SalaryResult | null>(null)

  const handleCalculate = () => {
    const amount = parseFloat(salary) || 0
    const unionPercent = parseFloat(unionFee) || 0

    setResult(
      calculateSalary({
        calcType,
        sectorType,
        jobType,
        amount,
        unionPercent,
        guzesht: taxBenefit ? guzesht : 0,
      }),
    )
  }

  return (
    <>
      <PageHeader
        title={t('pages.calculator.title')}
        subtitle={t('pages.calculator.subtitle')}
        breadcrumb={t('footer.links.calculator')}
      />

      <section className="bg-night py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <AnimatedSection>
            <div className="card p-5 md:p-10">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <OptionBox active={calcType === 'gross'} onClick={() => setCalcType('gross')}>
                  {t('calculator.grossToNet')}
                </OptionBox>
                <OptionBox active={calcType === 'net'} onClick={() => setCalcType('net')}>
                  {t('calculator.netToGross')}
                </OptionBox>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <OptionBox
                  active={sectorType === 'private'}
                  onClick={() => setSectorType('private')}
                >
                  {t('calculator.sectorPrivate')}
                </OptionBox>
                <OptionBox active={sectorType === 'state'} onClick={() => setSectorType('state')}>
                  {t('calculator.sectorState')}
                </OptionBox>
                <OptionBox active={jobType === 'main'} onClick={() => setJobType('main')}>
                  {t('calculator.jobMain')}
                </OptionBox>
                <OptionBox active={jobType === 'extra'} onClick={() => setJobType('extra')}>
                  {t('calculator.jobExtra')}
                </OptionBox>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-bone/10 bg-night/40 px-5 py-4 transition-colors focus-within:border-sage/50">
                  <label className="label mb-3 block">
                    {calcType === 'gross' ? t('calculator.grossLabel') : t('calculator.netLabel')}
                  </label>
                  <div className="flex items-center">
                    <input
                      type="number"
                      min={0}
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      className="no-spin tabular min-w-0 flex-1 border-none bg-transparent text-[32px] font-medium tracking-[-0.03em] text-bone outline-none"
                    />
                    <span className="ml-2 shrink-0 text-xl text-sage">₼</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-bone/10 bg-night/40 px-5 py-4 transition-colors focus-within:border-sage/50">
                  <label className="label mb-3 block">
                    {t('calculator.unionFee')}
                  </label>
                  <div className="flex items-center">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={unionFee}
                      onChange={(e) => setUnionFee(e.target.value)}
                      className="no-spin tabular min-w-0 flex-1 border-none bg-transparent text-[32px] font-medium tracking-[-0.03em] text-bone outline-none"
                    />
                    <span className="ml-2 shrink-0 text-xl text-sage">%</span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-bone">
                  <input
                    type="checkbox"
                    checked={taxBenefit}
                    onChange={(e) => setTaxBenefit(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#b9d3a0]"
                  />
                  {t('calculator.taxBenefit')}
                </label>
                {taxBenefit && (
                  <select
                    value={guzesht}
                    onChange={(e) => setGuzesht(Number(e.target.value))}
                    className="field mt-3 max-w-3xl"
                  >
                    {TAX_BENEFIT_OPTIONS.map((opt, i) => (
                      <option key={i} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <button
                type="button"
                onClick={handleCalculate}
                className="mt-8 w-full rounded-full border border-sage/30 bg-fern py-4 text-[16px] font-medium text-bone shadow-[var(--shadow-pill)] transition-colors duration-300 hover:bg-fern-light"
              >
                {t('calculator.calculate')}
              </button>

              {result && <ResultTable result={result} />}
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  )
}
