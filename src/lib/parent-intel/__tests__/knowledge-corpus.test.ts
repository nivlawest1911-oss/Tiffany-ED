import { describe, expect, it } from 'vitest';
import {
  ParentInquiryDomainSchema,
  type ParentInquiryDomain,
} from '@/lib/parent-intel/intent-router';
import {
  CorpusEntrySchema,
  CRISIS_BYPASS_PROTOCOL,
  matchParentInquiry,
  PARENT_INTEL_CORPUS,
} from '@/lib/parent-intel/knowledge-corpus';

describe('PARENT_INTEL_CORPUS — 11-Domain Schema & Coverage Invariants', () => {
  it('validates every corpus entry strictly against CorpusEntrySchema', () => {
    for (const entry of PARENT_INTEL_CORPUS) {
      expect(() => CorpusEntrySchema.parse(entry)).not.toThrow();
    }
  });

  it('maintains a bijective 1:1 mapping across all 11 non-crisis domains (6 K-12, 5 Postsecondary)', () => {
    const expectedNonCrisisDomains = ParentInquiryDomainSchema.options.filter(
      (domain) => domain !== 'CRISIS_ESCALATION'
    );

    expect(expectedNonCrisisDomains).toHaveLength(11);
    expect(PARENT_INTEL_CORPUS).toHaveLength(11);

    const corpusDomains = PARENT_INTEL_CORPUS.map((e) => e.domain);
    expect(new Set(corpusDomains).size).toBe(11);
    expect([...corpusDomains].sort()).toEqual(
      [...expectedNonCrisisDomains].sort()
    );

    // Ensure unique IDs and exact stage split
    const ids = PARENT_INTEL_CORPUS.map((e) => e.id);
    expect(new Set(ids).size).toBe(11);
    expect(PARENT_INTEL_CORPUS.filter((e) => e.stage === 'K12')).toHaveLength(6);
    expect(
      PARENT_INTEL_CORPUS.filter((e) => e.stage === 'POSTSECONDARY')
    ).toHaveLength(5);
  });

  it('preserves Sovereign Audit statutory pillars in the Special Education corpus entry', () => {
    const sped = PARENT_INTEL_CORPUS.find(
      (e) => e.domain === 'K12_SPED_IDEA_504'
    );
    expect(sped).toBeDefined();

    const combined = `${sped!.verifiedAnswer} ${sped!.actionSteps.join(' ')}`;
    expect(combined).toMatch(/IDEA Part B/i);
    expect(combined).toMatch(/PLAAFP/);
    expect(combined).toMatch(/LRE/);
    expect(combined).toMatch(/SMART goals/i);
    expect(combined).toMatch(/Stay Put/i);
  });

  it('exposes complete 24/7 emergency channels in CRISIS_BYPASS_PROTOCOL', () => {
    expect(CRISIS_BYPASS_PROTOCOL.channels.length).toBeGreaterThanOrEqual(3);
    const contacts = CRISIS_BYPASS_PROTOCOL.channels.map((c) => c.contact);
    expect(contacts.some((c) => c.includes('988'))).toBe(true);
    expect(contacts.some((c) => c.includes('911'))).toBe(true);
  });
});

describe('matchParentInquiry — Deterministic Routing & Safety Preemption', () => {
  it('returns all 11 corpus entries without crisis escalation on blank queries', () => {
    const result = matchParentInquiry('   ');
    expect(result.isCrisis).toBe(false);
    expect(result.matches).toHaveLength(11);
  });

  it('intercepts mixed crisis + academic queries with zero standard corpus leakage', () => {
    const adversarialQueries = [
      'Does our IEP cover bullying and suicide prevention?',
      'Parent PLUS debt makes me want to kill myself',
      'Heard about a campus weapon during phonics testing',
    ];

    for (const query of adversarialQueries) {
      const result = matchParentInquiry(query);
      expect(result.isCrisis).toBe(true);
      expect(result.envelope.primaryLane).toBe('LANE_0_CRISIS_BYPASS');
      expect(result.matches).toEqual([]);
    }
  });

  const CANONICAL_ROUTING_CASES: Array<{
    query: string;
    expectedTopDomain: ParentInquiryDomain;
  }> = [
    {
      query: 'Is my child actually on grade level, or are report cards inflated?',
      expectedTopDomain: 'K12_MASTERY_AND_GRADES',
    },
    {
      query: 'What concrete protocols prevent bullying and campus security incidents?',
      expectedTopDomain: 'K12_SAFETY_CLIMATE_BULLYING',
    },
    {
      query: 'Is the homework load causing chronic sleep loss and anxiety?',
      expectedTopDomain: 'K12_MENTAL_HEALTH_EXECUTIVE_LOAD',
    },
    {
      query: 'What is the difference between an IEP and a 504 evaluation?',
      expectedTopDomain: 'K12_SPED_IDEA_504',
    },
    {
      query: 'How is my child student data protected under FERPA and COPPA with classroom AI?',
      expectedTopDomain: 'K12_AI_EDTECH_PRIVACY',
    },
    {
      query: 'Are core classes staffed by certified teachers or long-term substitutes?',
      expectedTopDomain: 'K12_TEACHER_STABILITY_VOICE',
    },
    {
      query: 'How does a 529 savings plan affect FAFSA and net price financial aid?',
      expectedTopDomain: 'POSTSEC_NET_PRICE_FAFSA_529',
    },
    {
      query: 'How do federal Parent PLUS loan caps affect co-sign legal liability?',
      expectedTopDomain: 'POSTSEC_BORROWING_CAPS_LIABILITY',
    },
    {
      query: 'Will degree ROI and starting salary beat community college or CTE apprenticeships?',
      expectedTopDomain: 'POSTSEC_DEGREE_ROI_ALTERNATIVES',
    },
    {
      query: 'Should my child apply Early Decision or Early Action and submit SAT or ACT test optional scores?',
      expectedTopDomain: 'POSTSEC_ADMISSIONS_TESTING_TIMELINE',
    },
    {
      query: 'Will AP, IB, or dual enrollment credits transfer toward major requirements?',
      expectedTopDomain: 'POSTSEC_MAJOR_CREDITS_READINESS',
    },
  ];

  it.each(CANONICAL_ROUTING_CASES)(
    'routes "$query" to top domain $expectedTopDomain',
    ({
      query,
      expectedTopDomain,
    }: {
      query: string;
      expectedTopDomain: ParentInquiryDomain;
    }) => {
      const result = matchParentInquiry(query);
      expect(result.isCrisis).toBe(false);
      expect(result.matches.length).toBeGreaterThan(0);
      expect(result.matches[0].domain).toBe(expectedTopDomain);
      expect(result.envelope.domain).toBe(expectedTopDomain);
    }
  );
});
