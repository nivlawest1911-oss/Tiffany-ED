'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export interface ChildGuideData {
  name: string;
  grade: string;
  teacher: string;
  status: 'On Track' | 'Making Progress' | string;
  literacyGrowth: number;
  phonics: number;
  fluency: number;
  comprehension: number;
}

interface HomeAction {
  title: string;
  time: string;
  materials: string;
  instructions: string;
  stopRule: string;
}

const HOME_ACTIONS: Record<'phonics' | 'fluency' | 'comprehension', HomeAction[]> = {
  phonics: [
    {
      title: 'Sound Hunt',
      time: '5–7 minutes',
      materials: 'Any storybook, magazine, or food box already in the kitchen.',
      instructions:
        'Pick one letter sound (like "b" or "sh"). Ask your child to look at a single page or label and point to three words starting with that sound. Say each word out loud together.',
      stopRule: 'Stop right after finding three words. Give a high five and finish.',
    },
    {
      title: 'Change the First Sound',
      time: '5–10 minutes',
      materials: 'One sheet of paper and a pencil.',
      instructions:
        'Write a simple 3-letter word your child knows (such as "cat" or "sun"). Ask your child to erase the first letter and put in a new letter to make a real word (like "bat" or "run"), then read it aloud.',
      stopRule: 'Stop as soon as you have written and read four new words.',
    },
    {
      title: 'Beginning Sound Clap',
      time: '5 minutes',
      materials: 'Any page of text you are reading together.',
      instructions:
        'Read one word from the page out loud. Ask your child to say three other words that start with the exact same beginning sound, clapping once for each word they name.',
      stopRule: 'Stop after completing three words. Keep it fun and quick.',
    },
  ],
  fluency: [
    {
      title: 'The Two-Read Paragraph',
      time: '5–8 minutes',
      materials: 'Any book or classroom reading sheet your child brought home.',
      instructions:
        'Have your child choose one short paragraph. They read it aloud once to work out tricky words. Next, have them read the same paragraph a second time. Remind them: the second read is for smoothness, not speed.',
      stopRule: 'Stop immediately after the second read. Praise how smooth it sounded.',
    },
    {
      title: 'Echo Reading',
      time: '5–10 minutes',
      materials: 'Any storybook or library book.',
      instructions:
        'You read one sentence aloud with natural pacing and expression. Your child then reads the exact same sentence right back to you like an echo. Repeat for three or four sentences.',
      stopRule: 'Stop after finishing four sentences. Do not push to finish the entire page.',
    },
    {
      title: 'Punctuation Stoplights',
      time: '5–7 minutes',
      materials: 'One page of text with periods and commas.',
      instructions:
        'Have your child read four or five sentences aloud. Practice taking a quick pause at every comma and a full breath at every period, just like stopping a car at a red light.',
      stopRule: 'Stop after four or five sentences.',
    },
  ],
  comprehension: [
    {
      title: 'The Two-Sentence Retell',
      time: '5–8 minutes',
      materials: 'Any story or article your child is currently reading.',
      instructions:
        'After reading one page together, gently close the book. Ask your child: "Can you tell me what just happened in two sentences?" If they need help starting, only ask: "What happened first, and what happened next?"',
      stopRule: 'Stop as soon as your child shares two sentences. No quiz questions.',
    },
    {
      title: 'Picture Clue Check',
      time: '5–10 minutes',
      materials: 'Any book with pictures or illustrations.',
      instructions:
        'Before reading a page, look at the picture together. Ask: "What do you think is happening here based on what you see?" Then read the page together to see what happened.',
      stopRule: 'Stop after checking two pages.',
    },
    {
      title: 'Why Did They Do That?',
      time: '5–7 minutes',
      materials: 'Any story with characters.',
      instructions:
        'After your child reads a part where a character makes a choice, pause and ask: "Why do you think the character did that?" Listen to their thinking without correcting them.',
      stopRule: 'Stop after discussing one character choice.',
    },
  ],
};

