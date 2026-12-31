import { useEffect, useMemo, useRef, useState } from 'react';
import '../styles/court.css';
import type { SeedQuestion } from '../types/grammar';
import { shuffle } from '../utils/deck';
import { playClick, playErr, playLevelClear, playOk } from '../utils/sound';

interface EvidenceItem {
  id: string;
  code: string;
  title: string;
  summary: string;
}

const WITNESS_BY_RULE: Record<string, { name: string; excuse: string }> = {
  'ch1-r1': { name: '直譯慣犯', excuse: '可是中文明明說「我是…」，多放一個 be 動詞比較順啊！' },
  'ch1-r2': { name: '雙動詞常客', excuse: '我想表達兩個動作，直接排在一起錯在哪？' },
  'ch1-r3': { name: '漏 s 慣犯', excuse: '動詞原形多乾淨，幹嘛特別加一個 s？' },
  'ch1-r4': { name: '直接否定犯', excuse: '中文加個「不」就好，英文直接放 not 不行嗎？' },
  'ch1-r5': { name: '時態過頭先生', excuse: '整句都在講過去的事，to 後面我也跟著變形才一致吧！' },
  'ch1-r6': { name: '雙重變化騙子', excuse: '前面放了助動詞，後面動詞也順手變形應該更保險！' },
  'ch1-r7': { name: '漏字速記員', excuse: '問號都在句尾了，還要多塞一個助動詞幹嘛？' },
  'ch1-r8': { name: '主詞混亂官', excuse: '反正都是 do，搭配 Jack 應該也差不多吧！' },
  'ch3-past-cont': { name: '時空錯亂者', excuse: '雖然昨天發生，但我覺得用現在進行式很有臨場感！' },
  'ch3-freq': { name: '習慣誤判員', excuse: '雨已經下過了，我用過去式 rained 很合理啊！' },
  'ch5-will': { name: '未來混亂官', excuse: 'will 後面再放過去式應該不會撞車吧？' },
  'ch6-neg': { name: '直接否定犯', excuse: '中文直接說「他不知道」，所以我寫 He not knows！' },
};

const DEFAULT_EVIDENCE_POOL: EvidenceItem[] = [
  { id: 'ch1-r1', code: '法典 R1', title: '雙動詞不可連用', summary: '單一子句不可直接並排兩個一般/be 動詞。' },
  { id: 'ch1-r2', code: '法典 R2', title: '後者加 to 或 -ing', summary: '兩動詞連用時，後者需改不定詞或動名詞。' },
  { id: 'ch1-r3', code: '法典 R3', title: '三單現動詞加 s', summary: '主詞為第三人稱單數現在式，動詞需加 s。' },
  { id: 'ch1-r4', code: '法典 R4', title: '否定句需助動詞', summary: '一般動詞否定不可直接加 not，需補 do/does/did。' },
  { id: 'ch1-r5', code: '法典 R5', title: 'to 後接原形動詞', summary: '不定詞 to 後面永遠只接原形動詞。' },
  { id: 'ch1-r6', code: '法典 R6', title: '助動詞吸走變化', summary: 'do/does/did/can/will/may 後接原形動詞。' },
  { id: 'ch1-r7', code: '法典 R7', title: '一般問句需助動詞', summary: '除了 be 動詞外，問句必須補上助動詞。' },
  { id: 'ch1-r8', code: '法典 R8', title: 'be / have 主詞變化', summary: '助動詞與 be/have 必須配合主詞人稱與單複數。' },
  { id: 'ch3-past-cont', code: '法典 Ch.3', title: '過去進行式對齊', summary: '過去某時刻正在進行需用 was/were + V-ing。' },
  { id: 'ch3-freq', code: '法典 Ch.3', title: '經常性事實用現在式', summary: 'very often 等頻率詞搭配簡單現在式。' },
  { id: 'ch5-will', code: '法典 Ch.5', title: 'will 後接原形', summary: '未來式助動詞 will 後面必須接原形動詞。' },
  { id: 'ch6-neg', code: '法典 Ch.6', title: '三單否定 does not', summary: '否定句用 does not 並將主要動詞還原原形。' },
];

