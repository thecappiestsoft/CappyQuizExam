/* Czyta content/*.txt i oddaje listę pytań. Format opisuje README. */
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '..', 'content');
const pair = (s, where) => { const p = s.split('¦').map(x => x.trim()); if (p.length > 2) throw Error(where + ': za dużo ¦'); return p.length === 2 ? p : [p[0], p[0]]; };
const hash = s => { let h = 0x811c9dc5; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36).padStart(7, '0').slice(-6); };
function parse(file) {
  const lines = fs.readFileSync(path.join(DIR, file), 'utf8').split(/\r?\n/), out = []; let sec = '', link = '', q = null, i = 0;
  const end = () => { if (!q) return; const w = `${file}:${q.line}`; if (!q.a || q.a.length !== 4) throw Error(w + ': potrzebne 4 odpowiedzi, jest ' + (q.a || []).length); q.id = q.s + '-' + hash(q.q[0] + '\n' + (q.code || '') + '\n' + q.a[0][0]); out.push(q); q = null; };
  for (; i < lines.length; i++) {
    const l = lines[i], where = `${file}:${i + 1}`, t = l.slice(1).trim();
    if (l.startsWith('= ')) { end(); sec = t; } else if (l.startsWith('@ ')) { end(); link = t; } else if (l.startsWith('# ') || !l.trim()) continue;
    else if (l.startsWith('? ')) { end(); q = { s: sec, l: link, line: i + 1, file, q: pair(t, where), a: [], w: [], checks: [] }; if (!t.includes('¦')) throw Error(where + ': brak EN'); }
    else if (l.startsWith('~') && q) { const m = l.slice(1).match(/^(\w+)(!\w*)?$/); if (!m) throw Error(where + ': zły blok'); q.lang = m[1]; if (m[2]) q.run = m[2]; const b = []; for (i++; lines[i] !== '~'; i++) { if (i >= lines.length) throw Error(where + ': niezamknięty blok'); b.push(lines[i]); } q.code = b.join('\n'); }
    else if (/^[+-] /.test(l) && q) { const [a, w] = t.split('§').map(x => x.trim()); if (l[0] === '+' ? q.a.length : !q.a.length) throw Error(where + ': najpierw jedna odpowiedź +'); if (!w || !w.includes('¦')) throw Error(where + ': brak wyjaśnienia PL ¦ EN'); q.a.push(pair(a, where)); q.w.push(pair(w, where)); }
    else if (l.startsWith('%') && q) q.checks.push(l.slice(1).trim());
    else throw Error(where + ': nie rozumiem: ' + l);
  }
  end(); return out;
}
const FILES = fs.readdirSync(DIR).filter(f => f.endsWith('.txt')).sort();
module.exports = { all: () => FILES.flatMap(parse), parse, DIR };
