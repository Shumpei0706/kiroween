// UI strings. English and Japanese are authored separately (no machine translation).

const EN = {
  title: 'Two Ghost Painters',
  langLabel: 'Language',
  langName: { en: 'English', ja: '日本語' },
  langNote: 'Changing the language goes back to the request that was painted.',
  challenge: (n, total) => `Challenge ${n} of ${total}`,
  latest: 'Latest request',
  newRequest: 'New request (not painted yet)',
  discover: 'Same words. What did they draw differently?',
  see: 'See what is different',
  change: 'Change words',
  paint: 'Paint again',
  next: 'Next challenge',
  matched: 'Now both paintings follow your plan.',
  choose: 'Two words were read differently. Which one do you want to look at?',
  axisName: { place: 'Place word', count: 'Number word' },
  axisShort: { place: 'place', count: 'number' },
  placeHead: 'Where could “beside” be?',
  placeBody: '“Beside” leaves both sides open. Which side did you mean?',
  countHead: 'How many?',
  countBody: (shape) => `Both drew ${EN_SHAPE_MANY[shape]}. How many did you want?`,
  stillDifferent: (axes) => `Still different: ${axes.map((a) => EN.axisShort[a]).join(' and ')}.`,
  nowSame: (axes) => `Now the same: ${axes.map((a) => EN.axisShort[a]).join(' and ')}.`,
  moreWords: 'Change any word',
  close: 'Close',
  allHead: 'Change any word',
  legend: { place: 'Place', shape: 'Shape', count: 'Number' },
  option: {
    place: { side: 'Beside', left: 'To the left', right: 'To the right', above: 'Above', below: 'Below' },
    shape: { star: 'Star', flower: 'Flower', heart: 'Heart' },
    count: { 0: 'Any number', 1: 'One', 2: 'Two', 3: 'Three' },
  },
  typeMode: 'Type a request instead',
  cardMode: 'Use cards instead',
  inputLabel: 'Type a short request',
  inputHelp: 'It stays on this device.',
  error: 'Try “Draw two stars to the right of the ghost.” Your last paintings are still here.',
  painter: { ao: 'Ao', beni: 'Beni' },
  paintingLabel: (name) => `${name}’s painting`,
  caption: (name, p) =>
    `${name} painted ${EN_COUNT[p.count]} ${p.count === 1 ? EN_SHAPE_ONE[p.shape] : EN_SHAPE_MANY[p.shape]} ${EN_PLACE[p.place]} the ghost.`,
  stampSee: 'Tap to see what is different.',
  stampChange: 'Tap to change words.',
  announce: {
    matched: 'Now both paintings follow your plan.',
    repainted: 'Painted again. Both paintings still match.',
    painted: (s, axes) => `Painted again. Still different: ${axes.map((a) => EN.axisShort[a]).join(' and ')}.`,
    next: (n, total, sentence) => `Challenge ${n} of ${total}. ${sentence}`,
    unchanged: 'Nothing changed.',
  },
  footer: 'Everything runs on this device. What you type is not sent or saved.',
  credit: 'Original illustrations created for Two Ghost Painters with OpenAI image generation.',
  noscript: 'This game needs JavaScript. It runs on your device and sends nothing.',
};

const EN_SHAPE_ONE = { star: 'star', flower: 'flower', heart: 'heart' };
const EN_SHAPE_MANY = { star: 'stars', flower: 'flowers', heart: 'hearts' };
const EN_COUNT = { 1: 'one', 2: 'two', 3: 'three' };
const EN_PLACE = {
  left: 'to the left of',
  right: 'to the right of',
  above: 'above',
  below: 'below',
};

const JA_PLACE = { left: 'ひだり', right: 'みぎ', above: 'うえ', below: 'した' };
const JA_SHAPE = { star: 'ほし', flower: 'はな', heart: 'ハート' };
const JA_COUNT = { 1: 'ひとつ', 2: 'ふたつ', 3: 'みっつ' };

const JA = {
  title: 'ふたりのおばけ絵師',
  langLabel: 'ことば',
  langName: { en: 'English', ja: '日本語' },
  langNote: 'ことばを かえると、さいごに かいた おねがいに もどるよ。',
  challenge: (n, total) => `おだい ${n} / ${total}`,
  latest: 'いま かいた おねがい',
  newRequest: 'あたらしい おねがい（まだ かいて ないよ）',
  discover: 'おなじ おねがい。どこが ちがう？',
  see: 'えの ちがいを みる',
  change: 'ことばを かえる',
  paint: 'もういちど かいて',
  next: 'つぎの おだい',
  matched: 'ふたりに おなじように つたわった！',
  choose: 'ふたつの ことばが ちがって よめたよ。どちらを みる？',
  axisName: { place: 'ばしょの ことば', count: 'かずの ことば' },
  axisShort: { place: 'ばしょ', count: 'かず' },
  placeHead: '「よこ」は どこかな？',
  placeBody: '「よこ」は ひだりにも みぎにも あるね。どちらに したい？',
  countHead: 'いくつ かな？',
  countBody: (shape) => `ふたりとも ${JA_SHAPE[shape]}を かいたね。いくつに したい？`,
  stillDifferent: (axes) => `まだ ちがう：${axes.map((a) => JA.axisShort[a]).join('と')}。`,
  nowSame: (axes) => `おなじに なった：${axes.map((a) => JA.axisShort[a]).join('と')}。`,
  moreWords: 'ほかの ことばも かえる',
  close: 'とじる',
  allHead: 'ことばを えらぶ',
  legend: { place: 'ばしょ', shape: 'かたち', count: 'かず' },
  option: {
    place: { side: 'よこ', left: 'ひだり', right: 'みぎ', above: 'うえ', below: 'した' },
    shape: { star: 'ほし', flower: 'はな', heart: 'ハート' },
    count: { 0: 'おまかせ', 1: 'ひとつ', 2: 'ふたつ', 3: 'みっつ' },
  },
  typeMode: 'もじで かく',
  cardMode: 'カードで えらぶ',
  inputLabel: 'みじかい おねがいを かいてね',
  inputHelp: 'この たんまつの なかだけで つかうよ。',
  error: '「おばけの みぎに ほしを ふたつ かいて」と かいてみてね。まえの えは そのままだよ。',
  painter: { ao: 'あお', beni: 'べに' },
  paintingLabel: (name) => `${name}の え`,
  caption: (name, p) =>
    `${name}は おばけの ${JA_PLACE[p.place]}に ${JA_SHAPE[p.shape]}を ${JA_COUNT[p.count]} かいたよ。`,
  stampSee: 'おすと ちがいが みえるよ。',
  stampChange: 'おすと ことばを かえられるよ。',
  announce: {
    matched: 'ふたりに おなじように つたわった！',
    repainted: 'かきなおしたよ。ふたりの えは おなじままだよ。',
    painted: (s, axes) => `かきなおしたよ。まだ ちがう：${axes.map((a) => JA.axisShort[a]).join('と')}。`,
    next: (n, total, sentence) => `おだい ${n} / ${total}。${sentence}`,
    unchanged: 'かわって いないよ。',
  },
  footer: 'ぜんぶ この たんまつの なかで うごくよ。かいた ものは おくらないし、ほぞんも しないよ。',
  credit: 'この ゲームの ために OpenAI の がぞう せいせいで つくった オリジナルの イラスト。',
  noscript: 'この ゲームには JavaScript が いるよ。たんまつの なかだけで うごいて、なにも おくらないよ。',
};

export const STRINGS = Object.freeze({ en: EN, ja: JA });
