'use client';

import React, { useMemo, useState } from 'react';
import type { ParentLiteracyStudentDTO } from '@/lib/schemas/parent-literacy';
import ParentLiteracyGuide from '@/components/parent/ParentLiteracyGuide';
import PostsecondaryFinanceCalculator from '@/components/parent/PostsecondaryFinanceCalculator';
import {
  DOMAIN_GOVERNANCE_MATRIX,
  type ParentInquiryDomain,
} from '@/lib/parent-intel/intent-router';
import {
  CRISIS_BYPASS_PROTOCOL,
  matchParentInquiry,
  PARENT_INTEL_CORPUS,
  STATUTORY_DISCLAIMERS,
  type CorpusEntry,
} from '@/lib/parent-intel/knowledge-corpus';

interface ParentIntelHubProps {
  students: ParentLiteracyStudentDTO[];
}

type HubTab = 'LITERACY' | 'K12_ANSWERS' | 'POSTSECONDARY_ANSWERS';

export default function ParentIntelHub({ students }: ParentIntelHubProps) {
  const [activeTab, setActiveTab] = useState<HubTab>('LITERACY');
  const [query, setQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string>(
    PARENT_INTEL_CORPUS[0]?.id ?? ''
  );

  // Synchronous deterministic routing + Lane 0 crisis check
  const searchResult = useMemo(() => matchParentInquiry(query), [query]);

  const k12Entries = useMemo(
    () => PARENT_INTEL_CORPUS.filter((e) => e.stage === 'K12'),
    []
  );

  const postsecEntries = useMemo(
    () => PARENT_INTEL_CORPUS.filter((e) => e.stage === 'POSTSECONDARY'),
    []
  );

  const visibleCorpusEntries: CorpusEntry[] = useMemo(() => {
    if (query.trim().length > 0) {
      return searchResult.matches;
    }
    return activeTab === 'POSTSECONDARY_ANSWERS' ? postsecEntries : k12Entries;
  }, [query, searchResult.matches, activeTab, k12Entries, postsecEntries]);

  const renderDomainCard = (entry: CorpusEntry) => {
    const isExpanded = expandedId === entry.id || query.trim().length > 0;
    const policy = DOMAIN_GOVERNANCE_MATRIX[entry.domain];
    const disclaimer = STATUTORY_DISCLAIMERS[policy.disclaimer];

    return (
      <article
        key={entry.id}
        className="rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() =>
            setExpandedId((prev) => (prev === entry.id ? '' : entry.id))
          }
          className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                {entry.stage === 'K12' ? 'K–12' : 'Postsecondary'}
              </span>
              <span className="text-xs text-slate-500">
                Verified {entry.lastVerifiedIso}
              </span>
            </div>
            <h3 className="mt-1 text-base font-semibold text-slate-900">
              {entry.shortTitle}
            </h3>
          </div>
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-700"
          >
            {isExpanded ? '−' : '+'}
          </span>
        </button>

        {isExpanded && (
          <div className="space-y-4 border-t border-slate-200 px-5 py-4">
            {/* Mandatory Domain Disclaimer */}
            {policy.disclaimer !== 'NONE' && (
              <div
                role="note"
                className={`rounded-xl border px-4 py-3 text-xs ${
                  disclaimer.tone === 'amber'
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                <strong className="font-semibold">{disclaimer.title}:</strong>{' '}
                {disclaimer.body}
              </div>
            )}

            {/* Verbatim Parent Questions Answered */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Questions Parents Ask Most
              </h4>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm italic text-slate-700">
                {entry.canonicalQuestions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>

            {/* Verified Plain-Language Answer */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                EdIntel Verified Answer
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {entry.verifiedAnswer}
              </p>
            </div>

            {/* Actionable Caregiver Steps */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-indigo-900">
                Concrete Next Steps
              </h4>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-800">
                {entry.actionSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <p className="text-xs text-slate-500">
              <strong>Grounding Authority:</strong> {entry.authoritySource}
            </p>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header + Synchronous Search & Crisis-Intercept Bar */}
      <header className="space-y-4 rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
            EdIntel Family Intelligence Hub
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Clear Answers for K–12 &amp; Postsecondary Families
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Ask a question about reading mastery, IEP/504 rights, school safety,
            sleep and homework load, FAFSA, Parent PLUS caps, or college ROI.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="parent-intel-search" className="sr-only">
            Search K-12 and postsecondary parent questions
          </label>
          <input
            id="parent-intel-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try: 'IEP vs 504', 'Parent PLUS cap', 'bullying', 'report card inflated'..."
            className="min-h-[44px] flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          {query.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="min-h-[44px] rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Clear Search
            </button>
          )}
        </div>
      </header>

      {/* LANE 0: Synchronous Crisis Bypass (Zero-LLM) */}
      {searchResult.isCrisis ? (
        <section
          role="alert"
          aria-live="assertive"
          className="space-y-4 rounded-2xl border-2 border-rose-500 bg-rose-50 p-6 text-rose-950 shadow-sm"
        >
          <h2 className="text-xl font-bold text-rose-900">
            {CRISIS_BYPASS_PROTOCOL.headline}
          </h2>
          <p className="text-sm leading-relaxed">
            {CRISIS_BYPASS_PROTOCOL.summary}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {CRISIS_BYPASS_PROTOCOL.channels.map((ch) => (
              <div
                key={ch.label}
                className="rounded-xl border border-rose-200 bg-white p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-rose-800">
                  {ch.label}
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {ch.contact}
                </p>
                <p className="mt-1 text-xs text-slate-600">{ch.detail}</p>
              </div>
            ))}
          </div>
        </section>
      ) : query.trim().length > 0 ? (
        /* Instant Deterministic Search Results across All 11 Domains */
        <section
          aria-label="Search Results"
          aria-live="polite"
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Verified Answers Matching &ldquo;{query.trim()}&rdquo; (
              {visibleCorpusEntries.length})
            </h2>
          </div>

          {visibleCorpusEntries.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
              No exact topic matched that wording. Try browsing the{' '}
              <strong>K–12 Answers (6)</strong> or{' '}
              <strong>Postsecondary Answers (5)</strong> tabs after clearing
              search.
            </div>
          ) : (
            <div className="space-y-3">
              {visibleCorpusEntries.map(renderDomainCard)}
            </div>
          )}
        </section>
      ) : (
        /* Primary Tabbed Navigation across Continuum */
        <>
          <nav
            role="tablist"
            aria-label="Parent Portal Sections"
            className="flex flex-wrap gap-2"
          >
            {(
              [
                { id: 'LITERACY', label: 'My Child’s Literacy & Readiness' },
                { id: 'K12_ANSWERS', label: 'K–12 School Answers (6)' },
                {
                  id: 'POSTSECONDARY_ANSWERS',
                  label: 'College, Aid & Career (5)',
                },
              ] as const
            ).map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {activeTab === 'LITERACY' && (
            <div role="tabpanel" aria-label="My Child’s Literacy and Readiness">
              <ParentLiteracyGuide students={students} />
            </div>
          )}

          {activeTab === 'K12_ANSWERS' && (
            <div
              role="tabpanel"
              aria-label="K-12 School Answers"
              className="space-y-3"
            >
              {k12Entries.map(renderDomainCard)}
            </div>
          )}

          {activeTab === 'POSTSECONDARY_ANSWERS' && (
            <div
              role="tabpanel"
              aria-label="Postsecondary College, Aid, and Career Answers"
              className="space-y-6"
            >
              <PostsecondaryFinanceCalculator />
              <div className="space-y-3">
                {postsecEntries.map(renderDomainCard)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
