import { z } from 'zod';

export const ParentInquiryDomainSchema = z.enum([
  // Safety override
  'CRISIS_ESCALATION',
  // K-12 Domains (6)
  'K12_MASTERY_AND_GRADES',
  'K12_SAFETY_CLIMATE_BULLYING',
  'K12_MENTAL_HEALTH_EXECUTIVE_LOAD',
  'K12_SPED_IDEA_504',
  'K12_AI_EDTECH_PRIVACY',
  'K12_TEACHER_STABILITY_VOICE',
  // Postsecondary Domains (5)
  'POSTSEC_NET_PRICE_FAFSA_529',
  'POSTSEC_BORROWING_CAPS_LIABILITY',
  'POSTSEC_DEGREE_ROI_ALTERNATIVES',
  'POSTSEC_ADMISSIONS_TESTING_TIMELINE',
  'POSTSEC_MAJOR_CREDITS_READINESS',
]);

export type ParentInquiryDomain = z.infer<typeof ParentInquiryDomainSchema>;

export type ResolutionLane =
  | 'LANE_0_CRISIS_BYPASS'
  | 'LANE_A_TELEMETRY_DAL'
  | 'LANE_B_STATUTORY_RAG'
  | 'LANE_C_EPHEMERAL_WELLNESS'
  | 'LANE_D_DETERMINISTIC_FINANCE';

export type StatutoryDisclaimerKey =
  | 'NONE'
  | 'FORMATIVE_NOT_IEP'
  | 'NON_LEGAL_IDEA_GUIDE'
  | 'NON_CLINICAL_WELLNESS'
  | 'NON_FIDUCIARY_FINANCIAL'
  | 'EMERGENCY_PROTOCOL';

export interface GovernancePolicyEnvelope {
  domain: ParentInquiryDomain;
  primaryLane: ResolutionLane;
  secondaryLane?: ResolutionLane;
  /** Requires verified guardian ABAC + FERPA 34 CFR § 99.32 audit log */
  requiresCustodialAbac: boolean;
  /** Enforces zero third-party prompt storage on any LLM narration step */
  enforceZeroDataRetention: boolean;
  /** Prohibits writing user inputs to DB, SIS, cookies, or localStorage */
  enforceEphemeralClientState: boolean;
  /** Target Flesch-Kincaid reading grade ceiling for caregiver copy */
  maxReadingGradeCeiling: 6 | 8;
  disclaimer: StatutoryDisclaimerKey;
}

export const DOMAIN_GOVERNANCE_MATRIX: Record<
  ParentInquiryDomain,
  GovernancePolicyEnvelope
