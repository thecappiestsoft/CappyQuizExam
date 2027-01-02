/* Wspólne klocki ekranu: język, elementy, treść pytania, kółka karty odpowiedzi. Używa ich aplikacja i strona telefonu w klasie. */
(() => {
  const KQ = globalThis.KQ = globalThis.KQ || {}, U = KQ.ui = { lang: 'pl' }, W = window;
  /* L: tekst interfejsu 'polski|english'; B: treść pytania, tekst albo [pl, en] */
  U.L = s => { s = String(s); const i = s.indexOf('|'); return i < 0 ? s : U.lang === 'en' ? s.slice(i + 1) : s.slice(0, i); };
  U.B = t => Array.isArray(t) ? t[U.lang === 'en' ? 1 : 0] : t;
  const L = U.L;
  const add = (e, k) => { for (const c of k.flat(9)) if (c != null && c !== false && c !== '') e.append(c instanceof Node ? c : String(c)); return e; };
  U.h = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const k in at) { const v = at[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'open' || k === 'selected') e[k] = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); } return add(e, kids); };
  const h = U.h; U.btn = (t, f, at = {}) => h('button', { type: 'button', onclick: f, ...at, class: 'btn ' + (at.class || '') }, L(t));
  /* cappy-a11y v1 – odświeżenie części ekranu nie gubi fokusu: wraca na ten sam przycisk, a gdy go już nie ma, na sąsiedni tego samego rodzaju */
  const FOK = 'button,a[href],input,select,textarea,summary,[tabindex="0"]', opis = x => x.getAttribute('aria-label') || x.textContent;
  U.fill = (e, ...k) => {
    const a = document.activeElement, was = a && a !== e && a !== document.body && e.contains(a) && a.matches(FOK), t = was && opis(a), typ = was && (x => x.tagName === a.tagName && x.className === a.className && !x.disabled), at = was ? [...e.querySelectorAll(FOK)].filter(typ).indexOf(a) : -1, cur = was && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null; e.replaceChildren(); add(e, k);
    if (was && !e.contains(document.activeElement)) { const l = [...e.querySelectorAll(FOK)].filter(typ), same = l.filter(x => opis(x) === t), n = same.includes(l[at]) ? l[at] : same[0] || l[Math.min(at, l.length - 1)]; if (n) { n.focus({ preventScroll: true }); if (cur && cur[0] !== null && n.setSelectionRange) try { n.setSelectionRange(...cur); } catch (x) { /* pole bez zaznaczenia */ } } } return e;
  };
  /* `kod` i **pogrubienie** zamieniane na elementy; cała reszta to zwykły tekst, więc treść z zewnątrz nie wstawi HTML */
  U.md = t => String(t).split(/(`[^`]+`|\*\*[^*]+\*\*)/).map(p => /^`[^`]+`$/.test(p) ? h('code', {}, p.slice(1, -1)) : /^\*\*[^*]+\*\*$/.test(p) ? h('strong', {}, p.slice(2, -2)) : p);
  U.LET = ['A', 'B', 'C', 'D'];
  U.LANGS = { js: 'JavaScript', php: 'PHP', py: 'Python', sql: 'SQL', html: 'HTML', css: 'CSS', cs: 'C#', cpp: 'C++', java: 'Java', kt: 'Kotlin', xml: 'XML', xaml: 'XAML', dom: 'HTML', txt: '', sh: 'Terminal', json: 'JSON', jsx: 'React' };
  U.code = (c, g) => h('figure', { class: 'code' }, U.LANGS[g] ? h('figcaption', {}, U.LANGS[g]) : null, h('pre', { tabindex: 0 }, c));
  U.bubble = (i, st = '') => h('span', { class: 'bub ' + st, 'aria-hidden': 'true' }, U.LET[i]);
  /* pytanie z odpowiedziami. o: kolejność; pick: numer wybranej odpowiedzi; show: czy odsłonić */
  U.question = (q, o, { pick, show, onPick, count, first, lock, head } = {}) => {
    const box = h('section', { class: 'quest' + (show ? ' shown' : '') }, head, h('h2', { class: 'qt', tabindex: -1 }, U.md(U.B(q.q))), q.c ? U.code(q.c, q.g) : null);
    const top = count ? Math.max(1, ...count) : 1, list = h('div', { class: 'ans', role: 'group', 'aria-label': L('Odpowiedzi|Answers') });
    o.forEach((k, pos) => {
      const on = pick === k, good = show && k === 0, wrong = show && on && k !== 0, st = good ? 'good' : wrong ? 'wrong' : on ? 'on' : '';
      const body = h('span', { class: 'at' }, h('span', { class: 'a' }, U.md(U.B(q.a[k]))), good ? h('b', { class: 'tag ok' }, L(on ? '✓ dobrze|✓ correct' : '✓ poprawna|✓ correct answer')) : wrong ? h('b', { class: 'tag no' }, L('✕ twój wybór|✕ your choice')) : null, show && q.w && q.w[k] ? h('span', { class: 'why' }, U.md(U.B(q.w[k]))) : null,
        count ? h('span', { class: 'cnt' }, h('i', { style: `width:${Math.round(55 * count[pos] / top)}%` }), h('span', {}, String(count[pos]), first ? L(` (przed naradą ${first[pos]})| (before talking ${first[pos]})`) : '')) : null);
      list.append(show || lock || !onPick ? h('div', { class: 'opt ' + st }, U.bubble(pos, st), body) : h('button', { type: 'button', class: 'opt ' + st, 'aria-pressed': String(on), 'data-pos': pos, onclick: () => onPick(k, pos) }, U.bubble(pos, st), h('span', { class: 'sr' }, U.LET[pos] + ': '), body));
    });
    box.append(list); return box;
  };
  U.toast = t => { const e = document.getElementById('toast'); if (!e) return; e.textContent = L(t); e.classList.add('on'); clearTimeout(U._t); U._t = setTimeout(() => { e.classList.remove('on'); U._t = setTimeout(() => { e.textContent = ''; }, 300); }, 4200); };
  /* okno z pytaniem; zwraca Promise z wartością przycisku albo null */
  U.dialog = (title, body, buttons = [['Zamknij|Close', null, 'go']]) => new Promise(res => { const d = document.getElementById('dlg'); let val = null; d.setAttribute('aria-label', L(title)); U.fill(d, h('h2', {}, L(title)), body, h('div', { class: 'row end' }, buttons.map(([t, v, c]) => U.btn(t, () => { val = v; d.close(); }, { class: c || '' })))); d.onclose = () => { d.replaceChildren(); res(val); }; d.showModal(); });
  U.time = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  U.date = t => new Date(t).toLocaleDateString(U.lang === 'en' ? 'en-GB' : 'pl-PL', { day: 'numeric', month: 'short' });
  U.pl = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;
  U.nq = n => U.lang === 'en' ? `${n} question${n === 1 ? '' : 's'}` : `${n} ${U.pl(n, 'pytanie', 'pytania', 'pytań')}`;
  U.save = (name, text, type = 'application/json') => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  U.files = (multi, f) => { const i = h('input', { type: 'file', accept: '.json,application/json', multiple: multi }); i.onchange = async () => { const out = []; for (const x of i.files) out.push([x.name, x.size > 3e6 ? '' : await x.text()]); f(out); }; i.click(); };
  U.copy = async (t, m) => { try { await navigator.clipboard.writeText(t); U.toast(m || 'Skopiowano.|Copied.'); } catch (e) { await U.dialog('Skopiuj tekst|Copy the text', h('textarea', { rows: 5, readonly: true, onfocus: x => x.target.select() }, t)); } };
  U.logo = () => { const s = document.createElement('span'); s.className = 'logo'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="0 0 64 64"><rect x="6" y="3" width="52" height="58" rx="5" fill="var(--sheet)" stroke="var(--pink)" stroke-width="2.5"/><path d="M6 12h7M6 22h7M6 32h7M6 42h7M6 52h7" stroke="var(--mark)" stroke-width="4"/><path d="M20 41c-1-11 5-20 15-20 3 0 5 1 7 2l4-3 1 6c4 3 6 7 6 11 0 6-5 9-12 9H27c-4 0-7-2-7-5z" fill="#8a5a3c"/><circle cx="39" cy="31" r="2.2" fill="#241710"/><ellipse cx="49" cy="35" rx="2.4" ry="1.8" fill="#4a2d1d"/><circle cx="26" cy="53" r="3.4" fill="none" stroke="var(--pink)" stroke-width="2"/><circle cx="37" cy="53" r="4.2" fill="var(--mark)"/><circle cx="48" cy="53" r="3.4" fill="none" stroke="var(--pink)" stroke-width="2"/></svg>'; return s; };
  U.foot = () => h('p', {}, L('Nieoficjalna pomoc naukowa, niezwiązana z CKE ani OKE. |Unofficial study aid, not affiliated with the Polish exam boards (CKE, OKE). '), '© 2026 ', h('a', { href: 'https://cappysoft.pl', target: '_blank', rel: 'noopener' }, 'CappySoft.pl'), h('a', { class: 'cs-o', href: 'https://cappysoft.pl/2026/12/25/cappyquizexam/', target: '_blank', rel: 'noopener' }, h('span', { lang: 'pl' }, 'O aplikacji na CappySoft.pl'), h('span', { lang: 'en' }, 'About this app on CappySoft.pl')));
})();
