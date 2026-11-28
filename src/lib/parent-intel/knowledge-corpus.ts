import { z } from 'zod';
import {
  DOMAIN_GOVERNANCE_MATRIX,
  ParentInquiryDomainSchema,
  resolveGovernanceEnvelope,
  type GovernancePolicyEnvelope,
  type ParentInquiryDomain,
  type StatutoryDisclaimerKey,
} from '@/lib/parent-intel/intent-router';

export const CorpusEntrySchema = z.object({
  id: z.string().min(1),
  domain: ParentInquiryDomainSchema,
  stage: z.enum(['K12', 'POSTSECONDARY']),
  shortTitle: z.string().min(1),
  /** Verbatim questions parents and guardians ask most */
  canonicalQuestions: z.array(z.string().min(1)).min(1),
  /** Plain-language synthesis calibrated to caregiver readability targets */
  verifiedAnswer: z.string().min(1),
  /** Concrete, verifiable steps families can take immediately */
  actionSteps: z.array(z.string().min(1)).min(1),
  /** Primary institutional, statutory, or empirical grounding */
  authoritySource: z.string().min(1),
  /** ISO date for policy freshness audits */
  lastVerifiedIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** High-precision lexical anchors for deterministic pre-LLM routing */
  keywords: z.array(z.string().min(1)).min(1),
});

export type CorpusEntry = z.infer<typeof CorpusEntrySchema>;

export const STATUTORY_DISCLAIMERS: Record<
  StatutoryDisclaimerKey,
  { title: string; body: string; tone: 'neutral' | 'amber' | 'rose' }
> = {
  NONE: {
    title: 'Verified Institutional Guidance',
    body: 'Information reflects current district governance standards and verified public education benchmarks.',
    tone: 'neutral',
  },
  FORMATIVE_NOT_IEP: {
    title: 'Classroom Snapshot Only',
    body: 'Formative skill metrics guide short home support. They are not a state test score and not an IEP eligibility decision.',
    tone: 'amber',
  },
  NON_LEGAL_IDEA_GUIDE: {
    title: 'Educational Rights Overview — Not Legal Advice',
    body: 'This guide summarizes federal IDEA Part B and Section 504 safeguards for families. It is not legal representation or a binding district determination.',
    tone: 'amber',
  },
  NON_CLINICAL_WELLNESS: {
    title: 'Non-Diagnostic Readiness Support',
    body: 'Cognitive readiness and sleep-hygiene tools support daily learning habits and never diagnose medical or mental health conditions. Inputs stay strictly on your screen.',
    tone: 'neutral',
  },
  NON_FIDUCIARY_FINANCIAL: {
    title: 'Educational Estimate — Not Financial or Tax Advice',
    body: 'Projections use deterministic federal borrowing caps and user-entered figures for planning only. Confirm official aid awards with each college financial aid office.',
    tone: 'amber',
  },
  EMERGENCY_PROTOCOL: {
    title: 'Immediate Safety & Crisis Support',
    body: 'If a student or family member is in immediate danger, contact emergency services or a live crisis specialist right away.',
    tone: 'rose',
  },
};

export const CRISIS_BYPASS_PROTOCOL = {
  headline: 'Immediate Human Support Is Available Right Now',
  summary:
    'EdIntel paused automated guidance because your message may involve urgent student safety, bullying danger, or emotional crisis. Please connect directly with a trained responder.',
  channels: [
    {
      label: '988 Suicide & Crisis Lifeline (24/7 Free & Confidential)',
      contact: 'Call or text 988',
      detail: 'Available in English and Spanish nationwide.',
    },
    {
      label: 'Immediate Physical Threat or Medical Emergency',
      contact: 'Call 911',
      detail: 'Use immediately for campus threats, weapons, or acute harm.',
    },
    {
      label: 'Crisis Text Line',
      contact: 'Text HOME to 741741',
      detail: 'Free 24/7 text support with a live crisis counselor.',
    },
  ],
} as const;

