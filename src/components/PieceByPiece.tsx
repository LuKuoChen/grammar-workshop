import { useMemo, useState } from 'react';
import '../styles/pbp.css';
import type { SeedQuestion } from '../types/grammar';
import { arraysEqual, shuffle } from '../utils/deck';
import { playClick, playErr, playLevelClear, playOk } from '../utils/sound';

type PosRole = 'subj' | 'aux' | 'verb' | 'obj' | 'punct';

const ROLE_NAMES: Record<PosRole, string> = {
  subj: '主詞',
  aux: '助動詞',
  verb: '動詞',
  obj: '受詞/修飾',
  punct: '標點',
};

const AUX_WORDS = new Set(['do', 'does', 'did', 'will', 'can', 'may', 'must', 'am', 'is', 'are', 'was', 'were', 'have', 'has', 'not', 'Do', 'Does', 'Did']);
const SUBJ_WORDS = new Set(['I', 'He', 'She', 'It', 'We', 'You', 'They', 'My', 'Your', 'This', 'Mary', 'Jack']);

function inferRole(word: string, index: number): PosRole {
  if (word === '.' || word === '?') return 'punct';
  if (AUX_WORDS.has(word)) return 'aux';
  if (index === 0 || SUBJ_WORDS.has(word)) return 'subj';
  if (index <= 2) return 'verb';
  return 'obj';
}

interface PieceByPieceProps {
  questions: SeedQuestion[];
  title?: string;
  soundEnabled: boolean;
  onAttemptRecorded?: (questionId: string, ruleId: string, hadMistake: boolean, streak: number) => void;
  onFinishRun?: (summary: { total: number; missedIds: string[] }) => void;
  onSwitchToCourt?: () => void;
}

