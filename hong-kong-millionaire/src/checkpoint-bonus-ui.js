import {hash} from './game.js';
import {offerBonus, lemonExtraMs, LEMON_MS, LEMON_TARGET, LEMON_TOP_TARGET, LEMON_TARGET_VERSION, STREET_MS, STREET_WIN} from './checkpoint-bonus.js';

const cardSets = [
  {prompt:'揀出 4 個香港正式街道名。', cards:['彌敦道','軒尼詩道','皇后大道中','上海街','軒尼詩街','皇后大道北']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['亞皆老街','砵蘭街','德輔道中','窩打老道','亞皆老道','德輔道北']},
  {prompt:'揀出 4 個港式茶餐廳常見的飲品叫法。', cards:['齋啡','鴛鴦','凍檸茶','華田','鳳凰','凍檸雲']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['荷李活道','砵典乍街','結志街','鴨巴甸街','結志道','鴨巴甸里']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['北河街','桂林街','汝州街','鴨寮街','北河大道','鴨寮大道']},
  {prompt:'揀出 4 個香港正式街道名。', cards:['石水渠街','太原街','莊士敦道','柯布連道','石水渠大道','柯布連大道']},
  {prompt:'揀出 4 個茶餐廳常見的落單用語。', cards:['走冰','少甜','烘底','走青','雪青','反冰']},
  {prompt:'揀出 4 個香港現有的港鐵站名。', cards:['南昌','美孚','荔枝角','長沙灣','南昌北','長沙角']},
  {prompt:'揀出 4 個香港現有的港鐵站名。', cards:['坑口','寶琳','康城','調景嶺','康城北','寶景嶺']}
];

const games = {
  lemon: {
    title:'極速篤檸檬', duration:LEMON_MS,
    intro:`${LEMON_MS / 1000} 秒內篤 ${LEMON_TARGET} 下贏 +5 秒，篤 ${LEMON_TOP_TARGET} 下贏 +10 秒。可在第 6 至 15 題選一題使用。`
  },
  street: {
    title:'真假街牌大搜查', duration:STREET_MS,
    intro:`${STREET_MS / 1000} 秒內揀齊 4 張真貨，贏取一次「刪一個錯項」。第 11 至 15 題可用，與 50:50 每題只可二揀一。`
  }
};

