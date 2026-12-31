import assert from 'node:assert/strict';
import { arraysEqual, shuffle } from '../src/utils/deck.ts';
import {
  calcStars,
  createInitialProgress,
  exportProgressJson,
  importProgressJson,
  recordAttempt,
} from '../src/utils/storage.ts';

// 1. Progress recording & streak tracking
const p0 = createInitialProgress();
assert.equal(p0.schemaVersion, 1);
assert.equal(p0.totalCompleted, 0);

const p1 = recordAttempt(p0, 'ch1-01', 'ch1-r1', true, 0);
assert.equal(p1.totalCompleted, 1);
assert.equal(p1.questionMisses['ch1-01'], 1);
assert.equal(p1.ruleStats['ch1-r1'].attempts, 1);
assert.equal(p1.ruleStats['ch1-r1'].misses, 1);

const p2 = recordAttempt(p1, 'ch1-01', 'ch1-r1', false, 3);
assert.equal(p2.totalCompleted, 2);
assert.equal(p2.bestStreak, 3);
assert.equal(p2.questionMisses['ch1-01'], 0);
assert.equal(p2.ruleStats['ch1-r1'].attempts, 2);
assert.equal(p2.ruleStats['ch1-r1'].misses, 1);

// 2. JSON export/import roundtrip & invalid input rejection
const roundtrip = importProgressJson(exportProgressJson(p2));
assert.ok(roundtrip !== null);
assert.equal(roundtrip.totalCompleted, 2);
assert.equal(roundtrip.bestStreak, 3);
assert.equal(importProgressJson('{"schemaVersion": 99}'), null);
assert.equal(importProgressJson('not json'), null);
assert.equal(importProgressJson('[]'), null);
const corrupted = importProgressJson(
  JSON.stringify({
    schemaVersion: 1,
    totalCompleted: -5,
    bestStreak: -2,
    questionMisses: ['bad'],
    ruleStats: { 'ch1-r1': 'not-an-object', 'ch1-r2': { attempts: -1, misses: 2, lastPracticedAt: 100 } },
    chapterStars: { 1: 99, 2: -1 },
  }),
);
assert.ok(corrupted !== null);
assert.equal(corrupted.totalCompleted, 0);
assert.equal(corrupted.bestStreak, 0);
assert.deepEqual(corrupted.questionMisses, {});
assert.equal(corrupted.ruleStats['ch1-r1'], undefined);
assert.equal(corrupted.ruleStats['ch1-r2'].attempts, 0);
assert.equal(corrupted.chapterStars[1], 3);
assert.equal(corrupted.chapterStars[2], 0);

// 3. Star thresholds
assert.equal(calcStars(0, 0), 0);
assert.equal(calcStars(10, 0), 3);
assert.equal(calcStars(10, 1), 3);
assert.equal(calcStars(10, 3), 2);
assert.equal(calcStars(10, 5), 1);

// 4. Array comparison & non-mutating shuffle
assert.equal(arraysEqual(['I', 'like', 'you'], ['I', 'like', 'you']), true);
assert.equal(arraysEqual(['I', 'like'], ['I', 'love']), false);
const orig = [1, 2, 3, 4, 5];
const shuffled = shuffle(orig);
assert.deepEqual(orig, [1, 2, 3, 4, 5]);
assert.equal(shuffled.length, 5);
assert.deepEqual([...shuffled].sort(), [1, 2, 3, 4, 5]);

console.log('ALL LOGIC CHECKS PASSED');