export function ParentLiteracyGuide({ childrenData }: { childrenData: ChildGuideData[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!childrenData || childrenData.length === 0) {
    return null;
  }

  const activeChild = childrenData[selectedIndex] ?? childrenData[0];
  const firstName = activeChild.name.split(' ')[0];

  const skillList: Array<{
    key: 'phonics' | 'fluency' | 'comprehension';
    label: string;
    score: number;
    definition: string;
  }> = [
    {
      key: 'phonics',
      label: 'Phonics',
      score: activeChild.phonics,
      definition: 'Matching letters and sounds to read a word.',
    },
    {
      key: 'fluency',
      label: 'Fluency',
      score: activeChild.fluency,
      definition: 'Reading smoothly enough that the meaning is not lost.',
    },
    {
      key: 'comprehension',
      label: 'Comprehension',
      score: activeChild.comprehension,
      definition: 'Understanding and retelling what was read.',
    },
  ];

  // Identify the skill with the lowest score
  let lowestSkill = skillList[0];
  for (const s of skillList) {
    if (s.score < lowestSkill.score) {
      lowestSkill = s;
    }
  }

  const actions = HOME_ACTIONS[lowestSkill.key];

  return (
    <Card className="bg-white/[0.03] border-white/10">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-semibold tracking-[-0.5px]">
          Reading Guide for Home
        </CardTitle>
        <p className="text-sm text-white/60">
          What the numbers mean and simple 5–10 minute practices you can do this week.
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 1. Child Picker */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
            Select Child
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {childrenData.map((child, idx) => {
              const isSelected = idx === selectedIndex;
              const isOnTrack = child.status === 'On Track';
              return (
                <button
                  type="button"
                  key={child.name}
                  onClick={() => setSelectedIndex(idx)}
                  className={`min-h-[44px] w-full px-4 py-2.5 rounded-xl border text-left flex items-center justify-between transition-colors focus:outline-none focus:ring-2 focus:ring-[#C5A46E]/50 ${
                    isSelected
                      ? 'bg-white/10 border-white/30 text-white shadow-sm'
                      : 'bg-white/[0.02] border-white/10 text-white/70 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="font-medium text-sm">{child.name}</span>
                  <Badge
                    className={
                      isOnTrack
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-xs'
                        : 'bg-[#C5A46E]/10 text-[#C5A46E] border-[#C5A46E]/30 text-xs'
                    }
                  >
                    {child.status}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Plain-Language Status */}
        {activeChild.status === 'On Track' ? (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 text-sm text-white/90 leading-relaxed">
            <p className="font-semibold text-emerald-400 mb-1">Current Picture: On Track</p>
            <p>
              {firstName} is working at the expected pace for this point in the school year based
              on daily classroom work. This update shows how your child is doing in class right now.
              It is not a state test score and it is not an IEP decision.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-[#C5A46E]/20 bg-[#C5A46E]/[0.04] p-4 text-sm text-white/90 leading-relaxed">
            <p className="font-semibold text-[#C5A46E] mb-1">Current Picture: Making Progress</p>
            <p>
              {firstName} is making steady growth in class, and a few short practices at home will
              help keep that momentum going. This is not a label that your child is behind forever—it
              simply highlights the skill that will benefit most from quick practice right now.
            </p>
          </div>
        )}

        {/* 3. Skill Translator */}
        <div className="space-y-3">
          <div>
            <h3 className="text-base font-semibold text-white">What the Classroom Scores Mean</h3>
            <p className="text-xs text-white/60">
              The three skills measured in class, restated from the card above:
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {skillList.map((skill) => {
              const isLowest = skill.key === lowestSkill.key;
              return (
                <div
                  key={skill.key}
                  className={`rounded-xl p-4 border transition-colors flex flex-col justify-between ${
                    isLowest
                      ? 'bg-[#C5A46E]/10 border-[#C5A46E]/40'
                      : 'bg-white/[0.02] border-white/10'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-white">{skill.label}</span>
                      <span
                        className={`text-xl font-bold ${
                          isLowest ? 'text-[#C5A46E]' : 'text-white'
                        }`}
                      >
                        {skill.score}%
                      </span>
                    </div>
                    <p className="text-xs text-white/70 leading-relaxed">{skill.definition}</p>
                  </div>
                  {isLowest && (
                    <div className="mt-3 pt-2 border-t border-[#C5A46E]/20">
                      <Badge className="bg-[#C5A46E]/20 text-[#C5A46E] border-[#C5A46E]/40 text-xs font-semibold">
                        Practice this one
                      </Badge>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. This Week at Home */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-white">This Week at Home</h3>
              <Badge className="bg-[#C5A46E]/15 text-[#C5A46E] border-[#C5A46E]/40 text-xs">
                Focus: {lowestSkill.label}
              </Badge>
            </div>
            <span className="text-xs text-white/50">
              5–10 minutes each • Everyday books & paper
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {actions.map((action, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-white">{action.title}</span>
                    <span className="text-xs text-[#C5A46E] font-medium bg-[#C5A46E]/10 px-2 py-0.5 rounded-full border border-[#C5A46E]/20 shrink-0">
                      {action.time}
                    </span>
                  </div>
                  <p className="text-xs text-white/50">
                    <span className="font-medium text-white/70">What to use:</span>{' '}
                    {action.materials}
                  </p>
                  <p className="text-xs text-white/80 leading-relaxed">{action.instructions}</p>
                </div>
                <div className="pt-2.5 border-t border-white/5">
                  <p className="text-xs text-emerald-400 font-medium leading-relaxed">
                    <span className="text-white/50 font-normal">When to stop:</span>{' '}
                    {action.stopRule}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Boundary Line (Always Visible) */}
        <div className="border-t border-white/10 pt-4">
          <p className="text-xs text-white/50 leading-relaxed">
            This is family guidance, not an official Alabama reading plan or IEP. Official documents
            are written and signed by your child&apos;s teacher.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
