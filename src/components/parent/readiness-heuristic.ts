import type { LiteracyDomain, LiteracyMetrics } from '@/lib/schemas/parent-literacy';

export type ReadinessLevel = 0 | 1 | 2;

export interface EphemeralReadinessState {
  rest: ReadinessLevel;  // 0: Tired / late night, 1: Okay, 2: Well-rested
  focus: ReadinessLevel; // 0: Scattered, 1: Steady, 2: Ready
  calm: ReadinessLevel;  // 0: Frustrated / wound up, 1: Neutral, 2: Calm
}

export type PracticeMode = 'STANDARD' | 'SCAFFOLDED' | 'REST_PIVOT';

export interface ModulatedPracticePlan {
  mode: PracticeMode;
  compositeScore: number;
  badgeLabel: string;
  durationCapMinutes: number;
  activityTitle: string;
  instructions: string;
  stopRule: string;
}

export const DEFAULT_READINESS_STATE: EphemeralReadinessState = {
  rest: 2,
  focus: 2,
  calm: 2,
};

export function findPriorityDomain(metrics: LiteracyMetrics): {
  domain: LiteracyDomain;
  score: number;
} {
  const entries: Array<[LiteracyDomain, number]> = [
    ['phonics', metrics.phonics],
    ['fluency', metrics.fluency],
    ['comprehension', metrics.comprehension],
  ];

  entries.sort((a, b) => a[1] - b[1]);
  return { domain: entries[0][0], score: entries[0][1] };
}

const DOMAIN_ACTIONS: Record<
  LiteracyDomain,
  {
    standard: { title: string; instructions: string; stopRule: string };
    scaffolded: { title: string; instructions: string; stopRule: string };
  }
> = {
  phonics: {
    standard: {
      title: 'Word-Part Detective',
      instructions:
        'Pick 3 tricky words from tonight’s book. Clap the syllables together and blend the sounds out loud.',
      stopRule: 'Stop after 3 words or 8 minutes—whichever comes first.',
    },
    scaffolded: {
      title: 'Shared Sound-Out (Low Pressure)',
      instructions:
        'You read the page aloud and pause on just 2 short words for your child to sound out with you.',
      stopRule: 'Stop after 2 words and praise the effort. No extra drills.',
    },
  },
  fluency: {
    standard: {
      title: 'Punctuation Stoplights',
      instructions:
        'Read one short paragraph together. Treat periods like red lights (full pause) and commas like yellow lights (quick breath).',
      stopRule: 'Stop after 2 short paragraphs or 10 minutes max.',
    },
    scaffolded: {
      title: 'Echo Reading',
      instructions:
        'Read one sentence aloud with smooth expression, then let your child echo the exact same sentence back.',
      stopRule: 'Stop after 3 sentences on a positive note. No timer.',
    },
  },
  comprehension: {
    standard: {
      title: 'The Two-Sentence Retell',
      instructions:
        'After reading one page, ask: "What happened first, and what happened next?"',
      stopRule:
        'Stop as soon as your child shares two sentences. No quiz questions.',
    },
    scaffolded: {
      title: 'Picture Walk & Wonder',
      instructions:
        'Look at one illustration together and trade one quick guess about how a character feels.',
      stopRule: 'Stop after one shared guess. Keep it conversational.',
    },
  },
};

/**
 * Pure deterministic heuristic.
 * Clinical hard-override: acute sleep depletion (rest === 0) forces REST_PIVOT
 * to protect hippocampal-neocortical memory consolidation and prevent literacy anxiety.
 */
export function deriveModulatedPractice(
  domain: LiteracyDomain,
  readiness: EphemeralReadinessState
): ModulatedPracticePlan {
  const compositeScore = readiness.rest + readiness.focus + readiness.calm;

  if (readiness.rest === 0 || compositeScore <= 2) {
    return {
      mode: 'REST_PIVOT',
      compositeScore,
      badgeLabel: 'Rest-First Pivot',
      durationCapMinutes: 2,
      activityTitle: 'Cozy Shared Read-Aloud',
      instructions:
        'Skip skill practice tonight. Dim the lights and read aloud for 2 minutes while your child relaxes. Rest helps the brain lock in what they learned at school today.',
      stopRule:
        'Do not ask comprehension or sounding-out questions tonight. Prioritize sleep.',
    };
  }

  if (compositeScore <= 4) {
    const plan = DOMAIN_ACTIONS[domain].scaffolded;
    return {
      mode: 'SCAFFOLDED',
      compositeScore,
      badgeLabel: 'Light Co-Practice',
      durationCapMinutes: 5,
      activityTitle: plan.title,
      instructions: plan.instructions,
      stopRule: plan.stopRule,
    };
  }

  const plan = DOMAIN_ACTIONS[domain].standard;
  return {
    mode: 'STANDARD',
    compositeScore,
    badgeLabel: 'Targeted Practice',
    durationCapMinutes: 10,
    activityTitle: plan.title,
    instructions: plan.instructions,
    stopRule: plan.stopRule,
  };
}
