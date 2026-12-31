import { useState } from 'react';
import rawData from '../data/raw_exercises.json';
import type { RawExerciseDataset } from '../types/grammar';

const dataset = rawData as RawExerciseDataset;

const KIND_LABELS: Record<string, string> = {
  correction: '改錯',
  translation: '中翻英',
  fill: '填充',
  transform: '改寫',
  mixed: '綜合',
};

export function ExerciseBrowser() {
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>('ex-01');

  const filtered = dataset.exercises.filter(
    (ex) => chapterFilter === 'all' || ex.chapter === chapterFilter,
  );
  const totalItems = dataset.exercises.reduce((acc, ex) => acc + ex.itemCount, 0);

  return (
    <section className="card">
      <div className="prompt-row">
        <div>
          <h2 style={{ margin: 0, fontSize: 18 }}>原書 66 練習題索引</h2>
          <span className="step-hint">
            已從 PDF 擷取 {dataset.exercises.length} 組練習、共 {totalItems} 題。
            註：此 188 頁 PDF 版本未附《練習題解答》。
          </span>
        </div>
        <select
          className="select-input"
          value={String(chapterFilter)}
          onChange={(e) => setChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
        >
          <option value="all">全部 14 章</option>
          {dataset.chapters.map((ch) => (
            <option key={ch.id} value={String(ch.id)}>
              第 {ch.id} 章：{ch.title}
            </option>
          ))}
        </select>
      </div>

      <div className="exercise-list">
        {filtered.map((ex) => {
          const isOpen = openId === ex.id;
          return (
            <div key={ex.id} className="exercise-item">
              <button
                type="button"
                className="exercise-head"
                onClick={() => setOpenId(isOpen ? null : ex.id)}
              >
                <span>
                  <strong>【{ex.label}】</strong> 第 {ex.chapter} 章 · p.{ex.page} ·{' '}
                  {KIND_LABELS[ex.kind] ?? ex.kind}（{ex.itemCount} 題）
                </span>
                <span>{isOpen ? '收合' : '展開'}</span>
              </button>
              {isOpen && (
                <div className="exercise-body">
                  {ex.instruction && <div className="ex-instruction">{ex.instruction}</div>}
                  <ul className="ex-items">
                    {ex.items.map((item, idx) => (
                      <li key={`${ex.id}-${idx}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
