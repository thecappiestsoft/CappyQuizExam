/* Reguły trybów klasowych bez sieci i bez DOM: stan + zdarzenie → nowy stan. Transport daje CappyRoom (opis styku: docs/klasa.md).
   Stan prowadzącego zawiera poprawne odpowiedzi, więc do uczniów wolno wysłać tylko wynik KQ.live.view(). */
(() => {
  const KQ = globalThis.KQ = globalThis.KQ || {}, L = KQ.live = {};
  const who = (s, id) => s.people[id] || { nick: '?', team: '' };
  /* Liczy się tylko poprawność, nie szybkość.
     mode: 'solo' każdy za siebie, 'team' średnia drużyny, 'council' najpierw własna odpowiedź, potem narada i druga odpowiedź */
  L.duel = ({ items, mode = 'solo', seconds = 60 }) => ({ kind: 'duel', mode, seconds, items, i: -1, phase: 'lobby', ballot: 0, people: {}, votes: {}, first: {}, points: {}, log: [] });
  L.factory = ({ seconds = 60 } = {}) => ({ kind: 'factory', seconds, entries: [], i: -1, phase: 'collect', people: {}, votes: {}, points: {}, log: [] });
  const add = (p, id, n) => ({ ...p, [id]: (p[id] || 0) + n });
  L.step = (s, e) => {
    if (e.type === 'people') return { ...s, people: Object.fromEntries(e.list.map(p => [p.id, { nick: p.nick, team: p.team || '' }])) };
    if (e.type === 'end') return { ...s, phase: 'end' };
    return s.kind === 'duel' ? duel(s, e) : factory(s, e);
  };
  const okVote = (s, e) => s.phase === 'ask' && s.people[e.id] && Number.isInteger(e.pos) && e.pos >= 0 && e.pos < 4;
  function duel(s, e) {
    const it = s.items[s.i];
    if (e.type === 'next' && ['lobby', 'show'].includes(s.phase)) return s.i + 1 >= s.items.length ? { ...s, phase: 'end' } : { ...s, i: s.i + 1, phase: 'ask', ballot: 1, votes: {}, first: {} };
    if (e.type === 'vote' && okVote(s, e)) return { ...s, votes: { ...s.votes, [e.id]: { pos: e.pos } } };
    if (e.type === 'close' && s.phase === 'ask') {
      if (s.mode === 'council' && s.ballot === 1) return { ...s, phase: 'talk', first: s.votes, votes: {} };
      let points = s.points; const count = [0, 0, 0, 0]; for (const id in s.votes) { const v = s.votes[id]; count[v.pos]++; if (it.o[v.pos] === 0) points = add(points, id, 100); }
      const fc = [0, 0, 0, 0]; for (const id in s.first) fc[s.first[id].pos]++;
      return { ...s, phase: 'show', points, log: [...s.log, { id: it.id, o: it.o, count, first: s.mode === 'council' ? fc : null }] };
    }
    if (e.type === 'again' && s.phase === 'talk') return { ...s, phase: 'ask', ballot: 2, votes: {} };
    return s;
  }
  function factory(s, e) {
    const cur = L.open(s)[s.i];
    if (e.type === 'submit' && s.phase === 'collect' && s.people[e.id]) { const t = KQ.cleanTrap({ ...e.trap, by: who(s, e.id).nick }); if (!t || KQ.checkTrap(t).some(x => x.lvl === 'err') || s.entries.filter(x => x.author === e.id && x.st !== 'no').length >= 3 || s.entries.filter(x => x.author === e.id).length >= 10 || s.entries.some(x => x.t.id === t.id)) return s; return { ...s, entries: [...s.entries, { author: e.id, t, st: 'wait' }] }; }
    if (e.type === 'judge' && s.phase === 'collect') return { ...s, entries: s.entries.map(x => x.t.id === e.trap ? { ...x, st: e.ok ? 'ok' : 'no', note: String(e.note || '').slice(0, 300) } : x) };
    if (e.type === 'next' && ['collect', 'show'].includes(s.phase)) return s.i + 1 >= L.open(s).length ? { ...s, phase: s.i < 0 ? 'collect' : 'end' } : { ...s, i: s.i + 1, phase: 'ask', votes: {}, o: KQ.arrange([L.open(s)[s.i + 1].t.id], KQ.rng(L.open(s)[s.i + 1].t.id + s.i))[0].o };
    if (e.type === 'vote' && okVote(s, e) && e.id !== cur.author) return { ...s, votes: { ...s.votes, [e.id]: { pos: e.pos } } };
    if (e.type === 'close' && s.phase === 'ask') {
      let points = s.points; const count = [0, 0, 0, 0], c = [0, 0, 0, 0]; for (const id in s.votes) { const p = s.votes[id].pos; count[p]++; c[s.o[p]]++; if (s.o[p] === 0) points = add(points, id, 100); }
      /* autor dostaje punkty za złapane osoby, ale tylko gdy ktoś jednak odpowiedział dobrze: pytanie bez dobrych odpowiedzi bywa po prostu niejasne */
      if (c[0]) points = add(points, cur.author, Math.min(200, 50 * (c[1] + c[2] + c[3])) + 25 * c.slice(1).filter(Boolean).length);
      return { ...s, phase: 'show', points, log: [...s.log, { id: cur.t.id, o: s.o, count, first: null }] };
    }
    return s;
  }
  L.open = s => s.entries.filter(x => x.st === 'ok');
  L.question = s => s.kind === 'duel' ? s.items[s.i] && { q: KQ.get(s.items[s.i].id), o: s.items[s.i].o } : L.open(s)[s.i] && { q: L.open(s)[s.i].t, o: s.o };
  /* drużyna dostaje średnią z punktów osób, więc mniejsza drużyna nie traci */
  L.teams = s => { const t = {}; for (const id in s.people) { const k = s.people[id].team; if (k) { const x = t[k] = t[k] || { sum: 0, n: 0 }; x.sum += s.points[id] || 0; x.n++; } } return Object.entries(t).map(([id, x]) => ({ id, points: Math.round(x.sum / x.n), n: x.n })).sort((a, b) => b.points - a.points); };
  L.table = s => Object.keys(s.people).map(id => ({ id, nick: who(s, id).nick, team: who(s, id).team, points: s.points[id] || 0 })).sort((a, b) => b.points - a.points);
  /* to, co wolno pokazać wszystkim: przed ujawnieniem bez poprawnej odpowiedzi, wyjaśnień i rozkładu głosów */
  L.view = s => {
    const v = { kind: s.kind, mode: s.mode || 'solo', phase: s.phase, i: s.i, n: s.kind === 'duel' ? s.items.length : L.open(s).length, seconds: s.seconds, ballot: s.ballot || 1, voted: Object.keys(s.votes).length, of: Object.keys(s.people).length };
    const x = ['ask', 'talk', 'show'].includes(s.phase) && L.question(s); if (x) { v.q = { s: x.q.s, q: x.q.q, a: x.o.map(k => x.q.a[k]) }; if (x.q.c) { v.q.c = x.q.c; v.q.g = x.q.g; } }
    if (s.phase === 'show') { const l = s.log[s.log.length - 1]; v.right = x.o.indexOf(0); v.why = x.o.map(k => x.q.w[k]); v.count = l.count; if (l.first) v.first = l.first; if (s.kind === 'factory') v.by = x.q.by; }
    if (s.kind === 'factory') v.waiting = s.entries.filter(e => e.st === 'wait').length;
    if (['show', 'end'].includes(s.phase)) { v.top = L.table(s).slice(0, 5).map(({ nick, team, points }) => ({ nick, team, points })); v.teams = L.teams(s); }
    return v;
  };
})();
