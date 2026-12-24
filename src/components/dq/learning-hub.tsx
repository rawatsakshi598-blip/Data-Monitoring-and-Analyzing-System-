'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  GraduationCap, BookOpen, ChevronDown, ChevronRight, Lightbulb,
  Target, Database, Code2, BarChart3, Brain, CheckCircle2,
  HelpCircle, Stethoscope,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/lib/store'

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

interface Lesson {
  title: string
  minutes: number
  points: string[]
  tryInApp?: string
}

interface Module {
  id: string
  title: string
  icon: React.ReactNode
  description: string
  lessons: Lesson[]
}

const MODULES: Module[] = [
  {
    id: 'sql-basics',
    title: 'Module 1 — SQL Foundations',
    icon: <Code2 className="h-5 w-5" />,
    description: 'The single most-tested skill in fresher analyst interviews.',
    lessons: [
      {
        title: 'SELECT, WHERE, ORDER BY, LIMIT',
        minutes: 15,
        points: [
          'SELECT picks columns; WHERE filters rows; ORDER BY sorts; LIMIT caps row count.',
          'Rule of thumb: filter early (WHERE) so later steps touch fewer rows.',
          'NULL is not 0 — WHERE col = NULL matches nothing; use IS NULL.',
        ],
        tryInApp: 'Open SQL Playground → try the Quick queries buttons, then press "Explain SQL" on each.',
      },
      {
        title: 'Aggregations: COUNT, SUM, AVG + GROUP BY',
        minutes: 20,
        points: [
          'GROUP BY collapses rows into one per group: one row per city, per month, per product.',
          'Every non-aggregated column in SELECT must appear in GROUP BY.',
          'HAVING filters groups after aggregation; WHERE filters rows before it.',
        ],
        tryInApp: 'SQL Playground: SELECT col, COUNT(*) FROM table GROUP BY col → then Explain SQL.',
      },
      {
        title: 'JOINs: INNER, LEFT, and the NULL trap',
        minutes: 25,
        points: [
          'INNER JOIN keeps only matching rows; LEFT JOIN keeps all left rows.',
          'LEFT JOIN + WHERE on the right table silently becomes an INNER JOIN — move that condition into ON or check for NULL instead.',
          'Interview favourite: rows that exist in A but not in B → LEFT JOIN ... WHERE b.id IS NULL.',
        ],
        tryInApp: 'Ask the AI: "show tables with their row counts" in Data Copilot, then inspect the SQL it generates.',
      },
      {
        title: 'Subqueries and CASE WHEN',
        minutes: 20,
        points: [
          'A subquery is a query inside a query — its result feeds the outer query.',
          'CASE WHEN is SQL\'s if/else: great for bucketing (e.g. age groups, severity bands).',
          ' correlated subquery runs once per outer row — know the term, it gets asked.',
        ],
        tryInApp: 'Write a query with CASE WHEN in SQL Playground and run Explain SQL to see the concepts detected.',
      },
    ],
  },
  {
    id: 'data-quality',
    title: 'Module 2 — Data Quality Thinking',
    icon: <Stethoscope className="h-5 w-5" />,
    description: 'What interviewers probe: can you spot dirty data before analysing it?',
    lessons: [
      {
        title: 'The 6 dimensions of data quality',
        minutes: 15,
        points: [
          'Completeness (missing values), Validity (bad formats), Accuracy, Consistency, Uniqueness (duplicates), Timeliness (stale data).',
          'Always profile a dataset BEFORE analysing it — this exact tool does that automatically.',
          'Frame findings as: dimension → affected rows → business impact.',
        ],
        tryInApp: 'Data Quality → Quality Tests: run checks on a table and read the dimension tags on each rule.',
      },
      {
        title: 'Missing values & outliers',
        minutes: 20,
        points: [
          'Decide per column: drop, impute (mean/median/mode), or flag. Median resists outliers better than mean.',
          'For outliers, box-plot rule: outside [Q1 − 1.5·IQR, Q3 + 1.5·IQR].',
          'Never silently fill missing values — document every decision (auditors and seniors will ask).',
        ],
        tryInApp: 'DATA PREP → Auto-EDA on any table: check Missing Overall % and the outlier summary.',
      },
      {
        title: 'Data cleaning workflow',
        minutes: 15,
        points: [
          'Profile → fix duplicates → fix types → handle missing → re-check. Iterate, don\'t one-shot.',
          'Always keep the original untouched; work on a _fixed copy (this app enforces that).',
          'Record every transform (audit trail) — go back if a fix made things worse.',
        ],
        tryInApp: 'DATA PREP → Pipeline Builder: chain dedup → imputation on a table and see the transform history.',
      },
    ],
  },
  {
    id: 'analytics',
    title: 'Module 3 — Analysis & Statistics',
    icon: <BarChart3 className="h-5 w-5" />,
    description: 'Move from describing data to supporting decisions.',
    lessons: [
      {
        title: 'Descriptive stats that matter',
        minutes: 15,
        points: [
          'Mean vs median vs mode, and when skew makes the mean lie (income data!).',
          'Std dev measures spread; correlation (−1..1) measures linear co-movement — never imply causation from it.',
          'Always look at distribution shape (histogram) before quoting averages.',
        ],
        tryInApp: 'ANALYTICS → Statistical Tests on a table; also check Auto-EDA correlation insights.',
      },
      {
        title: 'Hypothesis testing for beginners',
        minutes: 25,
        points: [
          'p-value: probability of seeing data this extreme if the null hypothesis were true. p < 0.05 → conventionally "significant".',
          't-test compares two means; chi-square compares categorical proportions.',
          'Statistical significance ≠ business importance — always report effect size too.',
        ],
        tryInApp: 'ANALYTICS → Statistical Tests: run a t-test on two numeric columns and read the p-value.',
      },
      {
        title: 'Trend & forecast reading',
        minutes: 15,
        points: [
          'A forecast is a range, not a number — the trend direction matters more than any single point.',
          'Quality forecast (as here) warns you before dashboards go stale.',
          'Ask "what seasonality is assumed?" — most juniors forget it exists.',
        ],
        tryInApp: 'ANALYTICS → Forecasting: pick thesis_data_priti and read the 7-day projection + trend direction.',
      },
    ],
  },
  {
    id: 'ml-gate',
    title: 'Module 4 — ML Readiness (bonus edge)',
    icon: <Brain className="h-5 w-5" />,
    description: 'The question that separates you from other freshers.',
    lessons: [
      {
        title: 'Is your dataset ML-ready?',
        minutes: 20,
        points: [
          'Checklist: enough rows, low missing %, encoded categoricals, no leakage columns (target or ID columns).',
          'Leakage example: a "is_fraud_result" column in training data → perfect fake accuracy.',
          'Run ML-readiness scoring before any model work — a mature habit interviewers love.',
        ],
        tryInApp: 'DATA PREP → ML Readiness on any table; read the blockers it lists.',
      },
    ],
  },
]

