import { describe, expect, it } from 'vitest';
import {
  DEFAULT_READINESS_STATE,
  deriveModulatedPractice,
  findPriorityDomain,
  type EphemeralReadinessState,
} from '@/components/parent/readiness-heuristic';

describe('readiness-heuristic — Neurobehavioral State Machine', () => {
  describe('findPriorityDomain', () => {
    it('correctly identifies lowest skill domain', () => {
      // Liam: Fluency lowest
      const liam = findPriorityDomain({
        phonics: 82,
        fluency: 71,
        comprehension: 76,
      });
      expect(liam).toEqual({ domain: 'fluency', score: 71 });

      // Sophia: Phonics lowest
      const sophia = findPriorityDomain({
        phonics: 68,
        fluency: 74,
        comprehension: 72,
      });
      expect(sophia).toEqual({ domain: 'phonics', score: 68 });

      // Comprehension lowest
      const compLowest = findPriorityDomain({
        phonics: 85,
        fluency: 80,
        comprehension: 65,
      });
      expect(compLowest).toEqual({ domain: 'comprehension', score: 65 });
    });
  });

  describe('deriveModulatedPractice', () => {
    it('triggers REST_PIVOT on acute sleep depletion (rest === 0) regardless of focus or calm', () => {
      const restZeroState: EphemeralReadinessState = {
        rest: 0,
        focus: 2,
        calm: 2,
      };

      const result = deriveModulatedPractice('phonics', restZeroState);
      expect(result.mode).toBe('REST_PIVOT');
      expect(result.durationCapMinutes).toBe(2);
      expect(result.badgeLabel).toBe('Rest-First Pivot');
      expect(result.activityTitle).toBe('Cozy Shared Read-Aloud');
      expect(result.instructions).toContain('Skip skill practice tonight');
    });

    it('triggers REST_PIVOT when composite score <= 2 even if rest > 0', () => {
      const exhaustedState: EphemeralReadinessState = {
        rest: 1,
        focus: 0,
        calm: 1,
      };

      const result = deriveModulatedPractice('fluency', exhaustedState);
      expect(result.mode).toBe('REST_PIVOT');
      expect(result.compositeScore).toBe(2);
      expect(result.durationCapMinutes).toBe(2);
    });

    it('triggers SCAFFOLDED when composite score is between 3 and 4', () => {
      const scaffoldedState1: EphemeralReadinessState = {
        rest: 1,
        focus: 1,
        calm: 1,
      }; // composite = 3

      const result1 = deriveModulatedPractice('phonics', scaffoldedState1);
      expect(result1.mode).toBe('SCAFFOLDED');
      expect(result1.compositeScore).toBe(3);
      expect(result1.durationCapMinutes).toBe(5);
      expect(result1.badgeLabel).toBe('Light Co-Practice');
      expect(result1.activityTitle).toBe('Shared Sound-Out (Low Pressure)');

      const scaffoldedState2: EphemeralReadinessState = {
        rest: 2,
        focus: 1,
        calm: 1,
      }; // composite = 4
      const result2 = deriveModulatedPractice('fluency', scaffoldedState2);
      expect(result2.mode).toBe('SCAFFOLDED');
      expect(result2.compositeScore).toBe(4);
      expect(result2.activityTitle).toBe('Echo Reading');

      const scaffoldedState3: EphemeralReadinessState = {
        rest: 1,
        focus: 2,
        calm: 1,
      }; // composite = 4
      const result3 = deriveModulatedPractice('comprehension', scaffoldedState3);
      expect(result3.mode).toBe('SCAFFOLDED');
      expect(result3.activityTitle).toBe('Picture Walk & Wonder');
    });

    it('triggers STANDARD when composite score is >= 5', () => {
      const standardState1: EphemeralReadinessState = {
        rest: 2,
        focus: 2,
        calm: 1,
      }; // composite = 5

      const result1 = deriveModulatedPractice('phonics', standardState1);
      expect(result1.mode).toBe('STANDARD');
      expect(result1.compositeScore).toBe(5);
      expect(result1.durationCapMinutes).toBe(10);
      expect(result1.badgeLabel).toBe('Targeted Practice');
      expect(result1.activityTitle).toBe('Word-Part Detective');

      const defaultResult = deriveModulatedPractice(
        'fluency',
        DEFAULT_READINESS_STATE
      ); // composite = 6
      expect(defaultResult.mode).toBe('STANDARD');
      expect(defaultResult.compositeScore).toBe(6);
      expect(defaultResult.durationCapMinutes).toBe(10);
      expect(defaultResult.activityTitle).toBe('Punctuation Stoplights');

      const compResult = deriveModulatedPractice(
        'comprehension',
        DEFAULT_READINESS_STATE
      );
      expect(compResult.mode).toBe('STANDARD');
      expect(compResult.activityTitle).toBe('The Two-Sentence Retell');
    });
  });
});
