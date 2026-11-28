'use client';

import React, { useMemo, useState } from 'react';
import {
  evaluateCollegeFinancing,
  FEDERAL_PARENT_PLUS_AGGREGATE_CAP,
  FEDERAL_PARENT_PLUS_ANNUAL_CAP,
  type CollegeFinancingInput,
} from '@/lib/parent-intel/postsecondary-finance';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

const DEFAULT_INPUT: CollegeFinancingInput = {
  annualCostOfAttendance: 34_000,
  annualGrantsAndScholarships: 10_000,
  annualFamilyOutOfPocketAnd529: 5_000,
  annualStudentDirectLoan: 5_500,
  expectedYearsToGraduate: 4,
  projectedStartingSalary: 58_000,
};

export default function PostsecondaryFinanceCalculator() {
  // Ephemeral client-only state: household financial figures are never transmitted or saved.
  const [form, setForm] = useState<CollegeFinancingInput>(DEFAULT_INPUT);

  const evaluation = useMemo(() => evaluateCollegeFinancing(form), [form]);

  const updateNumericField = (
    field: keyof CollegeFinancingInput,
    raw: string,
    max?: number
  ) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed) || parsed < 0) return;
    const bounded = max !== undefined ? Math.min(parsed, max) : parsed;
    setForm((prev) => ({ ...prev, [field]: bounded }));
  };

  const riskBadgeStyle =
    evaluation.riskBand === 'SUSTAINABLE'
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : evaluation.riskBand === 'STRETCHED'
      ? 'bg-amber-100 text-amber-950 border-amber-300'
      : 'bg-rose-100 text-rose-950 border-rose-300';

  return (
    <section
      aria-label="College Net Price and Parent PLUS Cap Calculator"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Net Price, Parent PLUS Cap &amp; Degree ROI Estimator
          </h3>
          <p className="text-sm text-slate-600">
            Deterministic math using federal Parent PLUS caps (
            {formatCurrency(FEDERAL_PARENT_PLUS_ANNUAL_CAP)}/yr ·{' '}
            {formatCurrency(FEDERAL_PARENT_PLUS_AGGREGATE_CAP)} lifetime).
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500">
          Private to this screen · Never stored
        </span>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="calc-coa"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Annual Sticker Price (COA $)
          </label>
          <input
            id="calc-coa"
            type="number"
            min={0}
            step={500}
            value={form.annualCostOfAttendance}
            onChange={(e) =>
              updateNumericField('annualCostOfAttendance', e.target.value)
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div>
          <label
            htmlFor="calc-grants"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Annual Grants &amp; Scholarships ($)
          </label>
          <input
            id="calc-grants"
            type="number"
            min={0}
            step={500}
            value={form.annualGrantsAndScholarships}
            onChange={(e) =>
              updateNumericField('annualGrantsAndScholarships', e.target.value)
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div>
          <label
            htmlFor="calc-oop"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Annual Out-of-Pocket + 529 ($)
          </label>
          <input
            id="calc-oop"
            type="number"
            min={0}
            step={500}
            value={form.annualFamilyOutOfPocketAnd529}
            onChange={(e) =>
              updateNumericField(
                'annualFamilyOutOfPocketAnd529',
                e.target.value
              )
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div>
          <label
            htmlFor="calc-student-loan"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Student Federal Direct Loan ($/yr)
          </label>
          <input
            id="calc-student-loan"
            type="number"
            min={0}
            max={7500}
            step={500}
            value={form.annualStudentDirectLoan}
            onChange={(e) =>
              updateNumericField(
                'annualStudentDirectLoan',
                e.target.value,
                7500
              )
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div>
          <label
            htmlFor="calc-years"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Expected Years to Graduate
          </label>
          <select
            id="calc-years"
            value={form.expectedYearsToGraduate}
            onChange={(e) =>
              updateNumericField('expectedYearsToGraduate', e.target.value, 6)
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            <option value={2}>2 Years (Associate / CTE)</option>
            <option value={4}>4 Years (On-Time Bachelor’s)</option>
            <option value={5}>5 Years (Extended Bachelor’s)</option>
            <option value={6}>6 Years</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="calc-salary"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Expected 1st-Year Salary ($)
          </label>
          <input
            id="calc-salary"
            type="number"
            min={1000}
            step={1000}
            value={form.projectedStartingSalary}
            onChange={(e) =>
              updateNumericField(
                'projectedStartingSalary',
                e.target.value || '1000'
              )
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
      </div>

      {/* Deterministic Evaluation Readout */}
      <div
        aria-live="polite"
        className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Annual Net Price
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {formatCurrency(evaluation.annualNetPrice)}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Total Parent PLUS Needed
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {formatCurrency(evaluation.totalParentPlusBorrowed)}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Uncovered Gap (Above Caps)
          </p>
          <p
            className={`mt-1 text-xl font-bold ${
              evaluation.totalUncoveredGapAcrossDegree > 0
                ? 'text-rose-700'
                : 'text-emerald-800'
            }`}
          >
            {formatCurrency(evaluation.totalUncoveredGapAcrossDegree)}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Debt-to-Salary Ratio
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-xl font-bold text-slate-900">
              {evaluation.debtToFirstYearSalaryRatio.toFixed(2)}x
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${riskBadgeStyle}`}
            >
              {evaluation.riskBand.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {(evaluation.exceedsAnnualParentPlusCap ||
        evaluation.exceedsAggregateParentPlusCap) && (
        <div
          role="note"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-950"
        >
          <strong className="font-semibold">Federal Cap Alert:</strong> This
          plan exceeds the federal Parent PLUS borrowing cap (
          {evaluation.exceedsAnnualParentPlusCap
            ? '$20,000 annual limit'
            : '$65,000 aggregate limit'}
          ), leaving{' '}
          <strong>
            {formatCurrency(evaluation.totalUncoveredGapAcrossDegree)}
          </strong>{' '}
          uncovered. Consider higher-grant schools, 2+2 community college
          transfer, or in-state tuition before co-signing private debt.
        </div>
      )}
    </section>
  );
}
