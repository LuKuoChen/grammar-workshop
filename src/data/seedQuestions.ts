import type { SeedQuestion } from '../types/grammar';
import { EXTRA_SEED_QUESTIONS } from './seedQuestionsExtra';

// Verified Seed Bank sourced directly from:
// "English Basic Grammar Written Specially for Chinese Speakers" (Lee & Hai)
// Note: The 188-page PDF edition omits the printed answer key; all answers below
// were verified against the book's stated chapter rules.
export const SEED_QUESTIONS: SeedQuestion[] = [
  // --- Chapter 1: Fundamental Rules (Rules 1-8 & Exercise 1) ---
  {
    id: 'ch1-01',
    chapter: 1,
    ruleId: 'ch1-r1',
    ruleLabel: 'Ch.1 規則 1：雙動詞不可連用',
    sourceRef: '第 1 章 練習一 #1',
    zh: '我喜歡我的父母。',
    before: '* I am like my parent.',
    after: 'I like my parent.',
    repair: {
      tokens: ['I', 'am', 'like', 'my', 'parent', '.'],
      targetIndex: 1,
      badTokenHints: {
        0: '主詞 I 正確。',
        2: 'like 是本句主要動詞，不該刪掉。',
        3: 'my 正確。',
      },
      options: [
        { label: '刪除 am', result: '', correct: true, note: '英文不可將 am 與 like 兩個動詞直接連在一起。' },
        { label: 'am 改為 is', result: 'is', correct: false, note: '仍舊是雙動詞連用錯誤。' },
        { label: 'am 改為 do', result: 'do', correct: false, note: '肯定句一般不加助動詞 do。' },
      ],
    },
    rebuild: {
      correctTokens: ['I', 'like', 'my', 'parent', '.'],
      distractors: ['am', 'likes'],
    },
    blitz: {
      prompt: '哪一句符合「雙動詞不可連用」？',
      options: [
        { text: 'I am like my parent.', correct: false },
        { text: 'I like my parent.', correct: true },
      ],
      reason: 'am 與 like 都是動詞，不可直接連用。',
    },
    transform: {
      baseSentence: 'I like my parent.',
      instruction: '改寫為否定句',
      correctSentence: 'I do not like my parent.',
      choices: ['I do not like my parent.', 'I not like my parent.', 'I am not like my parent.'],
      reason: '一般動詞否定句必須借助助動詞 do。',
    },
  },
  {
    id: 'ch1-02',
    chapter: 1,
    ruleId: 'ch1-r2',
    ruleLabel: 'Ch.1 規則 2：雙動詞後者加 to 或 -ing',
    sourceRef: '第 1 章 規則 2 例句',
    zh: '我討厭吃魚。',
    before: '* I hate eat fish.',
    after: 'I hate to eat fish. / I hate eating fish.',
    repair: {
      tokens: ['I', 'hate', 'eat', 'fish', '.'],
      targetIndex: 2,
      badTokenHints: {
        0: '主詞 I 正確。',
        1: 'hate 是主要動詞，需要處理的是第二個動詞。',
        3: 'fish 當受詞正確。',
      },
      options: [
        { label: '改為 to eat', result: 'to eat', correct: true, note: '雙動詞必須連用時，後者加 to 形成不定詞。' },
        { label: '改為 eating', result: 'eating', correct: true, note: '合法雙解！hate eating 也完全正確。' },
        { label: '改為 eats', result: 'eats', correct: false, note: '加 s 仍是一般動詞，依然衝突。' },
      ],
    },
    rebuild: {
      correctTokens: ['I', 'hate', 'to', 'eat', 'fish', '.'],
      alternateTokens: [['I', 'hate', 'eating', 'fish', '.']],
      distractors: ['eats', 'ate'],
    },
    blitz: {
      prompt: '哪一句正確？',
      options: [
        { text: 'I hate eat fish.', correct: false },
        { text: 'I hate eating fish.', correct: true },
      ],
      reason: '第二個動詞必須加 to 或改 -ing。',
    },
  },
  {
    id: 'ch1-03',
    chapter: 1,
    ruleId: 'ch1-r3',
    ruleLabel: 'Ch.1 規則 3：三單現動詞加 s',
    sourceRef: '第 1 章 規則 3 例句',
    zh: '他寫得很好。',
    before: '* He write very well.',
    after: 'He writes very well.',
    repair: {
      tokens: ['He', 'write', 'very', 'well', '.'],
      targetIndex: 1,
      badTokenHints: {
        0: '主詞 He 正確，注意它對動詞的影響。',
        2: 'very 正確。',
        3: 'well 正確。',
      },
      options: [
        { label: '改為 writes', result: 'writes', correct: true, note: '第三人稱單數現在式，動詞必須加 s。' },
        { label: '改為 writing', result: 'writing', correct: false, note: '缺少 be 動詞，不能單獨當謂語。' },
        { label: '改為 to write', result: 'to write', correct: false, note: '整句會失去主要動詞。' },
      ],
    },
    rebuild: {
      correctTokens: ['He', 'writes', 'very', 'well', '.'],
      distractors: ['write', 'writing'],
    },
    transform: {
      baseSentence: 'He writes very well.',
      instruction: '改寫為否定句',
      correctSentence: 'He does not write very well.',
      choices: [
        'He does not write very well.',
        'He does not writes very well.',
        'He not writes very well.',
      ],
      reason: '三單否定用 does not，後面動詞必須還原為原形 write。',
    },
  },
  {
    id: 'ch1-04',
    chapter: 1,
    ruleId: 'ch1-r4',
    ruleLabel: 'Ch.1 規則 4：否定句需助動詞',
    sourceRef: '第 1 章 規則 4 例句',
    zh: '我不愛你。',
    before: '* I not love you.',
    after: 'I do not love you.',
    repair: {
      tokens: ['I', 'not', 'love', 'you', '.'],
      targetIndex: 1,
      badTokenHints: {
        0: '主詞 I 正確。',
        2: 'love 已是原形。',
        3: 'you 正確。',
      },
      options: [
        { label: '改為 do not', result: 'do not', correct: true, note: '不可直接加 not，必須使用助動詞 do。' },
        { label: '改為 am not', result: 'am not', correct: false, note: 'am 與 love 會變成雙動詞衝突。' },
        { label: '改為 no', result: 'no', correct: false, note: 'no 不能用來否定動詞。' },
      ],
    },
    rebuild: {
      correctTokens: ['I', 'do', 'not', 'love', 'you', '.'],
      distractors: ['am', 'does'],
    },
    blitz: {
      prompt: '「我不愛你」哪一句正確？',
      options: [
        { text: 'I not love you.', correct: false },
        { text: 'I do not love you.', correct: true },
      ],
      reason: '一般動詞否定句需要助動詞 do / does / did。',
    },
  },
  {
    id: 'ch1-05',
    chapter: 1,
    ruleId: 'ch1-r5',
    ruleLabel: 'Ch.1 規則 5：to 後接原形動詞',
    sourceRef: '第 1 章 練習一 #15',
    zh: '我當時想去我媽媽家。',
    before: "* I wanted to went to my mother's home.",
    after: "I wanted to go to my mother's home.",
    repair: {
      tokens: ['I', 'wanted', 'to', 'went', 'home', '.'],
      targetIndex: 3,
      badTokenHints: {
        1: 'wanted 已正確表示過去式。',
        2: '檢查不定詞 to 後面接著什麼。',
      },
      options: [
        { label: '改為 go', result: 'go', correct: true, note: '不定詞 to 後面永遠接原形動詞，即使整句是過去式。' },
        { label: '改為 going', result: 'going', correct: false, note: '此處 to 為不定詞記號，不接 -ing。' },
        { label: '改為 goes', result: 'goes', correct: false, note: 'to 後必須使用原形。' },
      ],
    },
    rebuild: {
      correctTokens: ['I', 'wanted', 'to', 'go', 'home', '.'],
      distractors: ['went', 'going'],
    },
    blitz: {
      prompt: '哪一句符合不定詞規則？',
      options: [
        { text: 'I wanted to went home.', correct: false },
        { text: 'I wanted to go home.', correct: true },
      ],
      reason: '不定詞 to 後面必須用原形 go。',
    },
  },
  {
    id: 'ch1-06',
    chapter: 1,
    ruleId: 'ch1-r6',
    ruleLabel: 'Ch.1 規則 6：助動詞後接原形',
    sourceRef: '第 1 章 練習一 #17',
    zh: '我昨晚沒吃晚餐。',
    before: '* I did not ate dinner.',
    after: 'I did not eat dinner.',
    repair: {
      tokens: ['I', 'did', 'not', 'ate', 'dinner', '.'],
      targetIndex: 3,
      badTokenHints: {
        1: 'did 已表達過去式。',
        2: 'not 位置正確。',
      },
      options: [
        { label: '改為 eat', result: 'eat', correct: true, note: '助動詞 did 後面必須接原形動詞 eat。' },
        { label: '改為 eaten', result: 'eaten', correct: false, note: '過去分詞搭配 have 或 be，不搭配 did。' },
        { label: '改為 eating', result: 'eating', correct: false, note: 'did 後不接進行式 -ing。' },
      ],
    },
    rebuild: {
      correctTokens: ['I', 'did', 'not', 'eat', 'dinner', '.'],
      distractors: ['ate', 'do'],
    },
    transform: {
      baseSentence: 'I ate dinner.',
      instruction: '改寫為過去否定句',
      correctSentence: 'I did not eat dinner.',
      choices: ['I did not eat dinner.', 'I did not ate dinner.', 'I not ate dinner.'],
      reason: 'did 已承擔過去式，主要動詞必須還原成 eat。',
    },
  },
  {
    id: 'ch1-07',
    chapter: 1,
    ruleId: 'ch1-r6',
    ruleLabel: 'Ch.1 規則 6：助動詞後接原形',
    sourceRef: '第 1 章 練習一 #22',
    zh: '他不去上班。',
    before: '* He does not goes to work.',
    after: 'He does not go to work.',
    repair: {
      tokens: ['He', 'does', 'not', 'goes', 'to', 'work', '.'],
      targetIndex: 3,
      badTokenHints: {
        0: 'He 正確，但請注意三單變化由誰承擔。',
        1: 'does 已經加上 es 了。',
      },
      options: [
        { label: '改為 go', result: 'go', correct: true, note: '陷阱突破！s 變化已交給 does，後面的主要動詞必須還原為 go。' },
        { label: '改為 went', result: 'went', correct: false, note: '助動詞後不可接過去式。' },
        { label: '改為 going', result: 'going', correct: false, note: 'does 後必須接原形。' },
      ],
    },
    blitz: {
      prompt: '哪一句沒有重複變化？',
      options: [
        { text: 'He does not goes to work.', correct: false },
        { text: 'He does not go to work.', correct: true },
      ],
      reason: '助動詞 does 已經標記三單，後面必須用原形 go。',
    },
  },
  {
    id: 'ch1-08',
    chapter: 1,
    ruleId: 'ch1-r5',
    ruleLabel: 'Ch.1 規則 5：to 後接原形動詞',
    sourceRef: '第 1 章 練習一 #16',
    zh: '我不喜歡游泳。',
    before: '* I do not like to swimming.',
    after: 'I do not like to swim.',
    repair: {
      tokens: ['I', 'do', 'not', 'like', 'to', 'swimming', '.'],
      targetIndex: 5,
      badTokenHints: {
        3: 'like 正確。',
        4: '此題示範修復後面的 swimming，讓它配合 to。',
      },
      options: [
        { label: '改為 swim', result: 'swim', correct: true, note: '不可混用 to 與 -ing。to 後必須接原形 swim。' },
        { label: '改為 swam', result: 'swam', correct: false, note: 'to 後不可接過去式。' },
        { label: '改為 swims', result: 'swims', correct: false, note: 'to 後不可加 s。' },
      ],
    },
    rebuild: {
      correctTokens: ['I', 'do', 'not', 'like', 'to', 'swim', '.'],
      alternateTokens: [['I', 'do', 'not', 'like', 'swimming', '.']],
      distractors: ['swam', 'does'],
    },
  },
  {
    id: 'ch1-09',
    chapter: 1,
    ruleId: 'ch1-r7',
    ruleLabel: 'Ch.1 規則 7：問句需助動詞',
    sourceRef: '第 1 章 規則 7 例句',
    zh: '你寫了幾本書？',
    before: '* How many books you wrote?',
    after: 'How many books did you write?',
    repair: {
      tokens: ['How', 'many', 'books', 'you', 'wrote', '?'],
      targetIndex: 3,
      badTokenHints: {
        0: '疑問片語 How many books 正確。',
        4: '若要補上助動詞，想想位置應該放哪裡。',
      },
      options: [
        { label: '前插 did（wrote→write）', result: 'did you', correct: true, note: '一般動詞問句必須有助動詞；過去式用 did，wrote 還原為 write。' },
        { label: '前插 do（保留 wrote）', result: 'do you', correct: false, note: '時態不符，且助動詞後不可接過去式。' },
        { label: '前插 are', result: 'are you', correct: false, note: 'are 為 be 動詞，與 write 衝突。' },
      ],
      secondaryPatch: { index: 4, text: 'write' },
    },
    rebuild: {
      correctTokens: ['How', 'many', 'books', 'did', 'you', 'write', '?'],
      distractors: ['do', 'wrote'],
    },
    blitz: {
      prompt: '哪一個疑問句語法正確？',
      options: [
        { text: 'How many books you wrote?', correct: false },
        { text: 'How many books did you write?', correct: true },
      ],
      reason: '疑問句必須加入助動詞 did，且 wrote 還原為原形 write。',
    },
  },
  {
    id: 'ch1-10',
    chapter: 1,
    ruleId: 'ch1-r8',
    ruleLabel: 'Ch.1 規則 8：be / have 隨主詞變化',
    sourceRef: '第 1 章 練習一 #6',
    zh: '傑克不喜歡數學。',
    before: '* Jack do not love mathematics.',
    after: 'Jack does not love mathematics.',
    repair: {
      tokens: ['Jack', 'do', 'not', 'love', 'mathematics', '.'],
      targetIndex: 1,
      badTokenHints: {
        0: 'Jack 是第三人稱單數。',
        3: 'love 已是原形。',
      },
      options: [
        { label: '改為 does', result: 'does', correct: true, note: 'Jack 為第三人稱單數現在式，助動詞必須用 does。' },
        { label: '改為 is', result: 'is', correct: false, note: 'is 與 love 會造成雙動詞錯誤。' },
        { label: '維持 do', result: 'do', correct: false, note: 'do 無法搭配三單主詞 Jack。' },
      ],
    },
    transform: {
      baseSentence: 'Jack loves mathematics.',
      instruction: '改寫為疑問句',
      correctSentence: 'Does Jack love mathematics?',
      choices: [
        'Does Jack love mathematics?',
        'Do Jack love mathematics?',
        'Does Jack loves mathematics?',
      ],
      reason: '三單疑問句句首用 Does，主要動詞還原為 love。',
    },
  },
  {
    id: 'ch1-11',
    chapter: 1,
    ruleId: 'ch1-r6',
    ruleLabel: 'Ch.1 規則 6：助動詞後接原形',
    sourceRef: '第 1 章 練習一 #21',
    zh: '他會游泳。',
    before: '* He can swimming.',
    after: 'He can swim.',
    repair: {
      tokens: ['He', 'can', 'swimming', '.'],
      targetIndex: 2,
      badTokenHints: {
        1: '情態助動詞 can 正確。',
      },
      options: [
        { label: '改為 swim', result: 'swim', correct: true, note: 'can 為助動詞，後面必須接原形動詞 swim。' },
        { label: '改為 swims', result: 'swims', correct: false, note: '助動詞後不加 s。' },
        { label: '改為 to swim', result: 'to swim', correct: false, note: 'can 後面不能加 to。' },
      ],
    },
    rebuild: {
      correctTokens: ['He', 'can', 'swim', '.'],
      distractors: ['swimming', 'swims'],
    },
  },

  // --- Chapter 2: Present & Present Continuous ---
  {
    id: 'ch2-01',
    chapter: 2,
    ruleId: 'ch2-habit',
    ruleLabel: 'Ch.2 現在式：習慣與事實',
    sourceRef: '第 2 章 練習二 #3',
    zh: '我弟弟每天游泳。',
    after: 'My brother swims every day.',
    rebuild: {
      correctTokens: ['My', 'brother', 'swims', 'every', 'day', '.'],
      distractors: ['swim', 'swimming', 'is'],
    },
    blitz: {
      prompt: '「每天游泳」（習慣）該用哪一句？',
      options: [
        { text: 'My brother is swimming every day.', correct: false },
        { text: 'My brother swims every day.', correct: true },
      ],
      reason: '表示每天的習慣動作應使用簡單現在式，且三單主詞加 s。',
    },
  },
  {
    id: 'ch2-02',
    chapter: 2,
    ruleId: 'ch2-cont',
    ruleLabel: 'Ch.2 現在進行式：正在進行',
    sourceRef: '第 2 章 練習三 #7',
    zh: '他正在彈鋼琴。',
    after: 'He is playing the piano.',
    rebuild: {
      correctTokens: ['He', 'is', 'playing', 'the', 'piano', '.'],
      distractors: ['plays', 'play'],
    },
    transform: {
      baseSentence: 'He plays the piano.',
      instruction: '改寫為「正在進行」的現在進行式',
      correctSentence: 'He is playing the piano.',
      choices: ['He is playing the piano.', 'He playing the piano.', 'He is play the piano.'],
      reason: '現在進行式結構為 be 動詞 (is) + V-ing (playing)。',
    },
  },

  // --- Chapter 3: Past & Past Continuous ---
  {
    id: 'ch3-01',
    chapter: 3,
    ruleId: 'ch3-past-cont',
    ruleLabel: 'Ch.3 過去進行式：當時正在',
    sourceRef: '第 3 章 練習十 #1',
    zh: '我昨天去找他們時，他們正在開車。',
    before: '* They are driving when I went to see them yesterday.',
    after: 'They were driving when I went to see them yesterday.',
    repair: {
      tokens: ['They', 'are', 'driving', 'when', 'I', 'went', 'yesterday', '.'],
      targetIndex: 1,
      badTokenHints: {
        2: 'driving 保留進行態沒錯。',
        5: 'went 明確標記整件事發生在昨天（過去）。',
      },
      options: [
        { label: '改為 were', result: 'were', correct: true, note: '事件發生在昨天，進行式的 be 動詞必須配合過去式與複數主詞改為 were。' },
        { label: '改為 was', result: 'was', correct: false, note: '主詞是複數 They，應用 were。' },
        { label: '刪除 are', result: '', correct: false, note: '缺 be 動詞會變成不完整句子。' },
      ],
    },
    blitz: {
      prompt: '配合 when I went ... yesterday，哪一句正確？',
      options: [
        { text: 'They are driving when I went there.', correct: false },
        { text: 'They were driving when I went there.', correct: true },
      ],
      reason: '過去特定時間點正在發生的動作，使用過去進行式 were + V-ing。',
    },
  },
  {
    id: 'ch3-02',
    chapter: 3,
    ruleId: 'ch3-freq',
    ruleLabel: 'Ch.3 經常性動作使用現在式',
    sourceRef: '第 3 章 練習十 #2',
    zh: '台北這裡很常下雨。',
    before: '* It rained here very often in Taipei.',
    after: 'It rains here very often in Taipei.',
    repair: {
      tokens: ['It', 'rained', 'here', 'very', 'often', 'in', 'Taipei', '.'],
      targetIndex: 1,
      badTokenHints: {
        4: 'very often 表示經常發生的客觀現象。',
      },
      options: [
        { label: '改為 rains', result: 'rains', correct: true, note: '描述經常發生的事實（very often），應用簡單現在式 rains。' },
        { label: '改為 is raining', result: 'is raining', correct: false, note: '進行式表示此刻正在下，不搭配 very often。' },
        { label: '改為 rain', result: 'rain', correct: false, note: '主詞 It 為第三人稱單數，須加 s。' },
      ],
    },
  },

  // --- Chapter 4: Perfect Tense ---
  {
    id: 'ch4-01',
    chapter: 4,
    ruleId: 'ch4-pp',
    ruleLabel: 'Ch.4 完成式：have/has + 過去分詞',
    sourceRef: '第 4 章 練習十一 #3',
    zh: '我從未去過美國。',
    after: 'I have never been to America.',
    rebuild: {
      correctTokens: ['I', 'have', 'never', 'been', 'to', 'America', '.'],
      distractors: ['has', 'go', 'went'],
    },
    blitz: {
      prompt: '「我從未去過美國」哪一句正確？',
      options: [
        { text: 'I never went to America.', correct: false },
        { text: 'I have never been to America.', correct: true },
      ],
      reason: '表達至今為止的經驗（從未去過），應使用現在完成式 have never been to。',
    },
  },
  {
    id: 'ch4-02',
    chapter: 4,
    ruleId: 'ch4-since',
    ruleLabel: 'Ch.4 完成式 vs 過去式時間詞',
    sourceRef: '第 4 章 練習十三 #2',
    zh: '我一輩子都是基督徒。',
    after: 'I have been a Christian all my life.',
    transform: {
      baseSentence: 'I was a Christian.',
      instruction: '加上 all my life，改寫為持續至今的現在完成式',
      correctSentence: 'I have been a Christian all my life.',
      choices: [
        'I have been a Christian all my life.',
        'I was been a Christian all my life.',
        'I have be a Christian all my life.',
      ],
      reason: 'all my life 表示從過去一直持續到現在，使用 have + 過去分詞 (been)。',
    },
  },

  // --- Chapter 5: Future Tense ---
  {
    id: 'ch5-01',
    chapter: 5,
    ruleId: 'ch5-will',
    ruleLabel: 'Ch.5 未來式：will + 原形動詞',
    sourceRef: '第 1 章 練習一 #18 / 第 5 章',
    zh: '我不會回家。',
    before: '* I will not went home.',
    after: 'I will not go home.',
    repair: {
      tokens: ['I', 'will', 'not', 'went', 'home', '.'],
      targetIndex: 3,
      badTokenHints: {
        1: '助動詞 will 正確。',
      },
      options: [
        { label: '改為 go', result: 'go', correct: true, note: '助動詞 will 後面必須接原形動詞 go。' },
        { label: '改為 goes', result: 'goes', correct: false, note: 'will 後不可加 s。' },
        { label: '改為 going', result: 'going', correct: false, note: 'will 後直接接原形動詞。' },
      ],
    },
    transform: {
      baseSentence: 'I go home tomorrow.',
      instruction: '改寫為未來式肯定句',
      correctSentence: 'I will go home tomorrow.',
      choices: ['I will go home tomorrow.', 'I will went home tomorrow.', 'I am go home tomorrow.'],
      reason: '未來式使用 will + 原形動詞。',
    },
  },

  // --- Chapter 6 & 7: Negatives & Questions ---
  {
    id: 'ch6-01',
    chapter: 6,
    ruleId: 'ch6-neg',
    ruleLabel: 'Ch.6 否定句：助動詞位置與原形',
    sourceRef: '第 1 章 練習一 #10 / 第 6 章',
    zh: '他不知道我的名字。',
    before: '* He not knows my name.',
    after: 'He does not know my name.',
    repair: {
      tokens: ['He', 'not', 'knows', 'my', 'name', '.'],
      targetIndex: 1,
      badTokenHints: {
        0: 'He 正確。',
        2: '補上 does 後，knows 也要記得還原為 know。',
      },
      options: [
        { label: '改為 does not（knows→know）', result: 'does not', correct: true, note: '三單否定必須用 does not，且主要動詞還原成原形 know。' },
        { label: '改為 do not', result: 'do not', correct: false, note: '主詞為 He，不能用 do。' },
        { label: '改為 is not', result: 'is not', correct: false, note: '不可與 knows 連用成雙動詞。' },
      ],
      secondaryPatch: { index: 2, text: 'know' },
    },
    rebuild: {
      correctTokens: ['He', 'does', 'not', 'know', 'my', 'name', '.'],
      distractors: ['do', 'knows'],
    },
  },
  {
    id: 'ch7-01',
    chapter: 7,
    ruleId: 'ch7-q',
    ruleLabel: 'Ch.7 問句：do/does/did + 主詞 + 原形',
    sourceRef: '第 1 章 規則 7 / 第 7 章',
    zh: '你昨天有去學校嗎？',
    after: 'Did you go to school yesterday?',
    rebuild: {
      correctTokens: ['Did', 'you', 'go', 'to', 'school', 'yesterday', '?'],
      distractors: ['Do', 'went'],
    },
    transform: {
      baseSentence: 'You went to school yesterday.',
      instruction: '改寫為疑問句',
      correctSentence: 'Did you go to school yesterday?',
      choices: [
        'Did you go to school yesterday?',
        'Did you went to school yesterday?',
        'Do you went to school yesterday?',
      ],
      reason: '過去式疑問句用 Did 放句首，動詞 went 還原為 go。',
    },
  },

  // --- Chapter 8: Passive Voice ---
  {
    id: 'ch8-01',
    chapter: 8,
    ruleId: 'ch8-passive',
    ruleLabel: 'Ch.8 被動語氣：be + 過去分詞',
    sourceRef: '第 8 章 被動語氣核心句型',
    zh: '這本書是他寫的。',
    after: 'This book was written by him.',
    rebuild: {
      correctTokens: ['This', 'book', 'was', 'written', 'by', 'him', '.'],
      distractors: ['wrote', 'is', 'write'],
    },
    blitz: {
      prompt: '哪一句是正確的被動語氣？',
      options: [
        { text: 'This book was wrote by him.', correct: false },
        { text: 'This book was written by him.', correct: true },
      ],
      reason: '被動語氣固定使用 be 動詞 + 過去分詞 (written)，不可用過去式 (wrote)。',
    },
    transform: {
      baseSentence: 'He wrote this book.',
      instruction: '改寫為被動語氣',
      correctSentence: 'This book was written by him.',
      choices: [
        'This book was written by him.',
        'This book was wrote by him.',
        'This book written by him.',
      ],
      reason: '受詞 this book 移到句首，動詞改為過去式 be (was) + 過去分詞 (written)。',
    },
  },
];

export const ALL_SEED_QUESTIONS: SeedQuestion[] = [
  ...SEED_QUESTIONS,
  ...EXTRA_SEED_QUESTIONS,
];

export const CHAPTER_TITLES: Record<number, string> = {
  1: '第一章：英文文法的最基本規則',
  2: '第二章：現在式和現在進行式',
  3: '第三章：過去式和過去進行式',
  4: '第四章：完成式',
  5: '第五章：未來式',
  6: '第六章：否定句子',
  7: '第七章：問句',
  8: '第八章：被動語氣',
  9: '第九章：動詞如何轉換成名詞',
  10: '第十章：如何將動詞改成形容詞',
  11: '第十一章：片語與子句',
  12: '第十二章：冠詞',
  13: '第十三章：形容詞的比較級',
  14: '第十四章：總複習的例子',
};