function WitnessAvatar({ mood }: { mood: 'smug' | 'nervous' | 'broken' }) {
  const browLeft = mood === 'smug' ? 'M32 34 L48 38' : mood === 'nervous' ? 'M32 38 L48 32' : 'M32 40 L48 34';
  const browRight = mood === 'smug' ? 'M72 38 L88 34' : mood === 'nervous' ? 'M72 32 L88 38' : 'M72 34 L88 40';
  const mouth = mood === 'smug' ? 'M46 66 Q60 76 74 64' : mood === 'nervous' ? 'M48 70 Q60 62 72 70' : 'M46 72 L74 66';
  const bodyColor = mood === 'broken' ? '#64748b' : '#475569';
  return (
    <svg width="110" height="106" viewBox="0 0 120 116" aria-hidden="true">
      <rect x="24" y="80" width="72" height="34" rx="18" fill={bodyColor} stroke="#d9a441" strokeWidth="2.5" />
      <circle cx="60" cy="48" r="32" fill="#f5d0a9" stroke="#5b3b18" strokeWidth="2.5" />
      <path d={browLeft} stroke="#1f1712" strokeWidth="3.5" strokeLinecap="round" />
      <path d={browRight} stroke="#1f1712" strokeWidth="3.5" strokeLinecap="round" />
      {mood === 'broken' ? (
        <>
          <text x="38" y="54" fontSize="14" fontWeight="900" fill="#1f1712">×</text>
          <text x="68" y="54" fontSize="14" fontWeight="900" fill="#1f1712">×</text>
        </>
      ) : (
        <>
          <circle cx="44" cy="49" r={mood === 'nervous' ? 5 : 4} fill="#1f1712" />
          <circle cx="76" cy="49" r={mood === 'nervous' ? 5 : 4} fill="#1f1712" />
        </>
      )}
      <path d={mouth} fill="none" stroke="#1f1712" strokeWidth="3.5" strokeLinecap="round" />
      {mood === 'nervous' && <path d="M88 30 Q95 40 88 46 Q81 40 88 30 Z" fill="#38bdf8" />}
    </svg>
  );
}

interface ObjectionCourtProps {
  questions: SeedQuestion[];
  title?: string;
  soundEnabled: boolean;
  onAttemptRecorded?: (questionId: string, ruleId: string, hadMistake: boolean, streak: number) => void;
  onFinishRun?: (summary: { total: number; missedIds: string[] }) => void;
  onSwitchToPbp?: () => void;
}

