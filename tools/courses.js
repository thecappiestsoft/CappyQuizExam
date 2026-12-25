#!/usr/bin/env node
/* Spis lekcji kursów CappyPasta → content/courses.json. Użycie: node tools/courses.js <folder ze sklonowanymi repozytoriami CappyPasta-*> */
const fs = require('fs'), path = require('path'), dir = process.argv[2]; if (!dir) { console.log('Podaj folder z repozytoriami CappyPasta-*'); process.exit(1); }
const NAME = { HTML: 'html', CSS: 'css', JavaScript: 'js', PHP: 'php', 'Bazy-Danych': 'mysql', Android: 'kt' }, out = {};
const name = n => typeof n === 'string' ? n : n.neutral;
for (const r of ['HTML', 'CSS', 'Bootstrap', 'JavaScript', 'PHP', 'Bazy-Danych', 'CS', 'Python', 'Testy-Jednostkowe', 'Algorytmy', 'WPF', 'Android', 'React', 'Django']) {
  const repo = r === 'Bootstrap' ? 'CSS' : r, w = globalThis.window = {}, d = path.join(dir, 'CappyPasta-' + repo, 'js', 'data');
  for (const f of fs.readdirSync(d)) (0, eval)(fs.readFileSync(path.join(d, f), 'utf8'));
  const put = (C, pl, en) => { out[r] = out[r] || {}; C[pl].forEach((c, i) => c.lessons.forEach((l, j) => { const e = C[en][i]; out[r][l.id] = [name(c.name) + ' › ' + l.title, name(e.name) + ' › ' + e.lessons[j].title]; })); };
  if (w.COURSES) for (const k of ['cs', 'py', 'cpp', 'java']) put(w.COURSES[k], 'pl', 'en');
  else { const C = w.COURSE; put(r === 'Bootstrap' ? C.bootstrap : NAME[r] ? C[NAME[r]] : C, 'pl', 'en'); }
}
fs.writeFileSync(path.join(__dirname, '..', 'content', 'courses.json'), JSON.stringify(out, null, 0).replace(/\],/g, '],\n'));
for (const k in out) console.log(k, Object.keys(out[k]).length);