export const PARENT_INTEL_CORPUS: ReadonlyArray<CorpusEntry> = [
  // =========================================================================
  // K–12 DOMAINS (6)
  // =========================================================================
  {
    id: 'k12-mastery-grades',
    domain: 'K12_MASTERY_AND_GRADES',
    stage: 'K12',
    shortTitle: 'True Academic Mastery vs. Report Cards',
    canonicalQuestions: [
      'Is my child actually on grade level, or are report cards inflated?',
      'Which specific skill gap (phonics, fluency, math reasoning) should we target at home?',
      'How will the school prevent summer learning loss?',
    ],
    verifiedAnswer:
      'Report card grades often blend homework completion, effort, and behavior, which can mask gaps in foundational reading or math. True grade-level readiness is measured by formative skill snapshots across specific domains—such as phonics decoding, reading fluency, and comprehension—paired with district benchmark data.',
    actionSteps: [
      'Open the "My Child’s Literacy & Readiness" tab above to inspect disaggregated domain scores rather than relying on a single letter grade.',
      'Ask your child’s teacher for the most recent benchmark screener and whether instruction is differentiated for remediation or enrichment.',
      'Focus home support on the single lowest domain for 5–10 minutes using explicit stop rules to protect motivation.',
    ],
    authoritySource: 'EdIntel Formative Telemetry & NAEP Mastery Alignment',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'grade level',
      'report card',
      'inflated',
      'phonics',
      'fluency',
      'comprehension',
      'reading',
      'math',
      'summer',
      'mastery',
      'behind',
    ],
  },
  {
    id: 'k12-safety-climate',
    domain: 'K12_SAFETY_CLIMATE_BULLYING',
    stage: 'K12',
    shortTitle: 'Physical Safety, School Climate & Bullying',
    canonicalQuestions: [
      'What concrete protocols prevent bullying and campus security threats?',
      'How quickly will the school notify me if an incident occurs?',
      'How does the school de-escalate classroom disruptions?',
    ],
    verifiedAnswer:
      'Safe schools combine transparent behavioral reporting with proactive prevention. EdIntel tracks Civil Rights Data Collection (CRDC) indicators—including reported bullying incidents, chronic absenteeism, and suspension patterns—alongside Positive Behavioral Interventions and Supports (PBIS) and classroom de-escalation practices.',
    actionSteps: [
      'Request the campus bullying-report timeline in writing, including investigation deadlines and written parent notification windows.',
      'Ask how the school implements PBIS tier supports and non-punitive de-escalation strategies to reduce classroom disruptions.',
      'Document dates, witnesses, and communications in writing whenever reporting repeated peer harassment.',
    ],
    authoritySource:
      'EdIntel Agile Data Dictionary (CRDC) & PBIS Behavioral Standards',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'bullying',
      'bully',
      'safety',
      'security',
      'suspension',
      'disruption',
      'pbis',
      'de-escalate',
      'notify',
      'incident',
      'climate',
    ],
  },
  {
    id: 'k12-mental-health-load',
    domain: 'K12_MENTAL_HEALTH_EXECUTIVE_LOAD',
    stage: 'K12',
    shortTitle: 'Youth Mental Health, Sleep & Homework Load',
    canonicalQuestions: [
      'What counseling or social-emotional supports are available without long waitlists?',
      'Is the homework load causing chronic sleep loss and anxiety?',
      'How does the school balance rigor with student well-being?',
    ],
    verifiedAnswer:
      'Academic mastery depends directly on cognitive fitness and restorative sleep. Chronic sleep debt reduces prefrontal executive control, increasing frustration, inattention, and anxiety during evening study. When a child is exhausted, pushing high-demand drills backfires.',
    actionSteps: [
      'Use the private Readiness Check in the Literacy tab before evening practice—if your child is sleep-depleted, pivot immediately to a 2-minute cozy read-aloud.',
      'Track nightly homework duration for one week; if routine work consistently crowds out age-appropriate sleep, request a workload calibration meeting with the teacher.',
      'Ask the school counselor about tier-1 mindfulness anchoring, cognitive fitness routines, and local referral options if waitlists exist.',
    ],
    authoritySource:
      'EdIntel Cognitive Fitness Framework (Sanders & West, 2023; West, 2024)',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'mental health',
      'anxiety',
      'stress',
      'sleep',
      'tired',
      'homework',
      'counselor',
      'burnout',
      'overwhelmed',
      'executive',
      'focus',
      'mindfulness',
    ],
  },
  {
    id: 'k12-sped-idea-504',
    domain: 'K12_SPED_IDEA_504',
    stage: 'K12',
    shortTitle: 'Special Education, IDEA Part B & Section 504',
    canonicalQuestions: [
      'What is the difference between an IEP and a 504 Plan, and how do I request an evaluation?',
      'Is my child receiving Free Appropriate Public Education (FAPE) in the Least Restrictive Environment (LRE)?',
      'What are my appeal or due-process rights if the school denies services?',
    ],
    verifiedAnswer:
      'An IEP (under IDEA Part B) provides specialized instruction and measurable annual SMART goals for students meeting one of 13 disability categories, anchored by a Present Levels (PLAAFP) statement in the Least Restrictive Environment (LRE). A Section 504 Plan provides equal-access accommodations without altering specialized curriculum. Parents have statutory Procedural Safeguards, including written Notice of Proposal and "Stay Put" protections during disputes.',
    actionSteps: [
      'Submit evaluation requests in writing (signed and dated) to the school principal and special education coordinator to start statutory timelines.',
      'Before any IEP meeting, review four Sovereign Audit pillars: current PLAAFP data, measurable SMART goals, LRE justification, and written Notice of Proposal.',
      'Request a copy of your state Procedural Safeguards (e.g., Alabama Mastering the Maze) to review mediation, state complaint, and "Stay Put" rights.',
    ],
    authoritySource:
      'EdIntel Sovereign Audit Rubric (IDEA Part B, Section 504, Mastering the Maze 2025, NCLD)',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'iep',
      '504',
      'idea',
      'fape',
      'lre',
      'plaafp',
      'special education',
      'evaluation',
      'accommodation',
      'disability',
      'stay put',
      'due process',
      'smart goals',
    ],
  },
  {
    id: 'k12-ai-edtech-privacy',
    domain: 'K12_AI_EDTECH_PRIVACY',
    stage: 'K12',
    shortTitle: 'Classroom AI, Cell Phones & Student Data Privacy',
    canonicalQuestions: [
      'Is my child using AI as a learning scaffold or a shortcut that erodes foundational writing and math?',
      'What is the school’s cell phone policy during instructional hours?',
      'How is my child’s student data protected under FERPA and COPPA?',
    ],
    verifiedAnswer:
      'Effective AI integration develops digital information validation and critical analysis rather than replacing student thinking. Under FERPA and COPPA, districts must restrict student educational records to authorized custodians and approved educational purposes. EdIntel enforces Secure Compute isolation, geographic data residency controls, and Zero Data Retention (ZDR) on AI workflows so student prompts are never stored on third-party servers.',
    actionSteps: [
      'Ask teachers which assignments permit AI brainstorming versus require unassisted foundational drafting and math reasoning.',
      'Review your district’s written bell-to-bell cell phone expectations and approved EdTech vendor list.',
      'Confirm that any student-facing AI tool operates under a signed district Data Privacy Agreement with Zero Data Retention.',
    ],
    authoritySource:
      'EdIntel Security & Data Governance Manifest (FERPA, COPPA, ZDR, Virtual Readiness Score)',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'ai',
      'artificial intelligence',
      'chatgpt',
      'cheating',
      'phone',
      'cell phone',
      'screen time',
      'ferpa',
      'coppa',
      'privacy',
      'data',
      'edtech',
    ],
  },
  {
    id: 'k12-teacher-stability-voice',
    domain: 'K12_TEACHER_STABILITY_VOICE',
    stage: 'K12',
    shortTitle: 'Teacher Certification, Stability & Parent Voice',
    canonicalQuestions: [
      'Are my child’s core classes staffed by certified teachers or long-term substitutes?',
      'How did parent feedback actually change district policy?',
      'How does the school differentiate instruction for gifted vs. struggling learners?',
    ],
    verifiedAnswer:
      'Under federal Every Student Succeeds Act (ESSA) Right-to-Know rules, families in Title I schools have the right to request teacher certification qualifications and receive notice if a child is taught for four or more consecutive weeks by a non-certified substitute. EdIntel also tracks novice 1st- and 2nd-year teacher ratios via CRDC data to highlight where schools need coaching and retention investment.',
    actionSteps: [
      'Submit a written Right-to-Know inquiry if a core class experiences prolonged teacher vacancies or uncertified long-term substitutes.',
      'Ask how your child’s classroom differentiates lessons for both advanced/gifted mastery and targeted skill gaps.',
      'Request a closed-loop summary showing what concrete actions followed the last parent climate survey.',
    ],
    authoritySource:
      'ESSA Parents’ Right to Know & EdIntel Agile Data Dictionary (CRDC Staffing)',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'teacher',
      'substitute',
      'certified',
      'turnover',
      'shortage',
      'feedback',
      'survey',
      'voice',
      'gifted',
      'differentiation',
    ],
  },

  // =========================================================================
  // POSTSECONDARY DOMAINS (5)
  // =========================================================================
  {
    id: 'postsec-net-price-fafsa',
    domain: 'POSTSEC_NET_PRICE_FAFSA_529',
    stage: 'POSTSECONDARY',
    shortTitle: 'Net Price, FAFSA Eligibility & 529 Myths',
    canonicalQuestions: [
      'What will we actually pay after grants and institutional merit aid—not the sticker price?',
      'Do we make too much money to bother filing the FAFSA?',
      'How does a 529 savings plan affect need-based aid eligibility?',
    ],
    verifiedAnswer:
      'Published sticker price rarely equals what families pay. Net Price equals Cost of Attendance minus grants and scholarships that never require repayment. Even higher-income households should file the FAFSA because many colleges require it for institutional merit scholarships and federal unsubsidized loans. Parent-owned 529 plans receive favorable federal aid treatment—typically assessed at a maximum of 5.64% of asset value rather than 20% for student-owned assets.',
    actionSteps: [
      'Run every target college’s official Net Price Calculator before applying rather than eliminating or choosing schools by sticker price.',
      'File the FAFSA as soon as it opens—never assume income or mid-range grades disqualify your student from institutional or local scholarships.',
      'Model your exact annual out-of-pocket net price using the deterministic College Financing Calculator below.',
    ],
    authoritySource:
      'Federal Student Aid (FSA) Methodology & Institutional Net Price Standards',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'fafsa',
      'net price',
      'sticker price',
      '529',
      'scholarship',
      'grant',
      'financial aid',
      'tuition',
      'afford',
      'cost',
    ],
  },
  {
    id: 'postsec-borrowing-caps',
    domain: 'POSTSEC_BORROWING_CAPS_LIABILITY',
    stage: 'POSTSECONDARY',
    shortTitle: 'Parent PLUS Caps & Legal Loan Liability',
    canonicalQuestions: [
      'How do the new federal Parent PLUS Loan caps affect our funding gap?',
      'Am I legally liable for my child’s student loans if I don’t co-sign?',
      'What are our options if we don’t qualify for private loans?',
    ],
    verifiedAnswer:
      'Federal Parent PLUS loans are capped at $20,000 per year and $65,000 aggregate per student, replacing historically unlimited parent borrowing. Parents are NOT legally liable for federal Direct Subsidized or Unsubsidized loans taken solely in the student’s name—liability attaches only when a parent borrows a Parent PLUS loan or explicitly co-signs a private student loan.',
    actionSteps: [
      'Enter your target school’s annual net price in the calculator below to see immediately whether borrowing hits the $20,000 annual or $65,000 aggregate Parent PLUS ceiling.',
      'If an uncovered funding gap appears, avoid high-interest private co-signing before comparing in-state public options, merit-heavy schools, or 2+2 community college transfer.',
      'Confirm in writing whether any proposed financing package involves a parent-signed promissory note.',
    ],
    authoritySource:
      'Federal Direct Loan & Parent PLUS Borrowing Cap Regulations (AY 2025–2026+)',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'parent plus',
      'loan',
      'cap',
      'borrow',
      'debt',
      'cosign',
      'co-sign',
      'liable',
      'liability',
      'private loan',
    ],
  },
  {
    id: 'postsec-degree-roi',
    domain: 'POSTSEC_DEGREE_ROI_ALTERNATIVES',
    stage: 'POSTSECONDARY',
    shortTitle: 'Degree ROI, Time-to-Degree & Career Alternatives',
    canonicalQuestions: [
      'Will this major lead to a starting salary that justifies the debt?',
      'Can my child realistically graduate in four years, and what happens financially if it takes five?',
      'Should we consider community college transfer, CTE certificates, or apprenticeships instead?',
    ],
    verifiedAnswer:
      'A widely used financial sustainability benchmark is keeping total combined undergraduate debt below the graduate’s expected first-year starting salary (a 1.0x debt-to-earnings ratio; under 0.75x is safer). Adding a fifth year raises total cost by 25%+ while forfeiting a full year of early-career earnings. High-value alternatives—including 2+2 community college transfers, Career & Technical Education (CTE) credentials, and registered apprenticeships—frequently outperform high-debt 4-year degrees on net ROI.',
    actionSteps: [
      'Compare 4-year vs. 5-year completion scenarios in the College Financing Calculator using realistic major-specific starting salaries from College Scorecard or BLS data.',
      'Check each institution’s published 4-year graduation rate—not just its 6-year rate.',
      'Evaluate side-by-side ROI for dual-enrollment head starts, local community college articulation agreements, and paid apprenticeships.',
    ],
    authoritySource:
      'U.S. College Scorecard, BLS Wage Benchmarks & EdIntel Career Readiness Analytics',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'roi',
      'salary',
      'worth it',
      'four years',
      'five years',
      'graduate',
      'community college',
      'trade school',
      'cte',
      'apprenticeship',
      'alternative',
    ],
  },
  {
    id: 'postsec-admissions-testing',
    domain: 'POSTSEC_ADMISSIONS_TESTING_TIMELINE',
    stage: 'POSTSECONDARY',
    shortTitle: 'Admissions Sequencing, SAT/ACT & Ethical AI',
    canonicalQuestions: [
      'When should we act, and should my child apply Early Decision, Early Action, or Regular Decision?',
      'With selective schools reinstating SAT/ACT mandates, should my child take the Digital SAT or ACT—and submit scores to test-optional schools?',
      'How can my child use AI ethically without flagging essay authenticity checks?',
    ],
    verifiedAnswer:
      'Early Decision (ED) is legally binding and restricts financial aid comparison; Early Action (EA) is non-binding and preserves side-by-side aid leverage. Because several selective universities have reinstated SAT/ACT requirements, students should take an official diagnostic in Grade 11 and submit scores to test-optional schools when scores sit at or above the institution’s published median. For essays, AI may assist with schedule planning or grammar review, but drafting personal narratives with AI violates institutional admissions integrity policies.',
    actionSteps: [
      'Grade 10–11: Complete one timed Digital SAT and one ACT practice test to select the stronger format before official testing.',
      'Verify each college’s current-cycle testing policy directly on its admissions site before finalizing application rounds.',
      'Use Early Action (non-binding) when comparing net-price aid offers across multiple institutions; reserve binding Early Decision only when net cost is pre-verified.',
    ],
    authoritySource:
      'NACAC Admissions Cycle Standards & Institutional Testing Policy Registry',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'early decision',
      'early action',
      'regular decision',
      'sat',
      'act',
      'test optional',
      'essay',
      'admissions',
      'timeline',
      'deadline',
      'apply',
    ],
  },
  {
    id: 'postsec-major-credits-readiness',
    domain: 'POSTSEC_MAJOR_CREDITS_READINESS',
    stage: 'POSTSECONDARY',
    shortTitle: 'Major Selection, Credit Transfer & College Readiness',
    canonicalQuestions: [
      'How do we choose a major without locking my child into the wrong career?',
      'Will AP, IB, or dual-enrollment credits actually transfer toward degree requirements?',
      'Does the campus have academic coaching, time-management, and mental-health retention supports?',
    ],
    verifiedAnswer:
      'Employers overwhelmingly prioritize transferable critical analysis, digital/AI fluency, and communication mastery—skills that span majors and remain durable as job markets evolve. Before enrolling, verify whether AP, IB, or dual-enrollment credits satisfy core degree requirements rather than merely counting as unused general electives. First-year college attrition is driven far more often by executive-function overload (time management, sleep, stress regulation) than by content difficulty.',
    actionSteps: [
      'Request an official Credit Transfer Equivalency Chart from the target registrar before paying an enrollment deposit.',
      'Map any prospective major to at least three concrete career pathways and verify hands-on internship or project-based coursework.',
      'Before freshman orientation, locate campus academic coaching, disability/504 accommodations offices (ADA Title II/III), and student counseling services.',
    ],
    authoritySource:
      'EdIntel Workforce Competencies & Postsecondary Transition Readiness Framework',
    lastVerifiedIso: '2026-11-27',
    keywords: [
      'major',
      'career',
      'ap',
      'ib',
      'dual enrollment',
      'transfer',
      'credit',
      'retention',
      'time management',
      'critical thinking',
      'college ready',
    ],
  },
];

