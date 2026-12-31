import type { MicroLesson } from '../types/grammar';

export const MICRO_LESSONS: Record<number, MicroLesson> = {
  1: {
    chapter: 1,
    title: '第一章：動詞衝突與助動詞',
    tagline: '把每個英文句子想成一台車廂：一節車廂只能坐一位「主要動詞司機」。',
    contrasts: [
      { zh: '我是愛你的', wrong: '* I am love you.', right: 'I love you.', tip: '雙動詞不可直接連用' },
      { zh: '我討厭吃魚', wrong: '* I hate eat fish.', right: 'I hate to eat / eating fish.', tip: '第二動詞改 to V 或 V-ing' },
      { zh: '他不去上班', wrong: '* He does not goes.', right: 'He does not go.', tip: '助動詞 does 吸走 s，後面回原形' },
    ],
    cards: [
      {
        title: '撞車實驗：兩個動詞不能硬擠在一起',
        metaphor: '中文常說「我是愛你的」，直翻成英文會讓 am 和 love 兩位司機搶方向盤。點下方按鈕看看怎麼救！',
        demoStates: [
          {
            label: '中文直譯（撞車）',
            ok: false,
            parts: [
              { text: 'I', role: 'plain' },
              { text: 'am', role: 'bad' },
              { text: 'love', role: 'bad' },
              { text: 'you.', role: 'plain' },
            ],
            caption: '兩個動詞直接相鄰，英文直接紅燈警報！',
          },
          {
            label: '請走 am',
            ok: true,
            parts: [
              { text: 'I', role: 'plain' },
              { text: 'love', role: 'fix' },
              { text: 'you.', role: 'plain' },
            ],
            caption: '留下一位主要動詞 love，句子瞬間順暢。',
          },
          {
            label: '加第二動作：+ to',
            ok: true,
            parts: [
              { text: 'I', role: 'plain' },
              { text: 'hate', role: 'verb' },
              { text: 'to eat', role: 'fix' },
              { text: 'fish.', role: 'plain' },
            ],
            caption: '一定要兩個動作時，幫第二個加上 to 當「乘客證」。',
          },
          {
            label: '或改：-ing',
            ok: true,
            parts: [
              { text: 'I', role: 'plain' },
              { text: 'hate', role: 'verb' },
              { text: 'eating', role: 'fix' },
              { text: 'fish.', role: 'plain' },
            ],
            caption: '也可以改成 -ing（動名詞），兩種寫法都算對！',
          },
        ],
      },
      {
        title: '吸鐵石實驗：助動詞會吸走「s」與過去式',
        metaphor: '平常第三人稱單數（he/she）要加 s；但只要派出 does / did 這顆吸鐵石，後面的動詞就會立刻被打回原形！',
        demoStates: [
          {
            label: '肯定句（正常加 s）',
            ok: true,
            parts: [
              { text: 'He', role: 'plain' },
              { text: 'goes', role: 'verb' },
              { text: 'to work.', role: 'plain' },
            ],
            caption: '沒有助動詞時，He 會讓 go 變成 goes。',
          },
          {
            label: '硬加 does（重複！）',
            ok: false,
            parts: [
              { text: 'He', role: 'plain' },
              { text: 'does not', role: 'aux' },
              { text: 'goes', role: 'bad' },
              { text: 'to work.', role: 'plain' },
            ],
            caption: '錯！s 已經被 does 吸走了，後面不能再留著 goes！',
          },
          {
            label: '還原原形（過關！）',
            ok: true,
            parts: [
              { text: 'He', role: 'plain' },
              { text: 'does not', role: 'aux' },
              { text: 'go', role: 'fix' },
              { text: 'to work.', role: 'plain' },
            ],
            caption: '漂亮！does 負責標記三單，go 輕鬆保持原形。',
          },
        ],
      },
    ],
    bossQuestionIds: ['ch1-07', 'ch1-08', 'ch1-09', 'ch1-10', 'ch1-ex1-19'],
  },
  2: {
    chapter: 2,
    title: '第二章：現在式 vs. 現在進行式',
    tagline: '行事曆（每天習慣）用簡單現在式；此刻打開攝影機（正在發生）才用 be + V-ing。',
    contrasts: [
      { zh: '我弟弟每天游泳', wrong: '* My brother is swimming every day.', right: 'My brother swims every day.', tip: 'every day 是習慣，用現在式 + s' },
      { zh: '他正在彈鋼琴', wrong: '* He plays the piano now.', right: 'He is playing the piano.', tip: '正在進行必須補齊 be + V-ing' },
    ],
    cards: [
      {
        title: '切換鏡頭：行事曆 vs. 直播中',
        metaphor: '試著切換時間詞，觀察動詞怎麼瞬間變身！',
        demoStates: [
          {
            label: '每天行事曆（習慣）',
            ok: true,
            parts: [
              { text: 'My brother', role: 'plain' },
              { text: 'swims', role: 'fix' },
              { text: 'every day.', role: 'aux' },
            ],
            caption: '固定習慣用簡單現在式，三單主詞記得加 s。',
          },
          {
            label: '混用進行式（衝突！）',
            ok: false,
            parts: [
              { text: 'My brother', role: 'plain' },
              { text: 'is swimming', role: 'bad' },
              { text: 'every day.', role: 'aux' },
            ],
            caption: '「此刻正在游」跟「每天」語意打架。',
          },
          {
            label: '直播畫面（此刻）',
            ok: true,
            parts: [
              { text: 'He', role: 'plain' },
              { text: 'is playing', role: 'fix' },
              { text: 'the piano now.', role: 'aux' },
            ],
            caption: '正在發生一定要補齊 be 動詞 (is) + V-ing。',
          },
        ],
      },
    ],
    bossQuestionIds: ['ch2-01', 'ch2-02', 'ch2-ex4-15'],
  },
  3: {
    chapter: 3,
    title: '第三章：過去式 vs. 過去進行式',
    tagline: '時光機倒帶到昨天：那一刻「正在做」的事，必須用 was / were + V-ing。',
    contrasts: [
      { zh: '我昨天去找他們時，他們正在開車', wrong: '* They are driving when I went yesterday.', right: 'They were driving when I went yesterday.', tip: '主句與從句時間點必須對齊過去' },
      { zh: '台北很常下雨', wrong: '* It rained here very often.', right: 'It rains here very often.', tip: 'very often 表達經常性事實，用現在式' },
    ],
    cards: [
      {
        title: '時光機對齊：兩個動作在同一天',
        metaphor: '當後面已經寫了 when I went ... yesterday，前面的 be 動詞不能停留在現在！',
        demoStates: [
          {
            label: '時態沒對齊',
            ok: false,
            parts: [
              { text: 'They', role: 'plain' },
              { text: 'are driving', role: 'bad' },
              { text: 'when I went yesterday.', role: 'aux' },
            ],
            caption: '後半句在昨天，前半句卻還在現在，時間錯亂！',
          },
          {
            label: '切換為過去進行式',
            ok: true,
            parts: [
              { text: 'They', role: 'plain' },
              { text: 'were driving', role: 'fix' },
              { text: 'when I went yesterday.', role: 'aux' },
            ],
            caption: '複數主詞 They 搭配過去式 were + driving。',
          },
        ],
      },
    ],
    bossQuestionIds: ['ch3-01', 'ch3-02'],
  },
  4: {
    chapter: 4,
    title: '第四章：完成式（經驗與持續）',
    tagline: '完成式是一條「從過去一路連到現在」的橋，公式永遠是 have / has + 過去分詞 (p.p.)。',
    contrasts: [
      { zh: '我從未去過美國', wrong: '* I never went to America.', right: 'I have never been to America.', tip: '經驗用 have never been to' },
      { zh: '我一輩子都是基督徒', wrong: '* I have be a Christian all my life.', right: 'I have been a Christian all my life.', tip: 'have 後面不能接原形 be，要接 been' },
    ],
    cards: [
      {
        title: '過去分詞專用車道',
        metaphor: '一般助動詞（do/can/will）後面用原形；唯有完成式的 have / has 是例外，一定要接過去分詞！',
        demoStates: [
          {
            label: '誤用原形',
            ok: false,
            parts: [
              { text: 'I have', role: 'aux' },
              { text: 'be', role: 'bad' },
              { text: 'a Christian all my life.', role: 'plain' },
            ],
            caption: 'have 後面放原形 be 是常見陷阱。',
          },
          {
            label: '改用過去分詞 been',
            ok: true,
            parts: [
              { text: 'I have', role: 'aux' },
              { text: 'been', role: 'fix' },
              { text: 'a Christian all my life.', role: 'plain' },
            ],
            caption: 'be 的過去分詞是 been，代表從以前持續到今天。',
          },
        ],
      },
    ],
    bossQuestionIds: ['ch4-01', 'ch4-02'],
  },
  5: {
    chapter: 5,
    title: '第五章：未來式 will',
    tagline: 'will 是助動詞，接在它後面的動詞必須回到原形。',
    contrasts: [
      { zh: '我明天會回家', wrong: '* I will went home tomorrow.', right: 'I will go home tomorrow.', tip: 'will 後直接接原形 go' },
    ],
    cards: [
      {
        title: 'will 的原形保證',
        metaphor: '不管明天還是明年，will 後面只認得最原始的動詞。',
        demoStates: [
          {
            label: '誤接過去式',
            ok: false,
            parts: [
              { text: 'I will not', role: 'aux' },
              { text: 'went', role: 'bad' },
              { text: 'home.', role: 'plain' },
            ],
            caption: 'will 後面不能出現過去式 went。',
          },
          {
            label: '還原原形',
            ok: true,
            parts: [
              { text: 'I will not', role: 'aux' },
              { text: 'go', role: 'fix' },
              { text: 'home.', role: 'plain' },
            ],
            caption: '簡單乾淨：will (not) + 原形 go。',
          },
        ],
      },
    ],
    bossQuestionIds: ['ch5-01'],
  },
  6: {
    chapter: 6,
    title: '第六章：否定句的助動詞位置',
    tagline: '一般動詞否定句不能直接加 not，三單現在式用 does not + 原形。',
    contrasts: [
      { zh: '他不知道我的名字', wrong: '* He not knows my name.', right: 'He does not know my name.', tip: 'does 承擔三單變化，know 還原原形' },
    ],
    cards: [
      {
        title: '不能直接塞 not',
        metaphor: '中文說「他不知道」，英文必須先派 does 擋在 not 前面。',
        demoStates: [
          {
            label: '直接加 not（錯誤）',
            ok: false,
            parts: [
              { text: 'He', role: 'plain' },
              { text: 'not knows', role: 'bad' },
              { text: 'my name.', role: 'plain' },
            ],
            caption: '英文不能直接用 not 否定一般動詞。',
          },
          {
            label: '派出 does not',
            ok: true,
            parts: [
              { text: 'He', role: 'plain' },
              { text: 'does not', role: 'aux' },
              { text: 'know', role: 'fix' },
              { text: 'my name.', role: 'plain' },
            ],
            caption: 'does 吸走 s，know 還原成原形。',
          },
        ],
      },
    ],
    bossQuestionIds: ['ch6-01'],
  },
  7: {
    chapter: 7,
    title: '第七章：問句倒裝與助動詞',
    tagline: '一般動詞問句把 do / does / did 放到主詞前，主要動詞回到原形。',
    contrasts: [
      { zh: '你昨天有去學校嗎？', wrong: '* Did you went to school?', right: 'Did you go to school?', tip: 'Did 已表過去，動詞還原為 go' },
    ],
    cards: [
      {
        title: '助動詞站到句首發問',
        metaphor: '過去問句就像 Did 把「過去」拿去當開門鑰匙，後面動詞就鬆一口氣回到原形。',
        demoStates: [
          {
            label: '漏掉還原',
            ok: false,
            parts: [
              { text: 'Did', role: 'aux' },
              { text: 'you', role: 'plain' },
              { text: 'went', role: 'bad' },
              { text: 'to school?', role: 'plain' },
            ],
            caption: 'Did 已經表示過去式，went 不需要再變一次！',
          },
          {
            label: '正確問句',
            ok: true,
            parts: [
              { text: 'Did', role: 'aux' },
              { text: 'you', role: 'plain' },
              { text: 'go', role: 'fix' },
              { text: 'to school?', role: 'plain' },
            ],
            caption: 'Did + 主詞 + 原形動詞，問句標準公式。',
          },
        ],
      },
    ],
    bossQuestionIds: ['ch7-01'],
  },
  8: {
    chapter: 8,
    title: '第八章：被動語氣',
    tagline: '當主詞是「被動承受者」時，用 be 動詞 + 過去分詞 (p.p.)。',
    contrasts: [
      { zh: '這本書是他寫的', wrong: '* This book was wrote by him.', right: 'This book was written by him.', tip: '被動用過去分詞 written，非過去式 wrote' },
    ],
    cards: [
      {
        title: '主動 vs. 被動反轉',
        metaphor: '書自己不會寫字，把 This book 搬到前面當主角，動詞就要穿上「被動制服」be + p.p.。',
        demoStates: [
          {
            label: '誤用過去式 wrote',
            ok: false,
            parts: [
              { text: 'This book was', role: 'aux' },
              { text: 'wrote', role: 'bad' },
              { text: 'by him.', role: 'plain' },
            ],
            caption: '被動語氣不能只放過去式 wrote。',
          },
          {
            label: '穿上過去分詞 written',
            ok: true,
            parts: [
              { text: 'This book was', role: 'aux' },
              { text: 'written', role: 'fix' },
              { text: 'by him.', role: 'plain' },
            ],
            caption: 'was (be) + written (p.p.) 才是完整被動。',
          },
        ],
      },
    ],
    bossQuestionIds: ['ch8-01'],
  },
};
