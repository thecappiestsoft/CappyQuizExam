#!/usr/bin/env node
/* content/*.txt + content/courses.json → js/bank.js. Użycie: node tools/build.js */
const fs = require('fs'), path = require('path'), { all, DIR } = require('./parse.js');
const Q = all(), C = JSON.parse(fs.readFileSync(path.join(DIR, 'courses.json'), 'utf8')), links = {}; let bad = 0;
for (const q of Q) {
  if (links[q.l]) continue;
  if (/^https:/.test(q.l)) { const [u, pl, en] = q.l.split('|'); links[q.l] = [u, pl, en]; continue; }
  const [c, l] = q.l.split('/'), t = C[c] && C[c][l]; if (!t) { bad++; console.log(`BŁĄD ${q.file}:${q.line} nie ma lekcji ${q.l}`); continue; }
  const repo = c === 'Bootstrap' ? 'CSS' : c; links[q.l] = [`https://app.cappysoft.pl/CappyPasta-${repo}/`, `CappyPasta ${c.replace('-', ' ')}: ${t[0]}`, `CappyPasta ${c.replace('-', ' ')}: ${t[1]}`];
}
if (bad) process.exit(1);
const G = {}; for (const [, k] of fs.readFileSync(path.join(__dirname, "../js/gen.js"), "utf8").matchAll(/ l: '([^']+)'/g)) { let i = Object.keys(links).findIndex(x => x === k || (k.endsWith("|") && x.startsWith(k))); if (i < 0) { const [c, l] = k.split("/"), t = C[c] && C[c][l]; if (!t) { console.log("BŁĄD gen.js nie ma lekcji " + k); process.exit(1); } links[k] = [`https://app.cappysoft.pl/CappyPasta-${c}/`, `CappyPasta ${c.replace("-", " ")}: ${t[0]}`, `CappyPasta ${c.replace("-", " ")}: ${t[1]}`]; i = Object.keys(links).length - 1; } G[k] = i; }
const p = a => a[0] === a[1] ? a[0] : a, keys = Object.keys(links);
const rows = Q.map(q => { const o = { id: q.id, s: q.s, l: keys.indexOf(q.l), q: p(q.q), a: q.a.map(p), w: q.w.map(p) }; if (q.code) { o.c = q.code; o.g = q.lang; } return JSON.stringify(o); });
fs.writeFileSync(path.join(__dirname, '..', 'js', 'bank.js'), '/* Wygenerowane przez tools/build.js z content/*.txt – nie edytuj ręcznie. a[0] to zawsze poprawna odpowiedź; aplikacja tasuje kolejność. */\n(globalThis.KQ = globalThis.KQ || {}).BANK = [\n' + rows.join(',\n') + '\n];\nKQ.LINKS = ' + JSON.stringify(keys.map(k => links[k])) + ';\nKQ.GLINK = ' + JSON.stringify(G) + ';\n');
const n = {}; Q.forEach(q => n[q.s] = (n[q.s] || 0) + 1); console.log(Q.length + ' pytań', JSON.stringify(n));