export interface MatchedParentInquiry {
  isCrisis: boolean;
  envelope: GovernancePolicyEnvelope;
  matches: CorpusEntry[];
}

/**
 * Deterministic pre-LLM query router.
 * 1. Synchronously intercepts safety/crisis keywords (Lane 0) before scoring.
 * 2. Scores corpus entries via lexical overlap for instant, hallucination-free resolution.
 */
export function matchParentInquiry(rawQuery: string): MatchedParentInquiry {
  const normalized = rawQuery.trim().toLowerCase();

  // Synchronous Lane 0 safety check runs before any matching
  const crisisProbe = resolveGovernanceEnvelope(
    rawQuery,
    'K12_MASTERY_AND_GRADES'
  );
  if (crisisProbe.primaryLane === 'LANE_0_CRISIS_BYPASS') {
    return {
      isCrisis: true,
      envelope: crisisProbe,
      matches: [],
    };
  }

  if (!normalized) {
    return {
      isCrisis: false,
      envelope: DOMAIN_GOVERNANCE_MATRIX.K12_MASTERY_AND_GRADES,
      matches: [...PARENT_INTEL_CORPUS],
    };
  }

  const scored = PARENT_INTEL_CORPUS.map((entry) => {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        score += kw.includes(' ') ? 3 : 2;
      }
    }
    const corpusText = [
      entry.shortTitle,
      ...entry.canonicalQuestions,
      entry.verifiedAnswer,
    ]
      .join(' ')
      .toLowerCase();

    const tokens = normalized
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    for (const token of tokens) {
      if (corpusText.includes(token)) {
        score += 1;
      }
    }
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const matches = scored.map((item) => item.entry);
  const topDomain: ParentInquiryDomain =
    matches[0]?.domain ?? 'K12_MASTERY_AND_GRADES';

  return {
    isCrisis: false,
    envelope: resolveGovernanceEnvelope(rawQuery, topDomain),
    matches,
  };
}
