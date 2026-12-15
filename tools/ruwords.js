/* ================= СЛОВАРЬ ЕГЭ: заучить слова заданий 9-15 (12.12.2026) =================
   Её просьба: «хочу именно заучивать - как пишутся слова, какие правила, исключения; ударения я и так знаю».
   Слова взяты из НАСТОЯЩИХ заданий 9-15 (банк ФИПИ, «36 вариантов», Сенина): у каждого - что вставить, слово целиком и почему
   (данные - content/ru-dict.js, собирает tools-local/words_build.py; проверены по официальным ответам заданий).
   В приложении: на экране задания 9-15 вкладка «Словарь» (тренировка по 10, все оставшиеся, только исключения, весь список
   для чтения), на «Русском» - карточка «Словарь ЕГЭ», на главной в «Быстро, по 10» - кнопка, в «Исключениях» - исключения словаря.
   Тренировки словаря идут в план дня (ответы считаются) и в красную тетрадь, но не в «проход» заданий 1-26 (там их было бы слишком много). */
const DICT_T = [9, 10, 11, 12, 13, 14, 15];
const dictKey = t => 'ruW:' + t;
const DICT_O = { 13: ['слитно', 'раздельно'], 14: ['слитно', 'раздельно', 'через дефис'], 15: ['Н', 'НН'] };
const dictSlug = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]+/g, '');
const DICT = []; // [{ id, t, w, a, full, why, exc, sl, ch, ctx }]
for (const r of (typeof RU_DICT !== 'undefined' ? RU_DICT : [])) {
  const [t, w, a, full, why, fl = '', ctx = ''] = r, id = `wd${t}-${dictSlug(full)}-${dictSlug(a)}`;
  if (ITEMS[id]) continue;
  const d = { id, t, w, a, full, why, exc: fl.includes('e'), sl: fl.includes('s'), ch: fl.includes('c'), ctx };
  const ex = `${full} - ${why}`;
  let it;
  if (t <= 12) it = { type: 'input', q: `Вставь букву: ${w}`, a: [a, full], ex }; // слово целиком тоже засчитываем
  else if (t === 13) it = { type: 'choice', q: `НЕ с этим словом - слитно или раздельно? ${ctx ? `«${ctx}»` : w}`, o: DICT_O[13], a: a === 'слитно' ? 0 : 1, ex };
  else if (t === 14) { const k = DICT_O[14].indexOf(a); if (k < 0) continue; it = { type: 'choice', q: `Как пишется ${w}?${ctx ? ` «${ctx}»` : ''}`, o: DICT_O[14], a: k, ex }; }
  else it = { type: 'choice', q: `Н или НН: ${w}${ctx ? ` («${ctx}»)` : ''}`, o: DICT_O[15], a: a === 'нн' ? 1 : 0, ex };
  addItem(dictKey(t), { id, subj: 'ru', task: t, exam: false, exc: d.exc, dict: 1, ...it });
  DICT.push(d);
}
const dictOf = t => DICT.filter(d => d.t === t);
const dictExcIds = t => (t ? dictOf(t) : DICT).filter(d => d.exc).map(d => d.id);
/* вставленная буква в слове целиком - жирным (там, где пропуск «..») */
function dictWordHTML(d) {
  const i = d.w.indexOf('..'), f = d.full;
  if (i < 0 || d.t > 12 && d.t !== 15) return `<b>${esc(f)}</b>`;
  const pre = d.w.slice(0, i).replace(/\([^)]*\)\s*/g, ''), j = f.toLowerCase().indexOf(pre.toLowerCase());
  const at = j < 0 ? -1 : j + pre.length, n = d.a.length;
  if (at < 0 || f.slice(at, at + n).toLowerCase().replace(/ё/g, 'е') !== d.a.replace(/ё/g, 'е')) return `<b>${esc(f)}</b>`;
  return `${esc(f.slice(0, at))}<b class="dl">${esc(f.slice(at, at + n))}</b>${esc(f.slice(at + n))}`;
}
function dictListHTML(t, filt) {
  const L = dictOf(t).filter(d => filt === 'exc' ? d.exc : filt === 'err' ? state.errors[d.id] && !state.errors[d.id].learned : filt === 'sl' ? d.sl : true)
    .sort((a, b) => a.full.localeCompare(b.full, 'ru'));
  if (!L.length) return `<p class="muted small" style="margin:0">${filt === 'err' ? 'Ошибок в словаре пока нет.' : 'Здесь пока пусто.'}</p>`;
  return `<div class="dlist">${L.map(d => `<div class="drow ${itemStatus(d.id) === 'ok' ? 'ok' : itemStatus(d.id) === 'bad' ? 'bad' : ''}"><span class="dw">${dictWordHTML(d)}${d.t >= 13 && d.t !== 15 ? ` <span class="muted small">- ${esc(d.a)}</span>` : ''}${d.exc ? ' <span class="hardtag exctag">исключение</span>' : d.sl ? ' <span class="hardtag">словарное</span>' : ''}</span><span class="dy small muted">${esc(d.why)}</span></div>`).join('')}</div>`;
}
function dictHTML(t, filt = 'all') {
  const key = dictKey(t), ids = TASK_ITEMS[key] || [], m = mastery(key), nExc = dictExcIds(t).length, nSl = dictOf(t).filter(d => d.sl).length;
  const fl = [['all', `Все ${ids.length}`], ...(nExc ? [['exc', `Исключения ${nExc}`]] : []), ...(nSl ? [['sl', `Словарные ${nSl}`]] : []), ['err', 'Мои ошибки']];
  return `<section class="card" style="border-left:5px solid var(--gold)">
    <div class="row sb"><span class="kicker">Словарь ЕГЭ · задание ${t}</span><span class="num muted small">${Math.round(m.pct * 100)}%</span></div>
    <div class="big">${m.ok}<span>/${m.total}</span></div><div class="bar gold"><i style="width:${m.pct * 100}%"></i></div>
    <p class="muted small" style="margin:0">Все слова, которые встречались в настоящих заданиях ${t} - банк ФИПИ и сборники 2027. Выучишь их - на ЕГЭ большинство слов будут знакомыми. Ошибки уходят в красную тетрадь и повторяются сами.</p>
    <button class="btn primary block" data-a="dictGo" data-t="${t}">${ic('play', 18)} 10 слов</button>
    ${restBtnHTML(key)}
    ${nExc ? `<button class="btn block" data-a="dictGo" data-t="${t}" data-f="exc"><span class="hardtag exctag">исключения</span> Только исключения: ${nExc}</button>` : ''}
  </section>
  <section class="card"><h2 class="h2">Читать и запоминать</h2>
    <p class="muted small" style="margin:0">Вставленная буква - жирным. Зелёные - уже знаешь, красные - была ошибка.</p>
    <div class="seg many" role="tablist">${fl.map(([k, l]) => `<button class="${filt === k ? 'on' : ''}" data-a="dictFilt" data-t="${t}" data-f="${k}">${l}</button>`).join('')}</div>
    ${dictListHTML(t, filt)}</section>`;
}
/* экран задания: вкладка «Словарь» (задания 9-15) */
const vTaskD0 = vTask;
vTask = function (r) {
  const T = ruTask(r?.n), h = vTaskD0(r);
  if (!T || !DICT_T.includes(T.n) || !dictOf(T.n).length) return h;
  const tab = `<button class="${r.sub === 'dict' ? 'on' : ''}" role="tab" aria-selected="${r.sub === 'dict'}" data-a="sub" data-s="dict">Словарь</button>`;
  let out = h.replace(/(<div class="seg" role="tablist">[\s\S]*?)(<\/div>)/, `$1${tab}$2`);
  if (r.sub === 'dict') out += dictHTML(T.n, ui.dictF || 'all');
  return out;
};
/* «Русский»: карточка словаря сверху (после «Настоящих заданий ЕГЭ») */
function dictCardHTML() {
  if (!DICT.length) return '';
  const all = DICT_T.flatMap(t => TASK_ITEMS[dictKey(t)] || []), ok = all.filter(id => itemStatus(id) === 'ok').length, ex = dictExcIds().length;
  return `<section class="card" style="border-left:5px solid var(--gold)"><div class="row sb"><h2 class="h2">Словарь ЕГЭ - заучить</h2><span class="kicker">${all.length} ${plural(all.length, 'слово', 'слова', 'слов')}</span></div>
    <p class="muted small" style="margin:0">Как пишутся слова из настоящих заданий 9-15: корни, приставки, суффиксы, окончания, НЕ, слитно-раздельно, Н и НН. Знаешь ${ok} из ${all.length}. В каждом задании 9-15 - вкладка «Словарь» со списком для чтения.</p>
    <div class="bar gold"><i style="width:${all.length ? ok / all.length * 100 : 0}%"></i></div>
    <div class="row"><button class="btn primary" data-a="dictGo" data-t="all">${ic('play', 18)} 10 слов вперемешку</button>${ex ? `<button class="btn" data-a="dictGo" data-t="all" data-f="exc">Исключения: ${ex}</button>` : ''}</div>
    <div class="row" style="gap:6px">${DICT_T.filter(t => dictOf(t).length).map(t => `<button class="btn sm ghost" data-a="openTask" data-n="${t}" data-s="dict">${t}: ${dictOf(t).length}</button>`).join('')}</div></section>`;
}
const vRuD0 = vRu;
vRu = function () { return packInject(vRuD0(), dictCardHTML()); };
/* «Исключения»: исключения из словаря ЕГЭ - отдельной карточкой */
const vExcD0 = vExc;
vExc = function () {
  const ids = dictExcIds(); if (!ids.length) return vExcD0();
  const ok = ids.filter(id => itemStatus(id) === 'ok').length;
  return vExcD0() + `<section class="card" style="border-left:5px solid var(--gold)"><div class="row sb"><span class="kicker">Исключения из словаря ЕГЭ</span><span class="small muted num">знаешь ${ok} из ${ids.length}</span></div>
    <p class="muted small" style="margin:0">Исключения, которые попадались в настоящих заданиях 9-15.</p>
    <div class="dlist">${DICT.filter(d => d.exc).map(d => `<div class="drow"><span class="dw">${dictWordHTML(d)}</span><span class="dy small muted">${esc(d.why)}</span></div>`).join('')}</div>
    <button class="btn sm" data-a="dictGo" data-t="all" data-f="exc">${ic('play', 16)} Тренировать: 10 исключений</button></section>`;
};
Object.assign(A, {
  dictGo: b => {
    const t = b.dataset.t, f = b.dataset.f, ts = t === 'all' ? DICT_T : [+t];
    let pool = ts.flatMap(x => TASK_ITEMS[dictKey(x)] || []);
    if (f === 'exc') pool = pool.filter(id => ITEMS[id]?.exc);
    if (!pool.length) { toast('Здесь пока нечего решать'); return; }
    startPool(t === 'all' ? (f === 'exc' ? 'Словарь ЕГЭ: исключения' : 'Словарь ЕГЭ: вперемешку') : `Словарь ЕГЭ · задание ${t}${f === 'exc' ? ': исключения' : ''}`, pool, 10, t === 'all' ? {} : { key: dictKey(t) });
  },
  dictFilt: b => { ui.dictF = b.dataset.f; render(); },
});
/* ---- «Если бы тест был сегодня» (12.12.2026, её слова: «какой-то мотивации не хватает») ----
   Первичные баллы за задания 1-26 по её последним ответам: доля верных среди решённых настоящих заданий номера (если их 3+),
   иначе - среди всех заданий номера; не решала ни одного - 0. Видно, сколько уже есть и какие 3 номера прибавят быстрее всего. */
