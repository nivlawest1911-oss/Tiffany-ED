import { z } from 'zod';

export const FEDERAL_PARENT_PLUS_ANNUAL_CAP = 20_000;
export const FEDERAL_PARENT_PLUS_AGGREGATE_CAP = 65_000;

export const CollegeFinancingInputSchema = z.object({
  annualCostOfAttendance: z.number().nonnegative(),
  annualGrantsAndScholarships: z.number().nonnegative(),
  annualFamilyOutOfPocketAnd529: z.number().nonnegative(),
  annualStudentDirectLoan: z.number().nonnegative().max(7_500),
  expectedYearsToGraduate: z.number().int().min(1).max(6),
  projectedStartingSalary: z.number().positive(),
});

export type CollegeFinancingInput = z.infer<typeof CollegeFinancingInputSchema>;

export interface CollegeFinancingEvaluation {
  annualNetPrice: number;
  annualUnmetGapBeforeParentPlus: number;
  annualParentPlusEligible: number;
  annualUncoveredPrivateGap: number;
  totalParentPlusBorrowed: number;
  totalUncoveredGapAcrossDegree: number;
  exceedsAnnualParentPlusCap: boolean;
  exceedsAggregateParentPlusCap: boolean;
  totalCombinedDebt: number;
  debtToFirstYearSalaryRatio: number;
  riskBand: 'SUSTAINABLE' | 'STRETCHED' | 'HIGH_RISK';
}

export function evaluateCollegeFinancing(
  rawInput: CollegeFinancingInput
): CollegeFinancingEvaluation {
  const input = CollegeFinancingInputSchema.parse(rawInput);

  const annualNetPrice = Math.max(
    0,
    input.annualCostOfAttendance - input.annualGrantsAndScholarships
  );

  const annualUnmetGapBeforeParentPlus = Math.max(
    0,
    annualNetPrice -
      input.annualFamilyOutOfPocketAnd529 -
      input.annualStudentDirectLoan
  );

  const annualParentPlusEligible = Math.min(
    annualUnmetGapBeforeParentPlus,
    FEDERAL_PARENT_PLUS_ANNUAL_CAP
  );

  const rawMultiYearPlusNeed =
    annualParentPlusEligible * input.expectedYearsToGraduate;
  const totalParentPlusBorrowed = Math.min(
    rawMultiYearPlusNeed,
    FEDERAL_PARENT_PLUS_AGGREGATE_CAP
  );

  const totalUnmetBeforePlus =
    annualUnmetGapBeforeParentPlus * input.expectedYearsToGraduate;
  const totalUncoveredGapAcrossDegree = Math.max(
    0,
    totalUnmetBeforePlus - totalParentPlusBorrowed
  );

  const annualUncoveredPrivateGap = Math.max(
    0,
    annualUnmetGapBeforeParentPlus - annualParentPlusEligible
  );

  const totalStudentDirectLoans =
    input.annualStudentDirectLoan * input.expectedYearsToGraduate;
  const totalCombinedDebt = totalStudentDirectLoans + totalParentPlusBorrowed;
  const debtToFirstYearSalaryRatio =
    Math.round((totalCombinedDebt / input.projectedStartingSalary) * 100) / 100;

  let riskBand: CollegeFinancingEvaluation['riskBand'] = 'SUSTAINABLE';
  if (
    totalUncoveredGapAcrossDegree > 0 ||
    debtToFirstYearSalaryRatio > 1.0
  ) {
    riskBand = 'HIGH_RISK';
  } else if (debtToFirstYearSalaryRatio > 0.75) {
    riskBand = 'STRETCHED';
  }

  return {
    annualNetPrice,
    annualUnmetGapBeforeParentPlus,
    annualParentPlusEligible,
    annualUncoveredPrivateGap,
    totalParentPlusBorrowed,
    totalUncoveredGapAcrossDegree,
    exceedsAnnualParentPlusCap:
      annualUnmetGapBeforeParentPlus > FEDERAL_PARENT_PLUS_ANNUAL_CAP,
    exceedsAggregateParentPlusCap:
      rawMultiYearPlusNeed > FEDERAL_PARENT_PLUS_AGGREGATE_CAP,
    totalCombinedDebt,
    debtToFirstYearSalaryRatio,
    riskBand,
  };
}