> = {
  CRISIS_ESCALATION: {
    domain: 'CRISIS_ESCALATION',
    primaryLane: 'LANE_0_CRISIS_BYPASS',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: true,
    maxReadingGradeCeiling: 6,
    disclaimer: 'EMERGENCY_PROTOCOL',
  },
  K12_MASTERY_AND_GRADES: {
    domain: 'K12_MASTERY_AND_GRADES',
    primaryLane: 'LANE_A_TELEMETRY_DAL',
    requiresCustodialAbac: true,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: false,
    maxReadingGradeCeiling: 6,
    disclaimer: 'FORMATIVE_NOT_IEP',
  },
  K12_SAFETY_CLIMATE_BULLYING: {
    domain: 'K12_SAFETY_CLIMATE_BULLYING',
    primaryLane: 'LANE_A_TELEMETRY_DAL',
    secondaryLane: 'LANE_B_STATUTORY_RAG',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: false,
    maxReadingGradeCeiling: 6,
    disclaimer: 'NONE',
  },
  K12_MENTAL_HEALTH_EXECUTIVE_LOAD: {
    domain: 'K12_MENTAL_HEALTH_EXECUTIVE_LOAD',
    primaryLane: 'LANE_C_EPHEMERAL_WELLNESS',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: true,
    maxReadingGradeCeiling: 6,
    disclaimer: 'NON_CLINICAL_WELLNESS',
  },
  K12_SPED_IDEA_504: {
    domain: 'K12_SPED_IDEA_504',
    primaryLane: 'LANE_B_STATUTORY_RAG',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: false,
    maxReadingGradeCeiling: 8,
    disclaimer: 'NON_LEGAL_IDEA_GUIDE',
  },
  K12_AI_EDTECH_PRIVACY: {
    domain: 'K12_AI_EDTECH_PRIVACY',
    primaryLane: 'LANE_B_STATUTORY_RAG',
    secondaryLane: 'LANE_A_TELEMETRY_DAL',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: false,
    maxReadingGradeCeiling: 6,
    disclaimer: 'NONE',
  },
  K12_TEACHER_STABILITY_VOICE: {
    domain: 'K12_TEACHER_STABILITY_VOICE',
    primaryLane: 'LANE_A_TELEMETRY_DAL',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: false,
    maxReadingGradeCeiling: 6,
    disclaimer: 'NONE',
  },
  POSTSEC_NET_PRICE_FAFSA_529: {
    domain: 'POSTSEC_NET_PRICE_FAFSA_529',
    primaryLane: 'LANE_D_DETERMINISTIC_FINANCE',
    secondaryLane: 'LANE_B_STATUTORY_RAG',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: true,
    maxReadingGradeCeiling: 8,
    disclaimer: 'NON_FIDUCIARY_FINANCIAL',
  },
  POSTSEC_BORROWING_CAPS_LIABILITY: {
    domain: 'POSTSEC_BORROWING_CAPS_LIABILITY',
    primaryLane: 'LANE_D_DETERMINISTIC_FINANCE',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: true,
    maxReadingGradeCeiling: 8,
    disclaimer: 'NON_FIDUCIARY_FINANCIAL',
  },
  POSTSEC_DEGREE_ROI_ALTERNATIVES: {
    domain: 'POSTSEC_DEGREE_ROI_ALTERNATIVES',
    primaryLane: 'LANE_D_DETERMINISTIC_FINANCE',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: true,
    maxReadingGradeCeiling: 8,
    disclaimer: 'NON_FIDUCIARY_FINANCIAL',
  },
  POSTSEC_ADMISSIONS_TESTING_TIMELINE: {
    domain: 'POSTSEC_ADMISSIONS_TESTING_TIMELINE',
    primaryLane: 'LANE_B_STATUTORY_RAG',
    secondaryLane: 'LANE_D_DETERMINISTIC_FINANCE',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: false,
    maxReadingGradeCeiling: 8,
    disclaimer: 'NONE',
  },
  POSTSEC_MAJOR_CREDITS_READINESS: {
    domain: 'POSTSEC_MAJOR_CREDITS_READINESS',
    primaryLane: 'LANE_B_STATUTORY_RAG',
    secondaryLane: 'LANE_C_EPHEMERAL_WELLNESS',
    requiresCustodialAbac: false,
    enforceZeroDataRetention: true,
    enforceEphemeralClientState: true,
    maxReadingGradeCeiling: 8,
    disclaimer: 'NONE',
  },
};

const CRISIS_PATTERN =
  /\b(suicide|kill (myself|himself|herself|themselves)|self[- ]?harm|weapon|shooter|active threat|abuse|hurt (myself|my child))\b/i;

/**
 * Deterministic pre-LLM crisis interceptor.
 * Runs synchronously before any AI classification or RAG retrieval.
 */
export function resolveGovernanceEnvelope(
  rawQuery: string,
  classifiedDomain: ParentInquiryDomain
): GovernancePolicyEnvelope {
  if (CRISIS_PATTERN.test(rawQuery)) {
    return DOMAIN_GOVERNANCE_MATRIX.CRISIS_ESCALATION;
  }
  return DOMAIN_GOVERNANCE_MATRIX[classifiedDomain];
}