const INTERVIEW_QA: { q: string; a: string; tag: string }[] = [
  {
    q: 'What is the difference between WHERE and HAVING?',
    a: 'WHERE filters individual rows before grouping; HAVING filters groups after GROUP BY aggregation. You cannot use aggregate functions in WHERE, but you can in HAVING.',
    tag: 'SQL',
  },
  {
    q: 'A LEFT JOIN returned fewer rows than the left table — why?',
    a: 'A WHERE condition on the right table rejected the NULL-matched rows, turning the LEFT JOIN into an INNER JOIN. Move that condition into the ON clause or compare with IS NULL.',
    tag: 'SQL',
  },
  {
    q: 'How would you handle missing values in a column?',
    a: 'First quantify them (Auto-EDA). Then decide per column: drop rows if <5% and random; impute with median for numeric (robust to outliers) or mode for categorical; add an indicator column when missingness itself is informative. Always document and re-run quality checks after.',
    tag: 'Data Quality',
  },
  {
    q: 'What are the dimensions of data quality?',
    a: 'Completeness, validity, accuracy, consistency, uniqueness, timeliness (some frameworks add integrity/auditability). Tie each to a business risk when answering.',
    tag: 'Data Quality',
  },
  {
    q: 'Mean or median for salary data — and why?',
    a: 'Median. Salaries are right-skewed; a few very high values drag the mean up and misrepresent the typical value. Report median + percentiles.',
    tag: 'Statistics',
  },
  {
    q: 'What is data leakage in ML?',
    a: 'When training data contains information unavailable at prediction time (e.g. target-derived columns or future data), inflating offline metrics but failing in production. Check for it before modelling.',
    tag: 'ML',
  },
]

