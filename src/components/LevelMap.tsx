import { MICRO_LESSONS } from '../data/lessons';

interface LevelMapProps {
  chapters: number[];
  selectedChapter: number | 'all';
  chapterStars: Record<number, number>;
  lessonsSeen: Record<number, boolean>;
  questionCounts: Record<number, number>;
  onSelectAll: () => void;
  onOpenLesson: (chapter: number) => void;
  onStartDrill: (chapter: number) => void;
  onStartBoss: (chapter: number) => void;
}

export function LevelMap({
  chapters,
  selectedChapter,
  chapterStars,
  lessonsSeen,
  questionCounts,
  onSelectAll,
  onOpenLesson,
  onStartDrill,
  onStartBoss,
}: LevelMapProps) {
  return (
    <section className="card level-map">
      <div className="prompt-row">
        <div>
          <strong style={{ fontSize: 15 }}>關卡路線圖</strong>
          <span className="step-hint" style={{ marginLeft: 8 }}>
            教學 → 實戰 → 陷阱守關（自動記錄星等）
          </span>
        </div>
        <button
          type="button"
          className={selectedChapter === 'all' ? 'chip active' : 'chip'}
          onClick={onSelectAll}
        >
          全部綜合
        </button>
      </div>

      <div className="stage-grid">
        {chapters.map((ch) => {
          const stars = chapterStars[ch] ?? 0;
          const seen = Boolean(lessonsSeen[ch]);
          const count = questionCounts[ch] ?? 0;
          const hasBoss = (MICRO_LESSONS[ch]?.bossQuestionIds.length ?? 0) > 0;
          const isSelected = selectedChapter === ch;
          return (
            <div key={ch} className={`stage-node${isSelected ? ' selected' : ''}`}>
              <div className="stage-top">
                <span className="stage-num">Ch.{ch}</span>
                <span className="stage-stars" aria-label={`獲得 ${stars} 顆星`}>
                  {'★'.repeat(stars)}
                  {'☆'.repeat(Math.max(0, 3 - stars))}
                </span>
              </div>
              <div className="stage-meta">
                {count} 題 · {seen ? '已讀教學' : '未讀教學'}
              </div>
              <div className="stage-actions">
                <button type="button" className="mini-btn" onClick={() => onOpenLesson(ch)}>
                  教學
                </button>
                <button type="button" className="mini-btn primary" onClick={() => onStartDrill(ch)}>
                  實戰
                </button>
                {hasBoss && (
                  <button type="button" className="mini-btn boss" onClick={() => onStartBoss(ch)}>
                    守關
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
