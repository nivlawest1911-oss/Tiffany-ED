import { z } from 'zod';

export const LiteracyDomainSchema = z.enum([
  'phonics',
  'fluency',
  'comprehension',
]);

export type LiteracyDomain = z.infer<typeof LiteracyDomainSchema>;

export const LiteracyMetricsSchema = z.object({
  phonics: z.number().int().min(0).max(100),
  fluency: z.number().int().min(0).max(100),
  comprehension: z.number().int().min(0).max(100),
});

export type LiteracyMetrics = z.infer<typeof LiteracyMetricsSchema>;

export const ParentLiteracyStudentDTOSchema = z.object({
  /** Session-scoped opaque surrogate key; never expose raw SIS student IDs */
  opaqueId: z.string().uuid(),
  firstName: z.string().min(1).max(60),
  gradeLabel: z.string().min(1).max(24),
  statusBand: z.enum(['ON_TRACK', 'MAKING_PROGRESS']),
  metrics: LiteracyMetricsSchema,
  /** Day-granularity ISO date to prevent behavioral fingerprinting */
  snapshotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type ParentLiteracyStudentDTO = z.infer<
  typeof ParentLiteracyStudentDTOSchema
>;