export function installCheckpointBonus({getRun, perform, announce}) {
  const $ = id => document.getElementById(id);
  const dialog = $('bonus-dialog');
  const start = $('bonus-start');
  const skip = $('bonus-skip');
  const play = $('bonus-play');
  const cards = $('bonus-cards');
  const tea = $('bonus-tea');
  const glass = tea.querySelector('.bonus-glass');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const submit = $('bonus-submit');
  const progress = $('bonus-progress');
  const meter = $('bonus-meter');
  const result = $('bonus-result');
  meter.max = LEMON_TOP_TARGET;
  let attempt = null;
  let tapAnimation;

  const sameQuestion = (a, run) => run?.phase === 'reveal' && run.day === a.day && run.uid === a.uid && run.index === a.index;
  const inTime = () => attempt?.phase === 'playing' && performance.now() < attempt.deadline;

  function showIntro() {
    const run = getRun();
    const kind = offerBonus(run);
    if (!kind) return;
    attempt = {kind, day:run.day, uid:run.uid, index:run.index, phase:'intro', taps:0, selected:new Set()};
    $('bonus-title').textContent = games[kind].title;
    $('bonus-intro').textContent = games[kind].intro;
    play.hidden = result.hidden = true;
    start.hidden = skip.hidden = false;
    start.disabled = skip.disabled = false;
    dialog.showModal();
  }

  function updateLemon() {
    const {taps} = attempt;
    progress.textContent = `${taps} 下 · 目標 ${LEMON_TARGET} ／ ${LEMON_TOP_TARGET}`;
    meter.value = taps;
    tea.dataset.reward = String(lemonExtraMs(taps, LEMON_TARGET_VERSION));
  }

  function renderCards() {
    const set = cardSets[attempt.day % cardSets.length];
    $('bonus-card-prompt').textContent = set.prompt;
    const order = set.cards.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = hash(`${attempt.day}:street:${i}`) % (i + 1);
      [order[i],order[j]] = [order[j],order[i]];
    }
    cards.replaceChildren(...order.map(i => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = set.cards[i];
      button.setAttribute('aria-pressed','false');
      button.onclick = () => {
        if (!inTime()) return;
        const {selected} = attempt;
        if (selected.has(i)) selected.delete(i);
        else if (selected.size < 4) selected.add(i);
        button.setAttribute('aria-pressed',String(selected.has(i)));
        progress.textContent = `已揀 ${selected.size} ／ 4`;
        submit.disabled = selected.size !== 4;
      };
      return button;
    }));
    progress.textContent = '已揀 0 ／ 4';
    submit.disabled = true;
  }

  function finish() {
    const a = attempt;
    if (a?.phase !== 'playing') return;
    a.phase = 'result';
    const lemon = a.kind === 'lemon';
    const score = lemon ? a.taps : [...a.selected].reduce((mask, i) => mask | (1 << i), 0);
    const seconds = lemonExtraMs(a.taps, LEMON_TARGET_VERSION) / 1000;
    const message = lemon
      ? `篤咗 ${score} 下。${seconds ? `贏到 +${seconds} 秒！` : '今關未達標。'}`
      : score === STREET_WIN ? '4 張真貨全部揀啱！贏到一次「刪一個錯項」。' : '今關未揀齊 4 張真貨。';
    play.hidden = true;
    result.textContent = message;
    result.hidden = false;
    result.focus();
    announce(message);
    void perform({type:'bonus-finish',kind:a.kind,score});
    setTimeout(() => { if (attempt === a) dialog.close(); },2000);
  }

  function tick() {
    if (!attempt || !dialog.open) return;
    if (!sameQuestion(attempt,getRun())) { dialog.close(); return; }
    const now = performance.now();
    if (attempt.phase === 'playing') {
      const seconds = Math.max(0,Math.ceil((attempt.deadline - now) / 1000));
      if ($('bonus-clock').textContent !== String(seconds)) $('bonus-clock').textContent = seconds;
      if (!seconds) finish();
    }
  }

  $('bonus-open').onclick = showIntro;
  skip.onclick = () => { dialog.close(); void perform({type:'next'}); };
  start.onclick = async () => {
    const a = attempt;
    start.disabled = skip.disabled = true;
    a.phase = 'starting';
    const next = await perform({type:'bonus-start',kind:a.kind});
    if (attempt !== a || !dialog.open) return;
    if (!sameQuestion(a,next) || next[`${a.kind}StartedAt`] == null) { dialog.close(); return; }
    const lemon = a.kind === 'lemon';
    start.hidden = skip.hidden = true;
    play.hidden = false;
    tea.hidden = meter.hidden = !lemon;
    $('bonus-street').hidden = lemon;
    if (lemon) updateLemon();
    else renderCards();
    a.phase = 'playing';
    a.deadline = performance.now() + games[a.kind].duration;
    setTimeout(() => { if (attempt === a) tick(); },games[a.kind].duration);
    tick();
    (lemon ? tea : cards.firstElementChild).focus();
  };
  tea.onclick = () => {
    if (!inTime() || attempt.taps >= LEMON_TOP_TARGET) return;
    attempt.taps++;
    updateLemon();
    if (!reducedMotion.matches) {
      tapAnimation?.cancel();
      const tilt = attempt.taps % 2 ? -6 : 6;
      tapAnimation = glass.animate([
        {transform:`translateY(4px) rotate(${tilt}deg) scale(.94)`},
        {transform:`translateY(-3px) rotate(${-tilt / 2}deg)`},
        {transform:'none'}
      ],{duration:180,easing:'ease-out'});
    }
  };
  tea.onkeydown = event => { if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault(); };
  submit.onclick = () => { if (inTime() && attempt.selected.size === 4) finish(); };
  dialog.oncancel = event => { if (attempt?.phase !== 'intro') event.preventDefault(); };
  dialog.onclose = () => {
    attempt = null;
    if ($('bonus-open').hidden && !$('next-question').hidden && !$('next-question').disabled) $('next-question').focus();
  };
  return {tick, close:() => { if (dialog.open) dialog.close(); }};
}
