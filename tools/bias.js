// Pokazuje, czy poprawną odpowiedź da się odgadnąć po długości. Uruchom: node tools/bias.js
const { all } = require('./parse.js');
const q = all(), P = t => Array.isArray(t) ? t[0] : t, L = {};
for (const x of q) { const a = x.a.map(v => P(v).length), o = Math.max(...a.slice(1)), m = Math.min(...a.slice(1));
  const r = L[x.s] ||= { n: 0, long: 0, short: 0 }; r.n++; if (a[0] > o * 1.0) r.long++; if (a[0] < m) r.short++;
  if (process.argv[2] === '-v' && a[0] > o * 1.25 + 3) console.log(x.s, a.join('/'), P(x.q).slice(0, 70)); }
console.table(L); console.log(q.length, 'najdłuższa', Object.values(L).reduce((s, r) => s + r.long, 0), 'najkrótsza', Object.values(L).reduce((s, r) => s + r.short, 0));