export function ObjectionCourt({
  questions,
  title = '異議！改錯法庭',
  soundEnabled,
  onAttemptRecorded,
  onFinishRun,
  onSwitchToPbp,
}: ObjectionCourtProps) {
  const casePool = useMemo(() => questions.filter((q) => Boolean(q.repair)), [questions]);
  const [deck, setDeck] = useState<SeedQuestion[]>(() => shuffle(casePool));
  const [idx, setIdx] = useState(0);
  const [trust, setTrust] = useState(3);
  const [streak, setStreak] = useState(0);
  const [pickedWord, setPickedWord] = useState<number | null>(null);
  const [stage, setStage] = useState<'examine' | 'evidence' | 'won' | 'lost' | 'cleared'>('examine');
  const [pressed, setPressed] = useState(false);
  const [hadMistakeCurrent, setHadMistakeCurrent] = useState(false);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [shout, setShout] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [shake, setShake] = useState(false);
  const [log, setLog] = useState<{ ok: boolean; text: string } | null>(null);

  const current = deck[idx];
  const witness = current
    ? (WITNESS_BY_RULE[current.ruleId] ?? { name: '中式英文證人', excuse: '照中文直接翻譯應該沒錯吧？' })
    : { name: '證人', excuse: '' };

  const evidenceOptions = useMemo(() => {
    if (!current) return [];
    const correctEv =
      DEFAULT_EVIDENCE_POOL.find((e) => e.id === current.ruleId) ?? {
        id: current.ruleId,
        code: `Ch.${current.chapter}`,
        title: current.ruleLabel,
        summary: '依本章規則修正這項動詞衝突。',
      };
    const others = shuffle(DEFAULT_EVIDENCE_POOL.filter((e) => e.id !== correctEv.id)).slice(0, 4);
    return shuffle([correctEv, ...others]);
  }, [current]);

  const mood: 'smug' | 'nervous' | 'broken' =
    stage === 'won' ? 'broken' : stage === 'evidence' ? 'nervous' : 'smug';

  const impactTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const id of impactTimersRef.current) window.clearTimeout(id);
    };
  }, []);

  const triggerImpact = (text: string) => {
    for (const id of impactTimersRef.current) window.clearTimeout(id);
    setShout(text);
    setFlash(true);
    setShake(true);
    impactTimersRef.current = [
      window.setTimeout(() => setFlash(false), 360),
      window.setTimeout(() => setShake(false), 320),
      window.setTimeout(() => setShout(null), 500),
    ];
  };

  const resetAll = (custom?: SeedQuestion[]) => {
    setDeck(shuffle(custom && custom.length > 0 ? custom : casePool));
    setIdx(0);
    setTrust(3);
    setStreak(0);
    setPickedWord(null);
    setStage('examine');
    setPressed(false);
    setHadMistakeCurrent(false);
    setMissedIds([]);
    setLog(null);
    playClick(soundEnabled);
  };

  const handleObjection = () => {
    if (stage !== 'examine' || !current?.repair) return;
    if (pickedWord === null) {
      setLog({ ok: false, text: '先在證詞中點選你認為有破綻的單字，再拍桌異議！' });
      return;
    }
    if (pickedWord !== current.repair.targetIndex) {
      const nextTrust = trust - 1;
      setTrust(nextTrust);
      setStreak(0);
      setHadMistakeCurrent(true);
      playErr(soundEnabled);
      triggerImpact('駁回！');
      const hint = current.repair.badTokenHints[pickedWord] ?? '這個字沒有明顯破綻，再檢查動詞或助動詞！';
      setLog({ ok: false, text: `法官：「${hint}」` });
      if (nextTrust <= 0) {
        onAttemptRecorded?.(current.id, current.ruleId, true, 0);
        setMissedIds((m) => (m.includes(current.id) ? m : [...m, current.id]));
        setStage('lost');
      }
      return;
    }
    playOk(soundEnabled, 3);
    triggerImpact('異議！');
    setLog({ ok: true, text: '抓到破綻！現在從下方「法典證物」出示正確規則擊破證人。' });
    setStage('evidence');
  };

  const handlePresent = (ev: EvidenceItem) => {
    if (stage !== 'evidence' || !current) return;
    if (ev.id !== current.ruleId) {
      const nextTrust = trust - 1;
      setTrust(nextTrust);
      setStreak(0);
      setHadMistakeCurrent(true);
      playErr(soundEnabled);
      triggerImpact('證物不符');
      setLog({ ok: false, text: `「${ev.title}」無法反駁這個破綻，再挑一次！` });
      if (nextTrust <= 0) {
        onAttemptRecorded?.(current.id, current.ruleId, true, 0);
        setMissedIds((m) => (m.includes(current.id) ? m : [...m, current.id]));
        setStage('lost');
      }
      return;
    }
    const nextStreak = hadMistakeCurrent ? 0 : streak + 1;
    setStreak(nextStreak);
    if (hadMistakeCurrent) {
      setMissedIds((m) => (m.includes(current.id) ? m : [...m, current.id]));
    }
    onAttemptRecorded?.(current.id, current.ruleId, hadMistakeCurrent, nextStreak);
    playLevelClear(soundEnabled);
    triggerImpact('完全擊破！');
    const fixNote = current.repair?.options.find((o) => o.correct)?.note ?? '';
    setLog({ ok: true, text: `${fixNote} 正確句：${current.after}` });
    setStage('won');
  };

  const handleNext = () => {
    if (idx + 1 >= deck.length) {
      setStage('cleared');
      playLevelClear(soundEnabled);
      onFinishRun?.({ total: deck.length, missedIds });
      return;
    }
    setIdx((i) => i + 1);
    setPickedWord(null);
    setPressed(false);
    setHadMistakeCurrent(false);
    setLog(null);
    setStage('examine');
  };

  if (casePool.length === 0) {
    return (
      <section className="court-shell">
        <div className="court-summary">
          <h2 style={{ margin: '0 0 8px', color: '#fde047' }}>本章節沒有改錯案</h2>
          <p style={{ margin: '0 0 16px', color: '#e7e5e4' }}>
            本章節題目以「中翻英 / 句型」為主，請切換到「拼出個字」軌道進行練習。
          </p>
          {onSwitchToPbp && (
            <button type="button" className="court-btn gold" onClick={onSwitchToPbp}>
              前往拼出個字 →
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className={`court-shell${flash ? ' court-flash' : ''}${shake ? ' court-shake' : ''}`} aria-label={title}>
      {shout && <div className="court-shout">{shout}</div>}

      <div className="court-hud">
        <span className="court-badge">{title}（{deck.length} 案）</span>
        <div className="court-trust">
          <span>案號 {Math.min(idx + 1, deck.length)}/{deck.length}</span>
          <span style={{ marginLeft: 8 }}>信任度</span>
          {[0, 1, 2].map((i) => (
            <i key={i} className={`court-pip${i < trust ? ' on' : ''}`} />
          ))}
        </div>
      </div>

      {stage === 'cleared' || stage === 'lost' ? (
        <div className="court-summary">
          <h2 style={{ margin: '0 0 8px', color: '#fde047' }}>
            {stage === 'cleared' ? '全案審理終結！' : '審判休庭（信任度歸零）'}
          </h2>
          <p style={{ margin: '0 0 16px', color: '#e7e5e4' }}>
            一次擊破 {deck.length - missedIds.length}/{deck.length} 案 ｜ 剩餘信任度 {trust}/3
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="court-btn gold" onClick={() => resetAll()}>
              重新開庭
            </button>
            {missedIds.length > 0 && (
              <button type="button" className="court-btn" onClick={() => resetAll(casePool.filter((q) => missedIds.includes(q.id)))}>
                只重審失誤案 ({missedIds.length})
              </button>
            )}
          </div>
        </div>
      ) : current?.repair ? (
        <>
          <div className="court-stage">
            <div className="court-witness">
              <WitnessAvatar mood={mood} />
              <span className="court-witness-name">{witness.name}</span>
            </div>

            <div className="court-bubble">
              <div className="court-zh">{current.sourceRef} · 中文原意：「{current.zh}」</div>
              <div className="court-statement">
                {current.repair.tokens.map((w, i) => {
                  const isPunct = w === '.' || w === '?';
                  return (
                    <button
                      key={`${current.id}-${i}`}
                      type="button"
                      className={`court-word${isPunct ? ' punct' : ''}${pickedWord === i ? ' picked' : ''}`}
                      disabled={isPunct || stage !== 'examine'}
                      onClick={() => {
                        setPickedWord(i);
                        playClick(soundEnabled);
                      }}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
              {stage === 'examine' && (
                <div style={{ fontSize: 12, color: '#78350f' }}>
                  提示：先點選證詞中的破綻單字，再按下「拍桌：異議！」
                </div>
              )}
            </div>
          </div>

          {pressed && (
            <div className="court-press-box">
              <strong>{witness.name}狡辯：</strong>「{witness.excuse}」
            </div>
          )}

          {stage === 'examine' && (
            <div className="court-actions">
              <button type="button" className="court-btn" onClick={() => { setPressed(true); playClick(soundEnabled); }}>
                追問（Press · 零扣血）
              </button>
              <button type="button" className="court-btn objection" onClick={handleObjection}>
                拍桌：異議！(OBJECTION!)
              </button>
            </div>
          )}

          {stage === 'evidence' && (
            <div className="court-evidence">
              <div className="court-evidence-title">出示法典證物，擊破這項矛盾：</div>
              <div className="court-evidence-grid">
                {evidenceOptions.map((ev) => (
                  <button key={ev.id} type="button" className="court-ev-card" onClick={() => handlePresent(ev)}>
                    <strong>{ev.code} · {ev.title}</strong>
                    <span>{ev.summary}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {log && <div className={`court-log ${log.ok ? 'ok' : 'err'}`}>{log.text}</div>}

          {stage === 'won' && (
            <div className="court-actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="court-btn gold" onClick={handleNext}>
                {idx + 1 >= deck.length ? '結案報告 →' : '下一位證人 →'}
              </button>
            </div>
          )}
        </>
      ) : null}
    </section>
  );
}
