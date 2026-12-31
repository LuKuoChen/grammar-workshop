import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ConveyorFactory } from './components/ConveyorFactory';
import { GrammarLab } from './components/GrammarLab';
import { LevelMap } from './components/LevelMap';
import { ObjectionCourt } from './components/ObjectionCourt';
import { PieceByPiece } from './components/PieceByPiece';
import { MICRO_LESSONS } from './data/lessons';
import { ALL_SEED_QUESTIONS, CHAPTER_TITLES } from './data/seedQuestions';
import type { ProgressState } from './types/grammar';
import {
  calcStars,
  downloadProgressFile,
  importProgressJson,
  loadProgress,
  recordAttempt,
  saveProgress,
} from './utils/storage';

const ExerciseBrowser = lazy(() =>
  import('./components/ExerciseBrowser').then((m) => ({ default: m.ExerciseBrowser })),
);

const AVAILABLE_CHAPTERS = Array.from(new Set(ALL_SEED_QUESTIONS.map((q) => q.chapter))).sort(
  (a, b) => a - b,
);

type MainTab = 'tracks' | 'factory' | 'browse';
type TrackMode = 'court' | 'pbp' | 'lesson';

export function App() {
  const [tab, setTab] = useState<MainTab>('tracks');
  const [chapter, setChapter] = useState<number | 'all'>('all');
  const [track, setTrack] = useState<TrackMode>('court');
  const [runSeq, setRunSeq] = useState(0);
  const [isBoss, setIsBoss] = useState(false);
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const questionCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const q of ALL_SEED_QUESTIONS) counts[q.chapter] = (counts[q.chapter] ?? 0) + 1;
    return counts;
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const scopedQuestions = useMemo(() => {
    if (chapter === 'all') return ALL_SEED_QUESTIONS;
    if (isBoss) {
      const bossIds = MICRO_LESSONS[chapter]?.bossQuestionIds ?? [];
      const boss = ALL_SEED_QUESTIONS.filter((q) => bossIds.includes(q.id));
      return boss.length > 0 ? boss : ALL_SEED_QUESTIONS.filter((q) => q.chapter === chapter);
    }
    return ALL_SEED_QUESTIONS.filter((q) => q.chapter === chapter);
  }, [chapter, isBoss]);

  const repairCount = scopedQuestions.filter((q) => Boolean(q.repair)).length;
  const rebuildCount = scopedQuestions.filter((q) => Boolean(q.rebuild)).length;

  const launchTrack = (nextChapter: number | 'all', nextTrack: TrackMode, boss = false) => {
    setChapter(nextChapter);
    setIsBoss(boss);
    setTrack(nextTrack);
    setRunSeq((n) => n + 1);
    setTab('tracks');
    if (nextTrack === 'lesson' && typeof nextChapter === 'number') {
      setProgress((p) => ({ ...p, lessonsSeen: { ...p.lessonsSeen, [nextChapter]: true } }));
    }
  };

  const handleOpenDrill = (ch: number) => {
    const chQuestions = ALL_SEED_QUESTIONS.filter((q) => q.chapter === ch);
    const defaultTrack: TrackMode = chQuestions.some((q) => Boolean(q.repair))
      ? 'court'
      : chQuestions.some((q) => Boolean(q.rebuild))
        ? 'pbp'
        : 'lesson';
    launchTrack(ch, !progress.lessonsSeen[ch] && MICRO_LESSONS[ch] ? 'lesson' : defaultTrack, false);
  };

  const handleFinishRun = ({ total, missedIds }: { total: number; missedIds: string[] }) => {
    if (chapter === 'all') return;
    const earned = calcStars(total, missedIds.length);
    setProgress((prev) => ({
      ...prev,
      chapterStars: { ...prev.chapterStars, [chapter]: Math.max(prev.chapterStars[chapter] ?? 0, earned) },
    }));
  };

  const handleAttempt = (qId: string, rId: string, hadMistake: boolean, streak: number) => {
    setProgress((prev) => recordAttempt(prev, qId, rId, hadMistake, streak));
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_000_000) {
      setBackupNotice('匯入失敗：檔案過大（上限 1 MB）');
      return;
    }
    try {
      const parsed = importProgressJson(await file.text());
      if (!parsed) {
        setBackupNotice('匯入失敗：檔案格式不符');
        return;
      }
      setProgress(parsed);
      setBackupNotice('進度已成功匯入');
    } catch {
      setBackupNotice('匯入失敗：無法讀取檔案');
    }
  };

  const scopeTitle =
    chapter === 'all' ? '全章節綜合' : isBoss ? `Ch.${chapter} 守關挑戰` : CHAPTER_TITLES[chapter] ?? `Ch.${chapter}`;
  const lessonForActive =
    typeof chapter === 'number' && MICRO_LESSONS[chapter] ? MICRO_LESSONS[chapter] : MICRO_LESSONS[1];

  return (
    <div className="app">
      <header className="top-bar">
        <div className="brand">
          <h1>句法修理廠 · 雙軌學習</h1>
          <span>《專門替中國人寫的英文基本文法》種子題庫 {ALL_SEED_QUESTIONS.length} 題 · 純靜態離線版</span>
        </div>
        <div className="hud">
          <div className="pill">累積 <strong>{progress.totalCompleted}</strong></div>
          <div className="pill">最佳連勝 <strong>{progress.bestStreak}</strong></div>
          <button type="button" className="icon-btn" onClick={() => setProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}>
            音效：{progress.soundEnabled ? '開' : '關'}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              downloadProgressFile(progress);
              setBackupNotice('已匯出 grammar-progress.json');
            }}
          >
            匯出
          </button>
          <button type="button" className="icon-btn" onClick={() => fileInputRef.current?.click()}>匯入</button>
          <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={(e) => void handleImport(e.target.files?.[0])} />
        </div>
      </header>

      {backupNotice && <div className="notice">{backupNotice}</div>}

      <nav className="tabs">
        <button type="button" className={tab === 'tracks' ? 'tab active' : 'tab'} onClick={() => setTab('tracks')}>
          雙軌主線（法庭 + 拼句 + 教學）
        </button>
        <button type="button" className={tab === 'factory' ? 'tab active' : 'tab'} onClick={() => setTab('factory')}>
          番外：輸送帶工坊（限時搶修）
        </button>
        <button type="button" className={tab === 'browse' ? 'tab active' : 'tab'} onClick={() => setTab('browse')}>
          原書 66 練習題索引（852 題）
        </button>
      </nav>

      {tab === 'browse' ? (
        <Suspense fallback={<div className="card step-hint">載入原書 66 組練習題索引中...</div>}>
          <ExerciseBrowser />
        </Suspense>
      ) : tab === 'factory' ? (
        <ConveyorFactory
          questions={ALL_SEED_QUESTIONS}
          soundEnabled={progress.soundEnabled}
          title="番外：全章節限時輸送帶"
          onAttemptRecorded={handleAttempt}
        />
      ) : (
        <>
          <LevelMap
            chapters={AVAILABLE_CHAPTERS}
            selectedChapter={chapter}
            chapterStars={progress.chapterStars}
            lessonsSeen={progress.lessonsSeen}
            questionCounts={questionCounts}
            onSelectAll={() => launchTrack('all', track === 'lesson' ? 'court' : track, false)}
            onOpenLesson={(ch) => launchTrack(ch, 'lesson', false)}
            onStartDrill={handleOpenDrill}
            onStartBoss={(ch) => launchTrack(ch, 'court', true)}
          />

          <section className="controls card">
            <div className="mode-chips">
              <button type="button" className={track === 'court' ? 'chip active' : 'chip'} onClick={() => launchTrack(chapter, 'court', isBoss)}>
                軌道 A：異議！法庭（改錯 {repairCount} 題）
              </button>
              <button type="button" className={track === 'pbp' ? 'chip active' : 'chip'} onClick={() => launchTrack(chapter, 'pbp', isBoss)}>
                軌道 B：拼出個字（中翻英 {rebuildCount} 題）
              </button>
              <button type="button" className={track === 'lesson' ? 'chip active' : 'chip'} onClick={() => launchTrack(chapter === 'all' ? 1 : chapter, 'lesson', false)}>
                暖紙概念教學
              </button>
            </div>
            <span className="step-hint">{scopeTitle}</span>
          </section>

          {track === 'lesson' ? (
            <GrammarLab
              key={`lab-${chapter}-${runSeq}`}
              lesson={lessonForActive}
              soundEnabled={progress.soundEnabled}
              onStartDrill={() => launchTrack(chapter, repairCount > 0 ? 'court' : 'pbp', false)}
              onStartBoss={() => launchTrack(chapter, 'court', true)}
            />
          ) : track === 'court' ? (
            <ObjectionCourt
              key={`court-${chapter}-${isBoss ? 'b' : 'd'}-${runSeq}`}
              questions={scopedQuestions}
              title={`異議！法庭 · ${scopeTitle}`}
              soundEnabled={progress.soundEnabled}
              onAttemptRecorded={handleAttempt}
              onFinishRun={handleFinishRun}
              onSwitchToPbp={() => launchTrack(chapter, 'pbp', false)}
            />
          ) : (
            <PieceByPiece
              key={`pbp-${chapter}-${isBoss ? 'b' : 'd'}-${runSeq}`}
              questions={scopedQuestions}
              title={`拼出個字 · ${scopeTitle}`}
              soundEnabled={progress.soundEnabled}
              onAttemptRecorded={handleAttempt}
              onFinishRun={handleFinishRun}
              onSwitchToCourt={() => launchTrack(chapter, 'court', false)}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
