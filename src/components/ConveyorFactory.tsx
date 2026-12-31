import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RepairOption, SeedQuestion } from '../types/grammar';
import { shuffle } from '../utils/deck';
import { playClamp, playClick, playErr, playFurnaceWarn, playLevelClear, playOk } from '../utils/sound';

export type BeltSpeed = 'calm' | 'normal' | 'rush';

const SPEED_DURATION_SEC: Record<BeltSpeed, number> = {
  calm: 0,
  normal: 18,
  rush: 12,
};

const SPEED_LABELS: Record<BeltSpeed, string> = {
  calm: '慢速無限時',
  normal: '標準 18s',
  rush: '急件 12s',
};

interface ConveyorFactoryProps {
  questions: SeedQuestion[];
  soundEnabled: boolean;
  title?: string;
  initialSpeed?: BeltSpeed;
  onAttemptRecorded: (questionId: string, ruleId: string, hadMistake: boolean, streak: number) => void;
  onFinishRun?: (summary: { total: number; missedIds: string[] }) => void;
}

type StagePhase = 'idle' | 'playing' | 'resolved' | 'gameover' | 'cleared';

export function ConveyorFactory({
  questions,
  soundEnabled,
  title = '句法輸送帶工坊',
  initialSpeed = 'normal',
  onAttemptRecorded,
  onFinishRun,
}: ConveyorFactoryProps) {
  const repairPool = useMemo(() => questions.filter((q) => Boolean(q.repair)), [questions]);
  const [speed, setSpeed] = useState<BeltSpeed>(initialSpeed);
  const [phase, setPhase] = useState<StagePhase>('idle');
  const [deck, setDeck] = useState<SeedQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [selectedToken, setSelectedToken] = useState<number | null>(null);
  const [wrongToken, setWrongToken] = useState<number | null>(null);
  const [shields, setShields] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [paused, setPaused] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [sparkKind, setSparkKind] = useState<'none' | 'gold' | 'red'>('none');
  const [stampText, setStampText] = useState<'PASS' | 'BURN' | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; title: string; body: string } | null>(null);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [hadMistakeCurrent, setHadMistakeCurrent] = useState(false);
  const [resolvedTokenText, setResolvedTokenText] = useState<string | null>(null);

  const progressRef = useRef(0);
  const warnedRef = useRef(false);
  const burnedRef = useRef(false);
  const hitStopUntilRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const current = deck[idx];

  const shakeTimerRef = useRef<number | null>(null);
  const sparkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      if (sparkTimerRef.current !== null) window.clearTimeout(sparkTimerRef.current);
    };
  }, []);

  const triggerShake = useCallback(() => {
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    setShaking(true);
    shakeTimerRef.current = window.setTimeout(() => setShaking(false), 320);
  }, []);

  const triggerSparks = useCallback((kind: 'gold' | 'red') => {
    if (sparkTimerRef.current !== null) window.clearTimeout(sparkTimerRef.current);
    setSparkKind(kind);
    sparkTimerRef.current = window.setTimeout(() => setSparkKind('none'), 520);
  }, []);

  const resetPlateRefs = () => {
    progressRef.current = 0;
    warnedRef.current = false;
    burnedRef.current = false;
    lastFrameRef.current = null;
  };

  const startGame = useCallback(
    (customPool?: SeedQuestion[]) => {
      const nextDeck = shuffle(customPool && customPool.length > 0 ? customPool : repairPool);
      resetPlateRefs();
      setDeck(nextDeck);
      setIdx(0);
      setProgress(0);
      setSelectedToken(null);
      setWrongToken(null);
      setShields(3);
      setScore(0);
      setStreak(0);
      setBestCombo(0);
      setPaused(false);
      setStampText(null);
      setFeedback(null);
      setMissedIds([]);
      setHadMistakeCurrent(false);
      setResolvedTokenText(null);
      setPhase(nextDeck.length > 0 ? 'playing' : 'idle');
      playClick(soundEnabled);
    },
    [repairPool, soundEnabled],
  );

  const advancePlate = useCallback(() => {
    if (idx + 1 >= deck.length) {
      setPhase('cleared');
      playLevelClear(soundEnabled);
      onFinishRun?.({ total: deck.length, missedIds });
      return;
    }
    resetPlateRefs();
    setIdx((prev) => prev + 1);
    setProgress(0);
    setSelectedToken(null);
    setWrongToken(null);
    setStampText(null);
    setFeedback(null);
    setHadMistakeCurrent(false);
    setResolvedTokenText(null);
    setPhase('playing');
  }, [deck.length, idx, missedIds, onFinishRun, soundEnabled]);

  const handleBurn = useCallback(() => {
    if (!current || phase !== 'playing' || burnedRef.current) return;
    burnedRef.current = true;
    playErr(soundEnabled);
    triggerShake();
    triggerSparks('red');
    setStampText('BURN');
    setStreak(0);
    setMissedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
    onAttemptRecorded(current.id, current.ruleId, true, 0);
    const nextShields = shields - 1;
    setShields(nextShields);
    setFeedback({ ok: false, title: '句件滑入熔爐！', body: `正確應為：${current.after}` });
    setPhase(nextShields <= 0 ? 'gameover' : 'resolved');
  }, [current, onAttemptRecorded, phase, shields, soundEnabled, triggerShake, triggerSparks]);

  // Track belt progress via ref outside React state updater to prevent double-burn races
  useEffect(() => {
    if (phase !== 'playing' || paused || speed === 'calm') {
      lastFrameRef.current = null;
      return;
    }
    const duration = SPEED_DURATION_SEC[speed];
    let rafId = 0;

    const tick = (now: number) => {
      if (burnedRef.current) return;
      if (now < hitStopUntilRef.current) {
        lastFrameRef.current = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const slowFactor = selectedToken !== null ? 0.16 : 1;
      const next = Math.min(1, progressRef.current + (dt * slowFactor) / duration);
      progressRef.current = next;
      setProgress(next);

      if (next >= 0.75 && !warnedRef.current) {
        warnedRef.current = true;
        playFurnaceWarn(soundEnabled);
      }
      if (next >= 1) {
        handleBurn();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [handleBurn, paused, phase, selectedToken, soundEnabled, speed]);

  const handleTokenClick = (tokenIdx: number) => {
    if (phase !== 'playing' || !current?.repair || paused) return;
    const spec = current.repair;
    if (tokenIdx !== spec.targetIndex) {
      setHadMistakeCurrent(true);
      setStreak(0);
      setWrongToken(tokenIdx);
      setSelectedToken(null);
      triggerShake();
      playErr(soundEnabled);
      setFeedback({
        ok: false,
        title: '敲錯零件',
        body: spec.badTokenHints[tokenIdx] ?? '這個字沒問題，往動詞或助動詞附近找！',
      });
      return;
    }
    setWrongToken(null);
    setSelectedToken(tokenIdx);
    setFeedback(null);
    playClamp(soundEnabled);
  };

  const applyTool = useCallback(
    (opt: RepairOption) => {
      if (phase !== 'playing' || !current?.repair || paused) return;
      if (!opt.correct) {
        setHadMistakeCurrent(true);
        setStreak(0);
        const nextShields = shields - 1;
        setShields(nextShields);
        triggerShake();
        triggerSparks('red');
        playErr(soundEnabled);
        setFeedback({ ok: false, title: '工具不符', body: opt.note });
        if (nextShields <= 0) {
          setMissedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
          onAttemptRecorded(current.id, current.ruleId, true, 0);
          setPhase('gameover');
        }
        return;
      }

      hitStopUntilRef.current = performance.now() + 70;
      const nextStreak = hadMistakeCurrent ? 0 : streak + 1;
      const speedBonus = speed === 'rush' ? 40 : speed === 'normal' ? 20 : 0;
      const gained = 100 + nextStreak * 25 + speedBonus;
      setScore((s) => s + gained);
      setStreak(nextStreak);
      setBestCombo((b) => Math.max(b, nextStreak));
      setStampText('PASS');
      setResolvedTokenText(opt.result);
      triggerSparks('gold');
      playOk(soundEnabled, nextStreak);
      if (hadMistakeCurrent) {
        setMissedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
      }
      onAttemptRecorded(current.id, current.ruleId, hadMistakeCurrent, nextStreak);
      setFeedback({ ok: true, title: `修復成功 +${gained}`, body: `${opt.note} ｜ ${current.after}` });
      setPhase('resolved');
    },
    [current, hadMistakeCurrent, onAttemptRecorded, paused, phase, shields, soundEnabled, speed, streak, triggerShake, triggerSparks],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && phase === 'playing') {
        const tag = (document.activeElement as HTMLElement | null)?.tagName;
        if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === 'Enter' && phase === 'resolved') {
        advancePlate();
      } else if (phase === 'playing' && selectedToken !== null && current?.repair) {
        const num = Number(e.key);
        if (num >= 1 && num <= current.repair.options.length) {
          applyTool(current.repair.options[num - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advancePlate, applyTool, current, phase, selectedToken]);

  const dangerHot = progress >= 0.75 && speed !== 'calm' && phase === 'playing';
  const plateLeftPct = speed === 'calm' ? 16 : 4 + progress * 56;

  return (
    <section className={`factory-shell${shaking ? ' fx-shake' : ''}`} aria-label={title}>
      <div className="factory-hud">
        <div className="gauge-group">
          <span className="gauge">{title}</span>
          <span className="gauge">分數 <strong>{score}</strong></span>
          <span className={`gauge${streak >= 3 ? ' hot' : ''}`}>連擊 <strong>x{streak}</strong></span>
          <span className="gauge">
            護盾{' '}
            <span className="pips" aria-label={`剩餘護盾 ${shields}`}>
              {[0, 1, 2].map((i) => (
                <i key={i} className={i < shields ? 'pip on' : 'pip'} />
              ))}
            </span>
          </span>
          {phase === 'playing' && <span className="gauge">{idx + 1}/{deck.length}</span>}
        </div>
        <div className="factory-controls">
          <select className="brass-select" value={speed} onChange={(e) => setSpeed(e.target.value as BeltSpeed)}>
            {(Object.keys(SPEED_LABELS) as BeltSpeed[]).map((k) => (
              <option key={k} value={k}>{SPEED_LABELS[k]}</option>
            ))}
          </select>
          {phase === 'playing' && (
            <button type="button" className="brass-btn" onClick={() => setPaused((p) => !p)}>
              {paused ? '恢復 (Space)' : '急停 (Space)'}
            </button>
          )}
        </div>
      </div>

      <div className={`factory-stage${dangerHot ? ' danger' : ''}`}>
        <div className="furnace-gate" aria-hidden="true">
          <span className="furnace-label">句法<br />熔爐</span>
          <div className="furnace-glow" />
        </div>

        <div className="belt-track">
          <div className={`belt-stripes${phase === 'playing' && !paused && speed !== 'calm' ? ' rolling' : ''}`} />
        </div>

        {sparkKind !== 'none' && (
          <div className={`sparks ${sparkKind}`} aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} style={{ '--i': i } as React.CSSProperties} />
            ))}
          </div>
        )}

        {phase === 'idle' && (
          <div className="stage-overlay">
            <h2 className="overlay-title">{title}</h2>
            <p className="overlay-sub">
              句子正滑向高溫熔爐。點擊<strong>錯誤單字</strong>鉗住句件（自動慢動作），再用熱鍵{' '}
              <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> 或點擊工具章完成搶修。
            </p>
            <button type="button" className="stamp-cta" onClick={() => startGame()}>
              啟動輸送帶（{repairPool.length} 道錯句）
            </button>
          </div>
        )}

        {(phase === 'gameover' || phase === 'cleared') && (
          <div className="stage-overlay">
            <h2 className="overlay-title">{phase === 'cleared' ? '全線搶修完成！' : '鍋爐過熱停機'}</h2>
            <p className="overlay-sub">
              總分 {score} ｜ 最高連擊 x{bestCombo} ｜ 失誤 {missedIds.length} 題
            </p>
            <div className="overlay-actions">
              <button type="button" className="stamp-cta" onClick={() => startGame()}>重新開機</button>
              {missedIds.length > 0 && (
                <button type="button" className="brass-btn" onClick={() => startGame(repairPool.filter((q) => missedIds.includes(q.id)))}>
                  只重修失誤句 ({missedIds.length})
                </button>
              )}
            </div>
          </div>
        )}

        {(phase === 'playing' || phase === 'resolved') && current?.repair && (
          <>
            <div className="plate-zh">
              <span className="zh-tag">{current.sourceRef}</span>
              {current.zh}
            </div>
            <div
              className={`sentence-plate${selectedToken !== null ? ' clamped' : ''}${stampText === 'PASS' ? ' passed' : ''}`}
              style={{ left: `${plateLeftPct}%` }}
            >
              {stampText && <div className={`ink-stamp ${stampText.toLowerCase()}`}>{stampText}</div>}
              {current.repair.tokens.map((word, tIdx) => {
                const isPunct = word === '.' || word === '?';
                const isTargetDone = phase === 'resolved' && tIdx === current.repair!.targetIndex;
                const isSecondary =
                  phase === 'resolved' &&
                  current.repair!.secondaryPatch &&
                  current.repair!.secondaryPatch.index === tIdx;
                const text = isTargetDone
                  ? resolvedTokenText || word
                  : isSecondary
                    ? current.repair!.secondaryPatch!.text
                    : word;
                const cls = ['plate-word'];
                if (isPunct) cls.push('punct');
                if (selectedToken === tIdx && phase === 'playing') cls.push('clamped');
                if (wrongToken === tIdx && phase === 'playing') cls.push('wrong');
                if (isTargetDone && resolvedTokenText === '') cls.push('deleted');
                else if (isTargetDone || isSecondary) cls.push('fixed');
                return (
                  <button
                    key={`${current.id}-w-${tIdx}`}
                    type="button"
                    className={cls.join(' ')}
                    disabled={isPunct || phase !== 'playing' || paused}
                    onClick={() => handleTokenClick(tIdx)}
                  >
                    {text}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {speed !== 'calm' && (phase === 'playing' || phase === 'resolved') && (
        <div className="heat-meter">
          <div className={`heat-fill${dangerHot ? ' danger' : ''}`} style={{ width: `${Math.min(100, progress * 100)}%` }} />
        </div>
      )}

      {phase === 'playing' && selectedToken !== null && current?.repair && (
        <div className="tool-deck">
          <div className="tool-title">已鉗住「{current.repair.tokens[selectedToken]}」— 選擇修復工具章：</div>
          <div className="tool-row">
            {current.repair.options.map((opt, oIdx) => (
              <button key={opt.label} type="button" className="tool-stamp" onClick={() => applyTool(opt)}>
                <kbd>{oIdx + 1}</kbd> {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {feedback && (
        <div className={`workshop-log ${feedback.ok ? 'ok' : 'err'}`}>
          <div><strong>{feedback.title}</strong> — {feedback.body}</div>
          {phase === 'resolved' && (
            <button type="button" className="stamp-cta small" onClick={advancePlate}>
              下一件 (Enter) →
            </button>
          )}
        </div>
      )}
    </section>
  );
}
