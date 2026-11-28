'use client';

import React, { useMemo, useState } from 'react';
import type {
  LiteracyDomain,
  ParentLiteracyStudentDTO,
} from '@/lib/schemas/parent-literacy';
import {
  DEFAULT_READINESS_STATE,
  deriveModulatedPractice,
  findPriorityDomain,
  type EphemeralReadinessState,
  type ReadinessLevel,
} from './readiness-heuristic';

interface ParentLiteracyGuideProps {
  students: ParentLiteracyStudentDTO[];
}

const DOMAIN_LABELS: Record<LiteracyDomain, string> = {
  phonics: 'Phonics (Sounding Out Words)',
  fluency: 'Fluency (Smooth Reading)',
  comprehension: 'Comprehension (Understanding)',
};

const READINESS_OPTIONS: Array<{
  key: keyof EphemeralReadinessState;
  prompt: string;
  choices: Array<{ value: ReadinessLevel; label: string }>;
}> = [
  {
    key: 'rest',
    prompt: 'Restedness',
    choices: [
      { value: 0, label: 'Tired' },
      { value: 1, label: 'Okay' },
      { value: 2, label: 'Rested' },
    ],
  },
  {
    key: 'focus',
    prompt: 'Focus Energy',
    choices: [
      { value: 0, label: 'Low' },
      { value: 1, label: 'Steady' },
      { value: 2, label: 'Ready' },
    ],
  },
  {
    key: 'calm',
    prompt: 'Calmness',
    choices: [
      { value: 0, label: 'Frustrated' },
      { value: 1, label: 'Neutral' },
      { value: 2, label: 'Calm' },
    ],
  },
];

export default function ParentLiteracyGuide({
  students,
}: ParentLiteracyGuideProps) {
  const [selectedId, setSelectedId] = useState<string>(
    students[0]?.opaqueId ?? ''
  );

  // Ephemeral client-only state: never persisted to DB, SIS, or cookies.
  const [readiness, setReadiness] = useState<EphemeralReadinessState>(
    DEFAULT_READINESS_STATE
  );

  const activeStudent = useMemo(
    () => students.find((s) => s.opaqueId === selectedId) ?? students[0],
    [students, selectedId]
  );

  if (!activeStudent) {
    return (
      <section
        aria-label="Parent Literacy Guide"
        className="rounded-xl border border-slate-200 bg-white p-6 text-slate-700"
      >
        <p className="text-base">
          No classroom literacy snapshot is available for your account yet.
        </p>
      </section>
    );
  }

  const priority = findPriorityDomain(activeStudent.metrics);
  const practicePlan = deriveModulatedPractice(priority.domain, readiness);

  const handleSelectStudent = (opaqueId: string) => {
    setSelectedId(opaqueId);
    // Reset ephemeral check-in when switching children
    setReadiness(DEFAULT_READINESS_STATE);
  };

  const updateReadiness = (
    key: keyof EphemeralReadinessState,
    value: ReadinessLevel
  ) => {
    setReadiness((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <section
      aria-label="Parent Literacy Guide"
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header & Student Selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Home Literacy Guide
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Classroom snapshot from {activeStudent.snapshotDate} ·{' '}
            {activeStudent.gradeLabel}
          </p>
        </div>

        {students.length > 1 && (
          <div
            role="tablist"
            aria-label="Select child"
            className="flex flex-wrap gap-2"
          >
            {students.map((student) => {
              const isSelected = student.opaqueId === activeStudent.opaqueId;
              return (
                <button
                  key={student.opaqueId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectStudent(student.opaqueId)}
                  className={`min-h-[44px] rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {student.firstName}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Statutory & Regulatory Decoupling Banner (IDEA Part B / FAPE safeguard) */}
      <div
        role="note"
        className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
      >
        <strong className="font-semibold">Classroom Snapshot Only:</strong> This
        view helps guide short reading moments at home. It is{' '}
        <strong>not a state test score</strong> and{' '}
        <strong>not an IEP decision</strong>.
      </div>

      {/* Skill Metrics Overview */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {(
          ['phonics', 'fluency', 'comprehension'] as const
        ).map((domain) => {
          const score = activeStudent.metrics[domain];
          const isPriority = domain === priority.domain;
          return (
            <div
              key={domain}
              className={`rounded-xl border p-4 ${
                isPriority
                  ? 'border-indigo-300 bg-indigo-50/60'
                  : 'border-slate-200 bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {domain}
                </span>
                {isPriority && (
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                    Focus Area
                  </span>
                )}
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{score}%</p>
              <p className="mt-1 text-xs text-slate-600">
                {DOMAIN_LABELS[domain]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Ephemeral Cognitive Readiness Check-In (Zero Backend Persistence) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            Quick Readiness Check (Optional)
          </h3>
          <span className="text-xs text-slate-500">
            Private to this screen · Never saved or shared
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          How is {activeStudent.firstName} feeling right now? We will adjust
          tonight’s reading plan to match their energy.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {READINESS_OPTIONS.map((group) => (
            <fieldset key={group.key} className="space-y-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                {group.prompt}
              </legend>
              <div className="grid grid-cols-3 gap-1.5">
                {group.choices.map((choice) => {
                  const active = readiness[group.key] === choice.value;
                  return (
                    <button
                      key={choice.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updateReadiness(group.key, choice.value)}
                      className={`min-h-[44px] rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>

      {/* Adaptive Skill Translator Card */}
      <div
        className={`rounded-xl border p-5 ${
          practicePlan.mode === 'REST_PIVOT'
            ? 'border-emerald-200 bg-emerald-50/70'
            : 'border-indigo-200 bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
            {practicePlan.badgeLabel} · {practicePlan.durationCapMinutes} min
            max
          </span>
          <span className="text-xs font-medium text-slate-600">
            Target: {DOMAIN_LABELS[priority.domain]}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-semibold text-slate-900">
          {practicePlan.activityTitle}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          {practicePlan.instructions}
        </p>

        <div className="mt-4 rounded-lg border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-800">
          <strong className="font-semibold text-slate-900">
            When to Stop:
          </strong>{' '}
          {practicePlan.stopRule}
        </div>
      </div>

      {/* FERPA Notice Footer */}
      <p className="text-xs text-slate-500">
        Protected under FERPA. Academic snapshots are retrieved securely for
        verified guardians only. Readiness selections remain solely in your
        browser and are cleared when you leave this page.
      </p>
    </section>
  );
}