function ruForecast() {
  let got = 0, max = 0; const rows = [];
  for (const T of RU_TASKS) {
    if (!T || T.n > 26) continue;
    max += T.pts;
    const real = (TASK_ITEMS['ruE:' + T.n] || []).filter(id => ITEMS[id]?.pk && itemStatus(id) !== 'new');
    const ids = real.length >= 3 ? real : ruPool(T.n).filter(id => itemStatus(id) !== 'new');
    if (ids.length < 3) { rows.push({ n: T.n, pct: null, pts: T.pts }); continue; }
    const pct = ids.filter(id => itemStatus(id) === 'ok').length / ids.length;
    got += T.pts * pct; rows.push({ n: T.n, pct, pts: T.pts });
  }
  return { got, max, rows };
}
function forecastHTML() {
  const F = ruForecast(), known = F.rows.filter(r => r.pct != null), unk = F.rows.filter(r => r.pct == null);
  if (known.length < 3) return '';
  const g = Math.round(F.got), weak = known.filter(r => r.pct < 0.8).sort((a, b) => (b.pts * (1 - b.pct)) - (a.pts * (1 - a.pct))).slice(0, 3);
  return `<section class="card" style="border-left:5px solid var(--violet)"><div class="row sb"><h2 class="h2">Если бы тест был сегодня</h2><span class="kicker num">${g} из ${F.max}</span></div>
    <div class="bar violet"><i style="width:${g / F.max * 100}%"></i></div>
    <p class="muted small" style="margin:0">Первичные баллы за задания 1-26 - по твоим последним ответам${unk.length ? `; ${unk.length} ${plural(unk.length, 'номер', 'номера', 'номеров')} ещё не решала - пока считаю их нулём` : ''}. Для 80+ нужно около 25 из 28 и сочинение от 18 из 22.</p>
    ${weak.length ? `<div class="kicker">Быстрее всего прибавят баллы</div><div class="row" style="gap:6px">${weak.map(r => `<button class="btn sm" data-a="openTask" data-n="${r.n}">${r.n}. ${esc(ruTask(r.n)?.title || '')} · ${Math.round(r.pct * 100)}%</button>`).join('')}</div>` : ''}
  </section>`;
}
{ const vH = vHome; vHome = function () { const h = vH(), f = forecastHTML(); return f ? h.replace(/(<section class="card plan">[\s\S]*?<\/section>)/, `$1${f}`) : h; }; }
{ const vR = vRu; vRu = function () { return packInject(vR(), forecastHTML()); }; }
/* «Ещё» из списка заданий на «Русском» (кнопки 9: N ...) открывают сразу вкладку «Словарь» */
{ const ot = A.openTask; A.openTask = b => { if (b?.dataset?.s === 'dict') { ui.dictF = 'all'; go({ v: 'task', n: +b.dataset.n, sub: 'dict' }); } else ot(b); }; }
/* задания, убранные по ответу ChatGPT «в задании ошибка», прячем ещё раз - когда загружены словарь и сборники */
packsReady.finally(() => setTimeout(() => { try { gptHideSync(); } catch {} }, 0));