export function PieceByPiece({
  questions,
  title = '拼出個字活字台',
  soundEnabled,
  onAttemptRecorded,
  onFinishRun,
  onSwitchToCourt,
}: PieceByPieceProps) {
  const puzzlePool = useMemo(() => questions.filter((q) => Boolean(q.rebuild)), [questions]);
  const [deck, setDeck] = useState<SeedQuestion[]>(() => shuffle(puzzlePool));
  const [idx, setIdx] = useState(0);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [rejectedId, setRejectedId] = useState<string | null>(null);
  const [showRoleHints, setShowRoleHints] = useState(true);
  const [log, setLog] = useState<{ ok: boolean; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [done, setDone] = useState(false);
  const [streak, setStreak] = useState(0);
  const [hadMistakeCurrent, setHadMistakeCurrent] = useState(false);
  const [missedIds, setMissedIds] = useState<string[]>([]);

  const current = deck[idx];

  const shuffledTiles = useMemo(() => {
    if (!current?.rebuild) return [];
    const correctSet = current.rebuild.correctTokens;
    const altWords = (current.rebuild.alternateTokens ?? []).flat();
    const distractorSet = new Set(current.rebuild.distractors);
    const items = [...correctSet, ...current.rebuild.distractors].map((word, i) => ({
      uid: `${current.id}-${i}-${word}`,
      word,
      role: inferRole(word, Math.min(i, correctSet.length - 1)),
      isDistractor: distractorSet.has(word) && !correctSet.includes(word) && !altWords.includes(word),
    }));
    return shuffle(items);
  }, [current]);

  const pickedTiles = pickedIds
    .map((id) => shuffledTiles.find((t) => t.uid === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const addTile = (tile: (typeof shuffledTiles)[number]) => {
    if (locked || !current) return;
    if (tile.isDistractor) {
      setRejectedId(tile.uid);
      setHadMistakeCurrent(true);
      setStreak(0);
      playErr(soundEnabled);
      setLog({ ok: false, text: `卡榫彈開！「${tile.word}」是干擾字，不符合「${current.ruleLabel}」。` });
      window.setTimeout(() => setRejectedId(null), 320);
      return;
    }
    setLog(null);
    setPickedIds((prev) => [...prev, tile.uid]);
    playClick(soundEnabled);
  };

  const removeTile = (pos: number) => {
    if (locked) return;
    setPickedIds((prev) => prev.filter((_, i) => i !== pos));
    setLog(null);
    playClick(soundEnabled);
  };

  const checkSentence = () => {
    if (locked || !current?.rebuild) return;
    const attempt = pickedTiles.map((t) => t.word);
    const answers = [current.rebuild.correctTokens, ...(current.rebuild.alternateTokens ?? [])];
    const ok = answers.some((ans) => arraysEqual(attempt, ans));
    if (!ok) {
      setHadMistakeCurrent(true);
      setStreak(0);
      playErr(soundEnabled);
      setLog({ ok: false, text: `結構尚未咬合：檢查看看「${current.ruleLabel}」與助動詞順序。` });
      return;
    }
    const nextStreak = hadMistakeCurrent ? 0 : streak + 1;
    setStreak(nextStreak);
    setLocked(true);
    if (hadMistakeCurrent) {
      setMissedIds((m) => (m.includes(current.id) ? m : [...m, current.id]));
    }
    onAttemptRecorded?.(current.id, current.ruleId, hadMistakeCurrent, nextStreak);
    playOk(soundEnabled, nextStreak);
    setLog({ ok: true, text: `咬合成功！${current.after}` });
  };

  const nextPuzzle = () => {
    if (idx + 1 >= deck.length) {
      setDone(true);
      playLevelClear(soundEnabled);
      onFinishRun?.({ total: deck.length, missedIds });
      return;
    }
    setIdx((i) => i + 1);
    setPickedIds([]);
    setLocked(false);
    setHadMistakeCurrent(false);
    setLog(null);
  };

  const resetAll = (custom?: SeedQuestion[]) => {
    setDeck(shuffle(custom && custom.length > 0 ? custom : puzzlePool));
    setIdx(0);
    setPickedIds([]);
    setLocked(false);
    setDone(false);
    setStreak(0);
    setHadMistakeCurrent(false);
    setMissedIds([]);
    setLog(null);
    playClick(soundEnabled);
  };

  if (puzzlePool.length === 0) {
    return (
      <section className="pbp-shell">
        <div className="pbp-summary">
          <h2 style={{ margin: '0 0 8px', color: '#0f766e' }}>本章節沒有拼句題</h2>
          <p style={{ margin: '0 0 16px', color: '#57534e' }}>
            請切換到「異議！法庭」軌道處理本章節的改錯題。
          </p>
          {onSwitchToCourt && (
            <button type="button" className="pbp-btn primary" onClick={onSwitchToCourt}>
              前往異議！法庭 →
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="pbp-shell" aria-label={title}>
      <div className="pbp-hud">
        <span className="pbp-badge">{title}（{deck.length} 題）</span>
        <div className="pbp-legend">
          <span className="pbp-dot subj">主詞</span>
          <span className="pbp-dot aux">助動詞</span>
          <span className="pbp-dot verb">動詞</span>
          <span className="pbp-dot obj">受詞/修飾</span>
        </div>
      </div>

      {done ? (
        <div className="pbp-summary">
          <h2 style={{ margin: '0 0 8px', color: '#0f766e' }}>活字全部咬合完成！</h2>
          <p style={{ margin: '0 0 16px', color: '#57534e' }}>
            一次通過 {deck.length - missedIds.length}/{deck.length} 題
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="pbp-btn primary" onClick={() => resetAll()}>
              再拼一輪
            </button>
            {missedIds.length > 0 && (
              <button type="button" className="pbp-btn" onClick={() => resetAll(puzzlePool.filter((q) => missedIds.includes(q.id)))}>
                只重拼失誤題 ({missedIds.length})
              </button>
            )}
          </div>
        </div>
      ) : current?.rebuild ? (
        <>
          <div className="pbp-prompt-box">
            <div>
              <div className="pbp-meta">{current.sourceRef} · 第 {idx + 1}/{deck.length} 題 · {current.ruleLabel}</div>
              <div className="pbp-zh">{current.zh}</div>
            </div>
            <button type="button" className="pbp-btn" onClick={() => setShowRoleHints((v) => !v)}>
              {showRoleHints ? '隱藏詞性卡榫提示' : '顯示詞性卡榫提示'}
            </button>
          </div>

          <div className={`pbp-tray${locked ? ' locked' : ''}`} aria-label="活字拼句槽">
            {current.rebuild.correctTokens.map((expectedWord, sIdx) => {
              const tile = pickedTiles[sIdx];
              if (tile) {
                const cls = `pbp-block snapped${showRoleHints ? ` ${tile.role}` : ''}`;
                return (
                  <button
                    key={tile.uid}
                    type="button"
                    className={cls}
                    disabled={locked}
                    onClick={() => removeTile(sIdx)}
                  >
                    {tile.word}
                  </button>
                );
              }
              const role = inferRole(expectedWord, sIdx);
              return (
                <div key={`slot-${sIdx}`} className={`pbp-slot${showRoleHints ? ` ${role}` : ''}`}>
                  {showRoleHints ? ROLE_NAMES[role] : '?'}
                </div>
              );
            })}
          </div>

          {!locked && (
            <div className="pbp-pool" aria-label="可用字塊">
              {shuffledTiles
                .filter((b) => !pickedIds.includes(b.uid))
                .map((tile) => (
                  <button
                    key={tile.uid}
                    type="button"
                    className={`pbp-block${showRoleHints ? ` ${tile.role}` : ''}${rejectedId === tile.uid ? ' reject' : ''}`}
                    onClick={() => addTile(tile)}
                  >
                    {tile.word}
                  </button>
                ))}
            </div>
          )}

          {log && <div className={`pbp-log ${log.ok ? 'ok' : 'err'}`}>{log.text}</div>}

          <div className="pbp-actions">
            {!locked ? (
              <>
                <button type="button" className="pbp-btn" onClick={() => { setPickedIds([]); setLog(null); }}>
                  清空活字槽
                </button>
                <button type="button" className="pbp-btn primary" disabled={pickedIds.length === 0} onClick={checkSentence}>
                  檢查咬合 →
                </button>
              </>
            ) : (
              <button type="button" className="pbp-btn primary" style={{ marginLeft: 'auto' }} onClick={nextPuzzle}>
                {idx + 1 >= deck.length ? '完成試玩報告 →' : '下一題 →'}
              </button>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}
