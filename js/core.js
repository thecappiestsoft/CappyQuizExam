/* Rdzeń bez DOM: losowanie, układanie zestawów, ocena, powtórki, plan, pułapki, pliki. */
(() => {
  const KQ = globalThis.KQ = globalThis.KQ || {}, DAY = 864e5;
  KQ.hash = s => { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  KQ.rng = seed => { let a = KQ.hash(seed); const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f(); f.int = (x, y) => x + Math.floor(f() * (y - x + 1)); return f; };
  KQ.shuffle = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = r.int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  KQ.newSeed = () => (Date.now() % 1679616 * 36 + Math.floor(Math.random() * 1296)).toString(36).toUpperCase().slice(-6).padStart(6, 'K');

  /* ---- pytania ---- */
  /* strona telefonu w klasie nie wczytuje bazy, więc obie listy mogą być puste */
  KQ.BANK = KQ.BANK || []; KQ.GEN = KQ.GEN || []; const byId = new Map(KQ.BANK.map(q => [q.id, q])), gens = new Map(KQ.GEN.map(g => [g.id, g])), cache = new Map(); KQ.EXTRA = new Map();
  KQ.base = id => id.startsWith('g:') ? id.split(':').slice(0, 2).join(':') : id;
  KQ.get = id => {
    if (byId.has(id)) return byId.get(id); if (KQ.EXTRA.has(id)) return KQ.EXTRA.get(id); if (cache.has(id)) return cache.get(id);
    const m = /^g:(\w+):(\w+)$/.exec(id), g = m && gens.get(m[1]); if (!g) return null;
    for (let k = 0; k < 500; k++) { const r = KQ.rng(m[1] + m[2] + '/' + k), o = g.f((a, b) => r.int(a, b)), a = o.a.map(v => typeof v === 'number' ? String(v) : v), t = a.map(v => Array.isArray(v) ? v[0] : v); if (new Set(t).size === 4) { const q = { id, s: g.s, l: KQ.GLINK[g.l], q: o.q, a, w: o.w, c: o.c, g: o.g, gen: 1 }; cache.set(id, q); return q; } }
    return null;
  };
  KQ.secs = qual => Object.keys(KQ.QUALS[qual].mix);
  /* pula działu: pytania z bazy i szablony (szablon liczy się jak jedno pytanie) */
  KQ.pool = (s, gen = true) => [...KQ.BANK.filter(q => q.s === s).map(q => q.id), ...(gen ? KQ.GEN.filter(g => g.s === s).map(g => 'g:' + g.id) : [])];
  const real = (id, r) => /^g:\w+$/.test(id) ? id + ':' + r.int(1, 99999).toString(36) : id;
  /* kolejność odpowiedzi: każda litera jest poprawna mniej więcej tyle samo razy; o[pozycja] = numer odpowiedzi, 0 = poprawna */
  KQ.arrange = (ids, r) => { const pos = KQ.shuffle(ids.map((_, i) => i % 4), r); return ids.map((id, i) => { const o = KQ.shuffle([1, 2, 3], r); o.splice(pos[i], 0, 0); return { id, o }; }); };
  /* zestaw egzaminacyjny; ten sam seed, kwalifikacja i proporcje dają zawsze te same pytania */
  KQ.build = ({ qual, seed, mix = KQ.QUALS[qual].mix, gen = true }) => {
    const r = KQ.rng([qual, seed, KQ.mixCode(qual, mix)].join('|')), ids = [];
    for (const s of KQ.secs(qual)) ids.push(...KQ.shuffle(KQ.pool(s, gen), r).slice(0, mix[s] || 0).map(id => real(id, r)));
    return { qual, seed, items: KQ.arrange(KQ.shuffle(ids, r), r) };
  };
  /* wariant B: te same pytania, inna kolejność pytań i odpowiedzi */
  KQ.variant = (set, name) => { if (name === 'A') return set; const r = KQ.rng(set.seed + '|' + name); return { ...set, items: KQ.arrange(KQ.shuffle(set.items.map(x => x.id), r), r) }; };
  KQ.mixSum = m => Object.values(m).reduce((a, b) => a + b, 0);
  KQ.mixCode = (qual, mix) => { const d = KQ.QUALS[qual].mix, k = KQ.secs(qual); return k.every(s => d[s] === mix[s]) ? '' : k.map(s => mix[s] || 0).join('-'); };
  /* link do zestawu: #zestaw=INF.03~K7M2PQ~2-2-… */
  KQ.setCode = (qual, seed, mix) => [qual, seed, KQ.mixCode(qual, mix || KQ.QUALS[qual].mix)].filter(Boolean).join('~');
  KQ.parseSet = t => { const [qual, seed, m] = String(t).split('~'), Q = KQ.QUALS[qual]; if (!Q || !/^[A-Za-z0-9]{1,16}$/.test(seed || '')) return null; let mix = Q.mix; if (m) { const n = m.split('-').map(Number), k = KQ.secs(qual); if (n.length !== k.length || n.some((x, i) => !Number.isInteger(x) || x < 0 || x > KQ.pool(k[i]).length)) return null; mix = Object.fromEntries(k.map((s, i) => [s, n[i]])); const z = KQ.mixSum(mix); if (z < 1 || z > 60) return null; } return { qual, seed: seed.toUpperCase(), mix }; };

  /* ---- ocena ---- */
  KQ.grade = (exam, now) => {
    const sec = {}; let score = 0, r2w = 0, w2r = 0; const items = exam.items.map(x => { const q = KQ.get(x.id), ok = x.a === 0, s = q ? q.s : '?'; const z = sec[s] = sec[s] || [0, 0]; z[1]++; if (ok) { z[0]++; score++; } const log = x.log || []; if (log.length > 1) { if (ok && log.some(v => v !== 0)) w2r++; if (!ok && log.includes(0)) r2w++; } return { id: x.id, s, o: x.o, a: x.a == null ? -1 : x.a, ms: x.ms || 0, log, ok }; });
    return { t: now, qual: exam.qual, seed: exam.seed, kind: exam.kind || 'exam', score, total: items.length, ms: exam.used || 0, sec, items, r2w, w2r };
  };
  /* ---- nauka ---- po błędzie pytanie wraca po 1, 3 i 7 dniach; trzy dobre powtórki z rzędu kończą sprawę */
  const GAP = [1, 3, 7]; KQ.dayOf = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
  KQ.learn = (book, id, ok, day, pick) => {
    const k = KQ.base(id), e = book[k] = book[k] || { n: 0, ok: 0 }; e.n++; if (ok) e.ok++; e.last = ok ? 1 : 0; e.day = day;
    if (!ok) { e.rep = 0; e.due = day + GAP[0]; if (pick > 0) { e.w = e.w || [0, 0, 0]; e.w[pick - 1]++; } } else if (e.due != null && day >= e.due) { e.rep = (e.rep || 0) + 1; if (e.rep >= 3) { delete e.due; delete e.rep; } else e.due = day + GAP[e.rep]; }
    return e;
  };
  KQ.due = (book, qual, day) => { const s = new Set(KQ.secs(qual)); return Object.keys(book).filter(k => book[k].due != null && book[k].due <= day && secOf(k) && s.has(secOf(k))).sort((a, b) => book[a].due - book[b].due); };
  const secOf = KQ.secOf = k => k.startsWith('g:') ? (gens.get(k.split(':')[1]) || {}).s : (byId.get(k) || KQ.EXTRA.get(k) || {}).s;
  KQ.stat = (book, s) => { const p = KQ.pool(s); let seen = 0, good = 0; for (const k of p) { const e = book[k]; if (e && e.n) { seen++; if (e.last) good++; } } return { all: p.length, seen, good }; };
  /* ostrożny szacunek: brak danych liczy się jak strzał (25%), a waga strzału maleje z liczbą rozwiązanych pytań */
  KQ.strength = (book, s) => { const { seen, good } = KQ.stat(book, s); return (good + 1) / (seen + 4); };
  KQ.predict = (book, qual, mix = KQ.QUALS[qual].mix) => Object.keys(mix).reduce((a, s) => a + mix[s] * KQ.strength(book, s), 0) * KQ.EXAM.n / KQ.mixSum(mix);
  const reals = (keys, r) => keys.map(k => real(k, r));
  /* wybór do nauki: najpierw nowe, potem ostatnio błędne, na końcu znane (najdawniej widziane) */
  KQ.pickTrain = (book, keys, n, r, day = 0) => { const v = k => { const e = book[k]; return !e ? 0 : !e.last && e.day !== day ? 1 : e.last ? 2 + Math.min(1, e.n / 20) : 4; }; return reals(KQ.shuffle(keys, r).sort((a, b) => v(a) - v(b) || ((book[a] || {}).day || 0) - ((book[b] || {}).day || 0)).slice(0, n), r); };
  KQ.quick = (book, qual, n, r, day) => { const mix = KQ.QUALS[qual].mix, bag = Object.keys(mix).flatMap(s => Array(mix[s]).fill(s)), cnt = {}; KQ.shuffle(bag, r).slice(0, n).forEach(s => cnt[s] = (cnt[s] || 0) + 1); return KQ.shuffle(Object.keys(cnt).flatMap(s => KQ.pickTrain(book, KQ.pool(s), cnt[s], r, day)), r); };
  KQ.realIds = (keys, seed) => reals(keys, KQ.rng(seed));

  /* ---- plan do egzaminu ---- */
  KQ.plan = (book, qual, today, exam, hist = []) => {
    const left = exam - today, mix = KQ.QUALS[qual].mix, S = Object.keys(mix), due = KQ.due(book, qual, today).length, unseen = S.reduce((a, s) => { const x = KQ.stat(book, s); return a + x.all - x.seen; }, 0);
    const mock = d => { const l = exam - d; return l > 0 && (l === 2 || (l > 4 && (l - 2) % 7 === 0)); };
    const days = Math.max(1, left - 2), fresh = Math.min(30, Math.max(10, Math.ceil(unseen / days / 5) * 5));
    /* działy na dziś: co najwięcej da na egzaminie (liczba zadań × to, czego jeszcze brakuje) */
    const rank = S.map(s => ({ s, gain: mix[s] * (1 - KQ.strength(book, s)) })).sort((a, b) => b.gain - a.gain);
    const off = ((today % 3) + 3) % 3, focus = [rank[off % rank.length].s, rank[(off + 3) % rank.length].s];
    const cal = []; for (let d = today; d <= exam && cal.length < 21; d++) cal.push({ d, mock: mock(d), exam: d === exam, due: Object.keys(book).filter(k => S.includes(secOf(k)) && (d === today ? book[k].due <= d : book[k].due === d)).length });
    return { left, due, fresh, focus, rank, mock: mock(today) && !hist.some(h => h.kind === 'exam' && h.qual === qual && KQ.dayOf(h.t) === today), cal, unseen, enough: unseen <= fresh * days };
  };

  /* ---- Fabryka pułapek ---- */
  KQ.LIM = { q: 400, c: 900, a: 160, w: 300, by: 40 };
  const cut = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n), low = s => cut(s, 999).toLowerCase().replace(/[`*.,;:!?"„”]/g, '').replace(/\s+/g, ' ').trim();
  KQ.cleanTrap = x => { if (!x || typeof x !== 'object' || !Array.isArray(x.a) || !Array.isArray(x.w)) return null; const t = { s: KQ.SECTIONS[x.s] ? x.s : 'inf', q: cut(x.q, KQ.LIM.q), a: [0, 1, 2, 3].map(i => cut(x.a[i], KQ.LIM.a)), w: [0, 1, 2, 3].map(i => cut(x.w[i], KQ.LIM.w)), by: cut(x.by, KQ.LIM.by) }; const c = cut(x.c, KQ.LIM.c); if (c) t.c = c; t.id = 't:' + KQ.hash(JSON.stringify([t.q, t.c || '', t.a])).toString(36); if (['wait', 'ok', 'no'].includes(x.st)) t.st = x.st; if (x.note) t.note = cut(x.note, 300); return t; };
  const words = s => new Set(low(s).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 3));
  KQ.similar = (a, b) => { const x = words(a), y = words(b); if (x.size < 4 || y.size < 4) return low(a) === low(b) ? 1 : 0; let n = 0; x.forEach(w => y.has(w) && n++); return n / Math.min(x.size, y.size); };
  /* zwraca [{lvl: 'err' | 'warn', m}]; błędy trzeba poprawić, ostrzeżenia warto */
  KQ.checkTrap = t => {
    const out = [], e = m => out.push({ lvl: 'err', m }), w = m => out.push({ lvl: 'warn', m }), A = t.a.map(low);
    if (t.q.length < 10) e('Napisz treść pytania (co najmniej 10 znaków).|Write the question (at least 10 characters).');
    if (A.some(x => !x) && t.a.some(x => !x)) e('Uzupełnij wszystkie cztery odpowiedzi.|Fill in all four answers.');
    else if (new Set(t.a.map(x => x.replace(/\s+/g, ' ').trim())).size < 4) e('Dwie odpowiedzi są takie same.|Two answers are the same.');
    else if (new Set(A).size < 4) w('Dwie odpowiedzi różnią się tylko wielkością liter lub znakami. Czy to celowe?|Two answers differ only in case or punctuation. Is that intended?');
    if (t.w.slice(1).some(x => x.length < 10)) e('Przy każdej pułapce napisz, dlaczego ktoś mógł ją wybrać i co jest nie tak.|For each trap, say why someone might choose it and what is wrong.');
    if (t.w[0].length < 10) e('Wyjaśnij, dlaczego poprawna odpowiedź jest poprawna.|Explain why the correct answer is right.');
    if (t.a.every(Boolean)) {
      const L = t.a.map(x => x.length), mx = Math.max(...L.slice(1)), mn = Math.min(...L.slice(1)); if (L[0] > mx * 1.4 + 3) w('Poprawna odpowiedź jest wyraźnie najdłuższa. To podpowiedź.|The correct answer is clearly the longest. That gives it away.'); if (L[0] < mn * 0.6 - 3) w('Poprawna odpowiedź jest wyraźnie najkrótsza. To podpowiedź.|The correct answer is clearly the shortest. That gives it away.');
      if (t.a.some(x => /wszystkie (powyższe|odpowiedzi)|żadn[ae] z|all of the above|none of the above/i.test(x))) w('„Wszystkie powyższe” i „żadna z powyższych” nie działają, gdy odpowiedzi są tasowane.|“All of the above” does not work when answers are shuffled.');
      if (t.a.slice(1).some(x => /(^|\s)(zawsze|nigdy|tylko|always|never|only)(\s|$)/i.test(x)) && !/(^|\s)(zawsze|nigdy|tylko|always|never|only)(\s|$)/i.test(t.a[0])) w('Słowa „zawsze”, „nigdy”, „tylko” zwykle zdradzają pułapkę.|Words like “always”, “never”, “only” usually give a trap away.');
    }
    if (/(^|\s)(nie|not)(\s|$)/i.test(t.q) && !/\*\*[^*]*(nie|not)[^*]*\*\*/i.test(t.q)) w('W pytaniu jest „nie”. Jeśli odwraca sens, wyróżnij je: **nie**.|The question contains “not”. If it reverses the meaning, mark it: **not**.');
    const dup = KQ.BANK.find(q => !q.c && !t.c && KQ.similar(Array.isArray(q.q) ? q.q[0] : q.q, t.q) >= 0.8); if (dup) w('Bardzo podobne pytanie jest już w bazie: |A very similar question is already in the bank: '.split('|').map(x => x + (Array.isArray(dup.q) ? dup.q[0] : dup.q)).join('|'));
    return out;
  };
  /* wynik autora: ile osób złapała każda pułapka; najlepsze pytanie rozwiązuje część osób, a każda pułapka kogoś kusi */
  KQ.trapStat = c => { const n = c.reduce((a, b) => a + b, 0), caught = n - c[0], live = c.slice(1).filter(x => x > 0).length; return { n, caught, live, rate: n ? caught / n : 0, note: n < 5 ? 'few' : c[0] === n ? 'easy' : c[0] / n < 0.2 ? 'hard' : live < 3 ? 'dead' : 'good' }; };

  /* ---- pliki i linki ---- suma kontrolna wykrywa uszkodzenie albo ręczną zmianę; nie jest zabezpieczeniem */
  KQ.pack = (kind, data) => { const o = { app: 'KapiQuizExam', v: 1, kind, data }; o.sum = KQ.hash(JSON.stringify([kind, data])).toString(36); return o; };
  KQ.unpack = (t, kind) => { let o; try { o = typeof t === 'string' ? JSON.parse(t) : t; } catch (e) { throw Error('To nie jest plik CappyQuizExam.|This is not a CappyQuizExam file.'); } if (!o || o.app !== 'KapiQuizExam' || !o.data) throw Error('To nie jest plik CappyQuizExam.|This is not a CappyQuizExam file.'); if (kind && ![].concat(kind).includes(o.kind)) throw Error('Ten plik ma inne przeznaczenie.|This file is for something else.'); return { kind: o.kind, data: o.data, intact: o.sum === KQ.hash(JSON.stringify([o.kind, o.data])).toString(36) }; };
  KQ.toUrl = o => { const u = new TextEncoder().encode(JSON.stringify(o)); let s = ''; u.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  KQ.fromUrl = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  const int = (v, m = 1e9) => Math.max(0, Math.min(m, Math.floor(+v) || 0));
  /* plik ucznia: tylko pseudonim, wyniki działów, błędne wybory i próby */
  KQ.student = (st, qual, now) => { const sec = {}, traps = {}; for (const s of KQ.secs(qual)) { const x = KQ.stat(st.book, s); if (x.seen) sec[s] = [x.good, x.seen]; } for (const k in st.book) if (st.book[k].w && !k.startsWith('g:') && !k.startsWith('t:') && KQ.secs(qual).includes(secOf(k))) traps[k] = st.book[k].w; return KQ.pack('student', { name: cut(st.name, 40), qual, t: now, sec, traps, exams: st.hist.filter(h => h.kind === 'exam' && h.qual === qual).slice(-20).map(h => [h.t, h.score, h.total, h.ms]) }); };
  KQ.cleanStudent = d => { if (!d || !KQ.QUALS[d.qual]) throw Error('Brakuje kwalifikacji w pliku.|The file has no qualification.'); const sec = {}, traps = {}; for (const s of KQ.secs(d.qual)) { const v = (d.sec || {})[s]; if (Array.isArray(v)) { const n = int(v[1], 9999); sec[s] = [int(v[0], n), n]; } } for (const k of Object.keys(d.traps || {}).slice(0, 2000)) if (byId.has(k) && Array.isArray(d.traps[k])) traps[k] = [0, 1, 2].map(i => int(d.traps[k][i], 999)); return { name: cut(d.name, 40) || '?', qual: d.qual, t: int(d.t, 9e15), sec, traps, exams: (Array.isArray(d.exams) ? d.exams : []).slice(-20).filter(Array.isArray).map(x => [int(x[0], 9e15), int(x[1], 60), int(x[2], 60), int(x[3], 9e9)]) }; };
  KQ.classMap = list => { const sec = {}, traps = {}; for (const u of list) { for (const s in u.sec) { const z = sec[s] = sec[s] || { good: 0, seen: 0, n: 0 }; z.good += u.sec[s][0]; z.seen += u.sec[s][1]; z.n++; } for (const k in u.traps) u.traps[k].forEach((c, i) => { if (c) { const x = traps[k + '#' + (i + 1)] = traps[k + '#' + (i + 1)] || { id: k, i: i + 1, people: 0, n: 0 }; x.people++; x.n += c; } }); } return { sec, traps: Object.values(traps).sort((a, b) => b.people - a.people || b.n - a.n) }; };
})();
