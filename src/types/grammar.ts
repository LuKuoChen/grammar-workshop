export type GameMode = 'mixed' | 'repair' | 'rebuild' | 'blitz' | 'transform';

export type PlayableMode = Exclude<GameMode, 'mixed'>;

export interface RepairOption {
  label: string;
  result: string;
  correct: boolean;
  note: string;
}

export interface SecondaryPatch {
  index: number;
  text: string;
}

export interface RepairSpec {
  tokens: string[];
  targetIndex: number;
  badTokenHints: Record<number, string>;
  options: RepairOption[];
  secondaryPatch?: SecondaryPatch;
}

export interface RebuildSpec {
  correctTokens: string[];
  alternateTokens?: string[][];
  distractors: string[];
}

export interface BlitzOption {
  text: string;
  correct: boolean;
}

export interface BlitzSpec {
  prompt: string;
  options: [BlitzOption, BlitzOption];
  reason: string;
}

export interface TransformSpec {
  baseSentence: string;
  instruction: string;
  correctSentence: string;
  choices: string[];
  reason: string;
}

export interface SeedQuestion {
  id: string;
  chapter: number;
  ruleId: string;
  ruleLabel: string;
  sourceRef: string;
  zh: string;
  before?: string;
  after: string;
  repair?: RepairSpec;
  rebuild?: RebuildSpec;
  blitz?: BlitzSpec;
  transform?: TransformSpec;
}

export interface RuleStats {
  attempts: number;
  misses: number;
  lastPracticedAt: number;
}

export interface ProgressState {
  schemaVersion: 1;
  totalCompleted: number;
  bestStreak: number;
  soundEnabled: boolean;
  questionMisses: Record<string, number>;
  ruleStats: Record<string, RuleStats>;
  lessonsSeen: Record<number, boolean>;
  chapterStars: Record<number, number>;
}

export interface DemoState {
  label: string;
  parts: Array<{ text: string; role: 'plain' | 'verb' | 'aux' | 'bad' | 'fix' }>;
  caption: string;
  ok: boolean;
}

export interface LessonCard {
  title: string;
  metaphor: string;
  demoStates: DemoState[];
}

export interface MicroLesson {
  chapter: number;
  title: string;
  tagline: string;
  contrasts: Array<{
    zh: string;
    wrong: string;
    right: string;
    tip: string;
  }>;
  cards: LessonCard[];
  bossQuestionIds: string[];
}

export interface RawExercise {
  id: string;
  number: number;
  label: string;
  chapter: number;
  page: number;
  instruction: string;
  items: string[];
  kind: 'correction' | 'translation' | 'fill' | 'transform' | 'mixed';
  itemCount: number;
}

export interface RawChapter {
  id: number;
  title: string;
  startPage: number;
  endPage: number;
}

export interface RawExerciseDataset {
  source: string;
  chapters: RawChapter[];
  exercises: RawExercise[];
  hasAnswerKeyInPdf: boolean;
}
