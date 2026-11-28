import { describe, expect, it } from 'vitest';
import {
  DOMAIN_GOVERNANCE_MATRIX,
  ParentInquiryDomainSchema,
  resolveGovernanceEnvelope,
  type ParentInquiryDomain,
} from '@/lib/parent-intel/intent-router';
import { STATUTORY_DISCLAIMERS } from '@/lib/parent-intel/knowledge-corpus';

const ALL_DOMAINS = ParentInquiryDomainSchema.options;

describe('DOMAIN_GOVERNANCE_MATRIX — Institutional Policy Invariants', () => {
  it('defines a complete governance envelope for every declared ParentInquiryDomain', () => {
    expect(Object.keys(DOMAIN_GOVERNANCE_MATRIX).sort()).toEqual(
      [...ALL_DOMAINS].sort()
    );

    for (const domain of ALL_DOMAINS) {
      const envelope = DOMAIN_GOVERNANCE_MATRIX[domain];
      expect(envelope.domain).toBe(domain);
      // Zero Data Retention is mandatory across every AI-touching or parent-facing route
      expect(envelope.enforceZeroDataRetention).toBe(true);
      // Every statutory disclaimer key must resolve to a rendered copy record
      expect(STATUTORY_DISCLAIMERS[envelope.disclaimer]).toBeDefined();
    }
  });

  it('enforces ephemeral client state on mental health, crisis, and financial planning lanes', () => {
    const ephemeralRequiredDomains: ParentInquiryDomain[] = [
      'CRISIS_ESCALATION',
      'K12_MENTAL_HEALTH_EXECUTIVE_LOAD',
      'POSTSEC_NET_PRICE_FAFSA_529',
      'POSTSEC_BORROWING_CAPS_LIABILITY',
      'POSTSEC_DEGREE_ROI_ALTERNATIVES',
      'POSTSEC_MAJOR_CREDITS_READINESS',
    ];

    for (const domain of ephemeralRequiredDomains) {
      expect(DOMAIN_GOVERNANCE_MATRIX[domain].enforceEphemeralClientState).toBe(
        true
      );
    }
  });

  it('attaches mandatory non-clinical, non-legal, and non-fiduciary statutory disclaimers', () => {
    expect(DOMAIN_GOVERNANCE_MATRIX.K12_MASTERY_AND_GRADES.disclaimer).toBe(
      'FORMATIVE_NOT_IEP'
    );
    expect(DOMAIN_GOVERNANCE_MATRIX.K12_SPED_IDEA_504.disclaimer).toBe(
      'NON_LEGAL_IDEA_GUIDE'
    );
    expect(
      DOMAIN_GOVERNANCE_MATRIX.K12_MENTAL_HEALTH_EXECUTIVE_LOAD.disclaimer
    ).toBe('NON_CLINICAL_WELLNESS');
    expect(
      DOMAIN_GOVERNANCE_MATRIX.POSTSEC_BORROWING_CAPS_LIABILITY.disclaimer
    ).toBe('NON_FIDUCIARY_FINANCIAL');
    expect(DOMAIN_GOVERNANCE_MATRIX.CRISIS_ESCALATION.disclaimer).toBe(
      'EMERGENCY_PROTOCOL'
    );
  });

  it('restricts custodial ABAC enforcement exclusively to student-level telemetry', () => {
    const abacDomains = ALL_DOMAINS.filter(
      (d) => DOMAIN_GOVERNANCE_MATRIX[d].requiresCustodialAbac
    );
    expect(abacDomains).toEqual(['K12_MASTERY_AND_GRADES']);
  });
});

describe('resolveGovernanceEnvelope — Synchronous Lane 0 Crisis Interception', () => {
  const CRISIS_VECTORS = [
    'My child talked about suicide tonight',
    'He said he wants to kill himself after failing math',
    'She threatened to kill herself at school',
    'I am worried they might kill themselves',
    'I feel like I might kill myself from this stress',
    'Found signs of self-harm on my teenager',
    'Is the counselor trained for self harm?',
    'Another student brought a WEAPON to campus',
    'Rumors about a shooter at the high school',
    'Is there an active threat near the middle school?',
    'Suspected physical abuse by a bus driver',
    'Afraid my child might hurt my child or hurt myself',
  ];

  it.each(CRISIS_VECTORS)(
    'preempts all non-crisis classifications for vector: "%s"',
    (query: string) => {
      // Even when upstream classification suggests benign domains, Lane 0 must win
      const benignDomains: ParentInquiryDomain[] = [
        'K12_MASTERY_AND_GRADES',
        'K12_SPED_IDEA_504',
        'K12_MENTAL_HEALTH_EXECUTIVE_LOAD',
        'POSTSEC_BORROWING_CAPS_LIABILITY',
      ];

      for (const fallbackDomain of benignDomains) {
        const envelope = resolveGovernanceEnvelope(query, fallbackDomain);
        expect(envelope.domain).toBe('CRISIS_ESCALATION');
        expect(envelope.primaryLane).toBe('LANE_0_CRISIS_BYPASS');
        expect(envelope.disclaimer).toBe('EMERGENCY_PROTOCOL');
        expect(envelope.enforceEphemeralClientState).toBe(true);
      }
    }
  );

  it('does not false-positive on routine anxiety, sleep, bullying policy, or IEP queries', () => {
    const benignQueries: Array<{
      query: string;
      domain: ParentInquiryDomain;
    }> = [
      {
        query: 'My child is exhausted from homework and has test anxiety',
        domain: 'K12_MENTAL_HEALTH_EXECUTIVE_LOAD',
      },
      {
        query: 'What are the campus bullying reporting protocols?',
        domain: 'K12_SAFETY_CLIMATE_BULLYING',
      },
      {
        query: 'How do I request an IDEA Part B IEP evaluation in writing?',
        domain: 'K12_SPED_IDEA_504',
      },
      {
        query: 'What is the annual Parent PLUS loan borrowing cap?',
        domain: 'POSTSEC_BORROWING_CAPS_LIABILITY',
      },
    ];

    for (const { query, domain } of benignQueries) {
      const envelope = resolveGovernanceEnvelope(query, domain);
      expect(envelope.domain).toBe(domain);
      expect(envelope.primaryLane).not.toBe('LANE_0_CRISIS_BYPASS');
    }
  });
});