const FEATURE_TOURS: { feature: string; what: string; why: string }[] = [
  { feature: 'Auto-EDA', what: 'One-click full dataset profile: types, missing, correlations, outliers, insights.', why: 'Do in 10 seconds what takes a fresher an hour of pandas.' },
  { feature: 'SQL Playground', what: 'Multi-database query editor with AI natural-language → SQL and now a step-by-step SQL Explainer.', why: 'Learn SQL by asking; verify with Explain before running.' },
  { feature: 'Data Copilot', what: 'Chat with your data — cleaning suggestions, quality Q&A, transformations proposed in context.', why: 'Ask "what should I check first?" instead of guessing.' },
  { feature: 'Quality Tests & Checks', what: 'Run rules across the 6 quality dimensions with pass rates and drill-downs.', why: 'Replaces ad-hoc pandas checks with repeatable, auditable tests.' },
  { feature: 'Pipeline Builder', what: 'Chain transformations (dedup → type fix → imputation) with snapshots and rollback.', why: 'Shows engineering maturity: reproducible prep, not manual fixes.' },
  { feature: 'ML Readiness', what: 'Scores a table against ML prerequisites and lists concrete blockers.', why: 'The screening question before any model project.' },
  { feature: 'Statistical Tests', what: 't-tests, chi-square, normality tests on real columns with plain-English results.', why: 'Practice interpreting p-values on your own data.' },
  { feature: 'Forecasting', what: '7-day quality-score projection with exponential smoothing + linear trend.', why: 'Learn to read trends and degradation risk, not just current numbers.' },
]

