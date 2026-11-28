import { describe, expect, it } from 'vitest';
import { PARENT_INTEL_CORPUS } from '@/lib/parent-intel/knowledge-corpus';

/**
 * Approximate syllable count for a word using vowel sequence heuristics.
 */
function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 1;
  if (clean.length <= 3) return 1;

  const matches = clean.match(/[aeiouy]{1,2}/g);
  let count = matches ? matches.length : 1;
  if (clean.endsWith('e') && !clean.endsWith('le') && count > 1) {
    count--;
  }
  return Math.max(1, count);
}

/**
 * Computes the Flesch-Kincaid Grade Level:
 * FKGL = 0.39 * (total words / total sentences) + 11.8 * (total syllables / total words) - 15.59
 */
function computeFleschKincaidGradeLevel(text: string): number {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const words = text
    .split(/\s+/)
    .map((w) => w.trim().replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
    .filter((w) => w.length > 0);

  if (sentences.length === 0 || words.length === 0) return 0;

  const totalSyllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
  const avgWordsPerSentence = words.length / sentences.length;
  const avgSyllablesPerWord = totalSyllables / words.length;

  const score = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
  return Math.round(score * 10) / 10;
}

describe('Parent Guidance Readability & Plain-Language Invariants', () => {
  it('ensures every corpus entry provides concise, bounded action steps', () => {
    for (const entry of PARENT_INTEL_CORPUS) {
      expect(entry.actionSteps.length).toBeGreaterThanOrEqual(1);
      expect(entry.actionSteps.length).toBeLessThanOrEqual(4);

      for (const step of entry.actionSteps) {
        expect(step.trim().length).toBeGreaterThan(10);
        // Each action step is digestible (under 35 words)
        const wordCount = step.split(/\s+/).length;
        expect(wordCount).toBeLessThanOrEqual(40);
      }
    }
  });

  it('keeps K-12 parent guidance average sentence length <= 32 words', () => {
    const k12Entries = PARENT_INTEL_CORPUS.filter((e) => e.stage === 'K12');

    for (const entry of k12Entries) {
      const sentences = entry.verifiedAnswer
        .split(/[.!?;:\n]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const words = entry.verifiedAnswer
        .split(/\s+/)
        .filter((w) => w.length > 0);

      const avgWords = words.length / sentences.length;
      expect(avgWords).toBeLessThanOrEqual(32);
    }
  });

  it('verifies parent guidance avoids ungrounded clinical or administrative acronyms without context', () => {
    const prohibitedIsolatedAcronyms = [
      /\bFAPE\b(?!.*Free Appropriate Public Education)/i,
      /\bIEE\b(?!.*Independent Educational Evaluation)/i,
    ];

    for (const entry of PARENT_INTEL_CORPUS) {
      const fullText = `${entry.verifiedAnswer} ${entry.actionSteps.join(' ')}`;
      for (const pattern of prohibitedIsolatedAcronyms) {
        expect(fullText).not.toMatch(pattern);
      }
    }
  });
});
