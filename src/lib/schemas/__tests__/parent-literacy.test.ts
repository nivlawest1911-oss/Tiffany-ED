import { describe, expect, it } from 'vitest';
import {
  LiteracyDomainSchema,
  LiteracyMetricsSchema,
  ParentLiteracyStudentDTOSchema,
} from '@/lib/schemas/parent-literacy';

describe('Parent Literacy Schemas', () => {
  it('validates valid literacy domains and rejects unknown domains', () => {
    expect(LiteracyDomainSchema.parse('phonics')).toBe('phonics');
    expect(LiteracyDomainSchema.parse('fluency')).toBe('fluency');
    expect(LiteracyDomainSchema.parse('comprehension')).toBe('comprehension');
    expect(() => LiteracyDomainSchema.parse('math')).toThrow();
  });

  it('validates literacy metrics between 0 and 100', () => {
    const valid = { phonics: 85, fluency: 70, comprehension: 90 };
    expect(LiteracyMetricsSchema.parse(valid)).toEqual(valid);

    expect(() =>
      LiteracyMetricsSchema.parse({ phonics: -1, fluency: 70, comprehension: 90 })
    ).toThrow();
    expect(() =>
      LiteracyMetricsSchema.parse({ phonics: 101, fluency: 70, comprehension: 90 })
    ).toThrow();
  });

  it('validates a complete ParentLiteracyStudentDTO', () => {
    const validDTO = {
      opaqueId: '123e4567-e89b-42d3-a456-426614174000',
      firstName: 'Liam',
      gradeLabel: 'Grade 3',
      statusBand: 'ON_TRACK',
      metrics: {
        phonics: 84,
        fluency: 71,
        comprehension: 82,
      },
      snapshotDate: '2026-11-24',
    };

    expect(ParentLiteracyStudentDTOSchema.parse(validDTO)).toEqual(validDTO);

    // Rejects non-UUID
    expect(() =>
      ParentLiteracyStudentDTOSchema.parse({
        ...validDTO,
        opaqueId: 'not-a-uuid',
      })
    ).toThrow();

    // Rejects invalid snapshotDate format
    expect(() =>
      ParentLiteracyStudentDTOSchema.parse({
        ...validDTO,
        snapshotDate: '11/24/2026',
      })
    ).toThrow();
  });
});