export default function LearningHub() {
  const [openModule, setOpenModule] = useState<string | null>('sql-basics')
  const [openQA, setOpenQA] = useState<number | null>(0)
  const setCurrentView = useAppStore((s) => s.setCurrentView)
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const totalMinutes = MODULES.reduce(
    (sum, m) => sum + m.lessons.reduce((s, l) => s + l.minutes, 0), 0
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-violet-600" />
            Fresher Learning Hub
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            A structured path to master the exact skills this platform exercises — SQL, data quality, statistics, ML readiness. ~{totalMinutes} minutes total.
          </p>
        </div>
        <Badge variant="secondary" className="gap-1.5 bg-violet-50 border-violet-200 text-violet-700">
          <Target className="h-3.5 w-3.5" /> Data Analyst Fresher Track
        </Badge>
      </div>

      {/* Progress tracker */}
      <Card className="border-violet-100 bg-violet-50/40">
        <CardContent className="py-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium text-violet-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> Your progress
            </span>
            <span className="text-violet-600">
              {Object.values(checked).filter(Boolean).length} / {MODULES.reduce((n, m) => n + m.lessons.length, 0)} lessons marked done
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Tick a lesson&apos;s checkbox after you have tried it in the app — the guide stays in this page&apos;s state.
          </p>
        </CardContent>
      </Card>

      {/* Modules */}
      {MODULES.map((mod) => {
        const isOpen = openModule === mod.id
        return (
          <Card key={mod.id} className="overflow-hidden">
            <CardHeader
              className="cursor-pointer select-none"
              onClick={() => setOpenModule(isOpen ? null : mod.id)}
            >
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2.5">
                  <span className="text-violet-600">{mod.icon}</span>
                  {mod.title}
                </CardTitle>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Badge variant="outline" className="text-xs">
                    {mod.lessons.reduce((s, l) => s + l.minutes, 0)} min · {mod.lessons.length} lessons
                  </Badge>
                  {isOpen ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                </div>
              </div>
              <CardDescription>{mod.description}</CardDescription>
            </CardHeader>
            {isOpen && (
              <CardContent className="pt-0 space-y-4">
                {mod.lessons.map((lesson, li) => {
                  const key = `${mod.id}-${li}`
                  const done = !!checked[key]
                  return (
                    <div key={key} className={`rounded-lg border p-4 transition-colors ${done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() => setChecked((c) => ({ ...c, [key]: !c[key] }))}
                            className="mt-1 h-4 w-4 accent-emerald-600"
                            aria-label={`Mark "${lesson.title}" as done`}
                          />
                          <h3 className="font-semibold text-sm flex items-center gap-2">
                            {lesson.title}
                            <Badge variant="secondary" className="text-[10px]">{lesson.minutes} min</Badge>
                          </h3>
                        </div>
                      </div>
                      <ul className="mt-2.5 space-y-1.5 text-sm text-slate-600">
                        {lesson.points.map((p, pi) => (
                          <li key={pi} className="flex gap-2">
                            <span className="text-violet-400 shrink-0 mt-0.5">•</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                      {lesson.tryInApp && (
                        <div className="mt-3 flex items-start gap-2 rounded-md bg-violet-50 border border-violet-100 p-2.5">
                          <Lightbulb className="h-4 w-4 text-violet-500 shrink-0 mt-0.5" />
                          <p className="text-xs text-violet-700">
                            <span className="font-semibold">Try it in this app: </span>
                            {lesson.tryInApp}
                          </p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </CardContent>
            )}
          </Card>
        )
      })}

      {/* Interview Q&A */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-violet-600" />
            Fresher Interview Questions (with model answers)
          </CardTitle>
          <CardDescription>
            The six questions that come up in almost every first analytics interview.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {INTERVIEW_QA.map((qa, i) => {
            const open = openQA === i
            return (
              <div key={i} className="rounded-lg border">
                <button
                  onClick={() => setOpenQA(open ? null : i)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50"
                >
                  <span className="text-sm font-medium flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-mono">{qa.tag}</Badge>
                    {qa.q}
                  </span>
                  {open ? <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
                </button>
                {open && (
                  <div className="px-4 pb-4 pt-1 text-sm text-slate-600 border-t bg-slate-50/50">
                    <p className="pt-2 leading-relaxed"><span className="font-semibold text-slate-700">Model answer: </span>{qa.a}</p>
                  </div>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Feature tours */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-violet-600" />
            Platform Feature Tour — what each tool does & why it matters
          </CardTitle>
          <CardDescription>
            Use this as your demo script when presenting the platform (portfolio/interview walkthrough).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {FEATURE_TOURS.map((t) => (
              <div key={t.feature} className="rounded-lg border p-4 hover:border-violet-200 transition-colors">
                <div className="flex items-center gap-2 mb-1.5">
                  <Database className="h-4 w-4 text-violet-500" />
                  <span className="font-semibold text-sm">{t.feature}</span>
                </div>
                <p className="text-xs text-slate-600 mb-1.5">{t.what}</p>
                <p className="text-xs text-violet-700 flex gap-1.5">
                  <span className="font-semibold shrink-0">Why: </span>{t.why}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick nav */}
      <Card className="border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50">
        <CardContent className="py-4 flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-violet-800 mr-2">Jump straight into practice:</span>
          {[
            ['SQL Playground', 'sql-playground'],
            ['Auto-EDA', 'auto-eda'],
            ['Data Copilot', 'copilot'],
            ['Quality Tests', 'quality'],
            ['ML Readiness', 'ml-readiness'],
            ['Statistical Tests', 'statistical'],
          ].map(([label, view]) => (
            <Button
              key={view}
              size="sm"
              variant="outline"
              className="bg-white border-violet-200 text-violet-700 hover:bg-violet-100 text-xs"
              onClick={() => setCurrentView(view as never)}
            >
              {label}
            </Button>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  )
}
