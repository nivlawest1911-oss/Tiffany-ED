import { describe, expect, it } from 'vitest';
import {
  evaluateCollegeFinancing,
  FEDERAL_PARENT_PLUS_AGGREGATE_CAP,
  FEDERAL_PARENT_PLUS_ANNUAL_CAP,
  type CollegeFinancingInput,
} from '@/lib/parent-intel/postsecondary-finance';

describe('evaluateCollegeFinancing — Federal Parent PLUS Caps & ROI Invariants', () => {
  it('enforces exact statutory Parent PLUS cap constants ($20k annual / $65k aggregate)', () => {
    expect(FEDERAL_PARENT_PLUS_ANNUAL_CAP).toBe(20_000);
    expect(FEDERAL_PARENT_PLUS_AGGREGATE_CAP).toBe(65_000);
  });

  it('computes SUSTAINABLE plan cleanly at the exact 0.75x debt-to-salary boundary', () => {
    const result = evaluateCollegeFinancing({
      annualCostOfAttendance: 30_000,
      annualGrantsAndScholarships: 10_000, // Net price: $20,000
      annualFamilyOutOfPocketAnd529: 5_000,
      annualStudentDirectLoan: 5_500,      // Unmet before PLUS: $9,500/yr
      expectedYearsToGraduate: 4,          // Total PLUS: $38,000; Student: $22,000 => $60,000
      projectedStartingSalary: 80_000,     // 60,000 / 80,000 = 0.75 exact
    });

    expect(result).toEqual({
      annualNetPrice: 20_000,
      annualUnmetGapBeforeParentPlus: 9_500,
      annualParentPlusEligible: 9_500,
      annualUncoveredPrivateGap: 0,
      totalParentPlusBorrowed: 38_000,
      totalUncoveredGapAcrossDegree: 0,
      exceedsAnnualParentPlusCap: false,
      exceedsAggregateParentPlusCap: false,
      totalCombinedDebt: 60_000,
      debtToFirstYearSalaryRatio: 0.75,
      riskBand: 'SUSTAINABLE',
    });
  });

  it('transitions to STRETCHED across (0.75x, 1.00x] when no borrowing caps are breached', () => {
    // 60,000 / 60,000 = 1.00x exact upper boundary of STRETCHED
    const atOneX = evaluateCollegeFinancing({
      annualCostOfAttendance: 30_000,
      annualGrantsAndScholarships: 10_000,
      annualFamilyOutOfPocketAnd529: 5_000,
      annualStudentDirectLoan: 5_500,
      expectedYearsToGraduate: 4,
      projectedStartingSalary: 60_000,
    });

    expect(atOneX.debtToFirstYearSalaryRatio).toBe(1.0);
    expect(atOneX.totalUncoveredGapAcrossDegree).toBe(0);
    expect(atOneX.riskBand).toBe('STRETCHED');

    // Exceeding 1.00x triggers HIGH_RISK even with zero uncovered cap gap
    const aboveOneX = evaluateCollegeFinancing({
      annualCostOfAttendance: 30_000,
      annualGrantsAndScholarships: 10_000,
      annualFamilyOutOfPocketAnd529: 5_000,
      annualStudentDirectLoan: 5_500,
      expectedYearsToGraduate: 4,
      projectedStartingSalary: 59_000, // 60,000 / 59,000 = 1.02x
    });

    expect(aboveOneX.debtToFirstYearSalaryRatio).toBe(1.02);
    expect(aboveOneX.riskBand).toBe('HIGH_RISK');
  });

  it('catches the $65,000 aggregate cap even when annual need stays below $20,000/yr', () => {
    // $18,000/yr * 4 yrs = $72,000 => capped at $65,000, leaving $7,000 uncovered
    const result = evaluateCollegeFinancing({
      annualCostOfAttendance: 40_000,
      annualGrantsAndScholarships: 10_000, // Net: $30,000
      annualFamilyOutOfPocketAnd529: 6_500,
      annualStudentDirectLoan: 5_500,      // Unmet: $18,000/yr (<= $20k)
      expectedYearsToGraduate: 4,
      projectedStartingSalary: 150_000,    // Low ratio (0.58x), but uncovered gap forces HIGH_RISK
    });

    expect(result.exceedsAnnualParentPlusCap).toBe(false);
    expect(result.exceedsAggregateParentPlusCap).toBe(true);
    expect(result.annualParentPlusEligible).toBe(18_000);
    expect(result.annualUncoveredPrivateGap).toBe(0);
    expect(result.totalParentPlusBorrowed).toBe(65_000);
    expect(result.totalUncoveredGapAcrossDegree).toBe(7_000);
    expect(result.totalCombinedDebt).toBe(87_000);
    expect(result.debtToFirstYearSalaryRatio).toBe(0.58);
    expect(result.riskBand).toBe('HIGH_RISK');
  });

  it('enforces both the $20,000 annual cap and $65,000 aggregate cap simultaneously', () => {
    // Net: $50,000; Unmet: $29,500/yr -> annual eligible $20,000, annual private gap $9,500
    // 4-year total unmet: $118,000; total PLUS capped at $65,000 -> total uncovered: $53,000
    const result = evaluateCollegeFinancing({
      annualCostOfAttendance: 60_000,
      annualGrantsAndScholarships: 10_000,
      annualFamilyOutOfPocketAnd529: 15_000,
      annualStudentDirectLoan: 5_500,
      expectedYearsToGraduate: 4,
      projectedStartingSalary: 70_000,
    });

    expect(result.annualNetPrice).toBe(50_000);
    expect(result.annualUnmetGapBeforeParentPlus).toBe(29_500);
    expect(result.annualParentPlusEligible).toBe(20_000);
    expect(result.annualUncoveredPrivateGap).toBe(9_500);
    expect(result.totalParentPlusBorrowed).toBe(65_000);
    expect(result.totalUncoveredGapAcrossDegree).toBe(53_000);
    expect(result.exceedsAnnualParentPlusCap).toBe(true);
    expect(result.exceedsAggregateParentPlusCap).toBe(true);
    expect(result.totalCombinedDebt).toBe(87_000);
    expect(result.riskBand).toBe('HIGH_RISK');
  });

  it('clamps net price and borrowing gaps to zero when grants exceed Cost of Attendance', () => {
    const result = evaluateCollegeFinancing({
      annualCostOfAttendance: 25_000,
      annualGrantsAndScholarships: 32_000,
      annualFamilyOutOfPocketAnd529: 0,
      annualStudentDirectLoan: 0,
      expectedYearsToGraduate: 4,
      projectedStartingSalary: 50_000,
    });

    expect(result.annualNetPrice).toBe(0);
    expect(result.annualUnmetGapBeforeParentPlus).toBe(0);
    expect(result.totalCombinedDebt).toBe(0);
    expect(result.totalUncoveredGapAcrossDegree).toBe(0);
    expect(result.debtToFirstYearSalaryRatio).toBe(0);
    expect(result.riskBand).toBe('SUSTAINABLE');
  });

  it('models 5th-year graduation slippage monotonically (higher debt and/or uncovered gap)', () => {
    const base: CollegeFinancingInput = {
      annualCostOfAttendance: 34_000,
      annualGrantsAndScholarships: 10_000,
      annualFamilyOutOfPocketAnd529: 4_000,
      annualStudentDirectLoan: 5_500, // Unmet: $14,500/yr
      expectedYearsToGraduate: 4,     // 4 yrs: $58,000 PLUS (under $65k cap)
      projectedStartingSalary: 65_000,
    };

    const fourYear = evaluateCollegeFinancing(base);
    const fiveYear = evaluateCollegeFinancing({
      ...base,
      expectedYearsToGraduate: 5, // 5 yrs: $72,500 need -> hits $65k cap + $7,500 uncovered
    });

    expect(fourYear.exceedsAggregateParentPlusCap).toBe(false);
    expect(fourYear.totalUncoveredGapAcrossDegree).toBe(0);

    expect(fiveYear.exceedsAggregateParentPlusCap).toBe(true);
    expect(fiveYear.totalParentPlusBorrowed).toBe(65_000);
    expect(fiveYear.totalUncoveredGapAcrossDegree).toBe(7_500);
    expect(fiveYear.totalCombinedDebt).toBeGreaterThan(
      fourYear.totalCombinedDebt
    );
    expect(fiveYear.riskBand).toBe('HIGH_RISK');
  });

  it('rejects invalid financial inputs via Zod schema validation', () => {
    expect(() =>
      evaluateCollegeFinancing({
        annualCostOfAttendance: -100,
        annualGrantsAndScholarships: 0,
        annualFamilyOutOfPocketAnd529: 0,
        annualStudentDirectLoan: 5_500,
        expectedYearsToGraduate: 4,
        projectedStartingSalary: 50_000,
      })
    ).toThrow();

    // Student Direct Loan above $7,500 undergraduate annual ceiling
    expect(() =>
      evaluateCollegeFinancing({
        annualCostOfAttendance: 30_000,
        annualGrantsAndScholarships: 0,
        annualFamilyOutOfPocketAnd529: 0,
        annualStudentDirectLoan: 12_000,
        expectedYearsToGraduate: 4,
        projectedStartingSalary: 50_000,
      })
    ).toThrow();

    // Zero or negative projected starting salary (prevents division-by-zero NaN/Infinity)
    expect(() =>
      evaluateCollegeFinancing({
        annualCostOfAttendance: 30_000,
        annualGrantsAndScholarships: 0,
        annualFamilyOutOfPocketAnd529: 0,
        annualStudentDirectLoan: 5_500,
        expectedYearsToGraduate: 4,
        projectedStartingSalary: 0,
      })
    ).toThrow();
  });
});
