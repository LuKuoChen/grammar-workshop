import { useState } from 'react';
import type { MicroLesson } from '../types/grammar';
import { playClick, playOk } from '../utils/sound';

interface GrammarLabProps {
  lesson: MicroLesson;
  soundEnabled: boolean;
  onStartDrill: () => void;
  onStartBoss: () => void;
}

export function GrammarLab({ lesson, soundEnabled, onStartDrill, onStartBoss }: GrammarLabProps) {
  const [cardIdx, setCardIdx] = useState(0);
  const [stateIdx, setStateIdx] = useState(0);

  const card = lesson.cards[cardIdx];
  const activeState = card?.demoStates[stateIdx] ?? card?.demoStates[0];

  const switchCard = (nextIdx: number) => {
    setCardIdx(nextIdx);
    setStateIdx(0);
    playClick(soundEnabled);
  };

  const selectDemoState = (idx: number) => {
    setStateIdx(idx);
    const chosen = card?.demoStates[idx];
    if (chosen?.ok) playOk(soundEnabled, 1);
    else playClick(soundEnabled);
  };

  if (!card || !activeState) return null;

  return (
    <section className="lab-shell" aria-label="暖紙活字解剖室教學">
      <div className="lab-header">
        <div>
          <span className="lab-pill">活字解剖室 · 概念實驗</span>
          <h2 className="lab-title">{lesson.title}</h2>
          <p className="lab-tagline">{lesson.tagline}</p>
        </div>
        <button type="button" className="lab-skip" onClick={onStartDrill}>
          直接去輸送帶 →
        </button>
      </div>

      <div className="lab-dots" role="tablist" aria-label="概念卡切換">
        {lesson.cards.map((c, i) => (
          <button
            key={c.title}
            type="button"
            className={i === cardIdx ? 'lab-dot active' : 'lab-dot'}
            onClick={() => switchCard(i)}
          >
            實驗 {i + 1}：{c.title.split('：')[0]}
          </button>
        ))}
      </div>

      <div className="lab-card">
        <div className="lab-card-title">{card.title}</div>
        <p className="lab-metaphor">{card.metaphor}</p>

        <div className={`lab-stage${activeState.ok ? ' ok' : ' bad'}`}>
          <div className="lab-words">
            {activeState.parts.map((part, pIdx) => (
              <span key={`${cardIdx}-${stateIdx}-${pIdx}`} className={`lab-chip ${part.role}`}>
                {part.text}
              </span>
            ))}
          </div>
          <div className="lab-caption">
            <span className={`lab-verdict${activeState.ok ? ' ok' : ' bad'}`}>
              {activeState.ok ? '成立' : '衝突'}
            </span>
            {activeState.caption}
          </div>
        </div>

        <div className="lab-switches" role="group" aria-label="互動切換開關">
          {card.demoStates.map((st, sIdx) => (
            <button
              key={st.label}
              type="button"
              className={`lab-switch${sIdx === stateIdx ? ' active' : ''}`}
              onClick={() => selectDemoState(sIdx)}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-footer">
        <div className="lab-nav">
          {cardIdx > 0 && (
            <button type="button" className="lab-btn" onClick={() => switchCard(cardIdx - 1)}>
              ← 上一個實驗
            </button>
          )}
          {cardIdx < lesson.cards.length - 1 ? (
            <button type="button" className="lab-btn primary" onClick={() => switchCard(cardIdx + 1)}>
              下一個實驗 →
            </button>
          ) : (
            <button type="button" className="lab-btn primary" onClick={onStartDrill}>
              我懂了，進入輸送帶實戰 →
            </button>
          )}
        </div>
        {lesson.bossQuestionIds.length > 0 && (
          <button type="button" className="lab-btn" onClick={onStartBoss}>
            直接挑戰急件守關
          </button>
        )}
      </div>
    </section>
  );
}
