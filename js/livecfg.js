/* Wspólne dla rzutnika i telefonu: ustawienia pokoju, nazwy drużyn, pytanie z widoku, licznik czasu. */
(() => {
  const KQ = globalThis.KQ, KR = globalThis.CappyRoom, U = KQ.ui, { L, h } = U, C = KQ.liveCfg = {};
  C.PUB = 'https://app.cappysoft.pl/CappyQuizExam/klasa/'; C.TEAMS = ['Bobry|Beavers', 'Wydry|Otters', 'Lisy|Foxes', 'Sowy|Owls', 'Rysie|Lynxes', 'Żubry|Bison'];
  C.team = id => L(C.TEAMS[+id] || '?');
  /* parametry ?broker= i ?local= działają tylko na własnym komputerze, do testów i pokazów */
  C.cfg = joinUrl => { const c = { app: 'kapiquizexam', nicks: 'generated', lang: U.lang, joinUrl }, q = new URLSearchParams(location.search); if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === 'file:') { if (/^\d+$/.test(q.get('broker') || '')) c.brokers = ['ws://127.0.0.1:' + q.get('broker')]; if (q.has('local')) c.local = true; } return c; };
  C.err = e => KR.errorText(e, U.lang);
  /* widok z sieci nie zawiera numeru poprawnej odpowiedzi, dopóki prowadzący jej nie odsłoni */
  C.question = (v, mine, o = {}) => { const show = Number.isInteger(v.right), ord = show ? [v.right, ...[0, 1, 2, 3].filter(p => p !== v.right)] : [0, 1, 2, 3]; return U.question({ q: v.q.q, c: v.q.c, g: v.q.g, a: ord.map(p => v.q.a[p]), w: show ? ord.map(p => v.why[p]) : null }, [0, 1, 2, 3].map(p => ord.indexOf(p)), { pick: mine == null ? null : ord.indexOf(mine), show, count: show ? v.count : null, first: show ? v.first : null, ...o }); };
  C.table = (v, big) => h('div', { class: 'cols' }, v.teams && v.teams.length ? h('section', { class: 'sheet' }, h('h2', {}, L('Drużyny|Teams')), h('ol', { class: 'rank' }, v.teams.map(t => h('li', {}, h('span', {}, C.team(t.id)), h('b', {}, t.points)))), h('p', { class: 'dim' }, L('Średnia na osobę.|Average per person.'))) : null, v.top && v.top.length ? h('section', { class: 'sheet' }, h('h2', {}, L('Najwięcej punktów|Most points')), h('ol', { class: 'rank' }, v.top.map(t => h('li', {}, h('span', {}, t.nick), h('b', {}, t.points))))) : null);
  let T = 0; C.clock = room => { clearInterval(T); const f = () => document.querySelectorAll('.left').forEach(e => { const r = room.round, t = r && r.open ? room.timeLeft : null; e.textContent = t == null ? '' : U.time(t); e.classList.toggle('low', t != null && t < 10500); }); f(); T = setInterval(f, 250); };
})();
