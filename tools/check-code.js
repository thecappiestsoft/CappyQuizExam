#!/usr/bin/env node
/* Uruchamia kod z pytań i porównuje wynik z poprawną odpowiedzią. Potrzebne programy (te, których brak, są pomijane z komunikatem):
   Node, PHP, Python, .NET SDK, MariaDB, Edge lub Chrome, javac, MSVC (Windows). Ścieżki można podać w zmiennych KQ_PHP, KQ_MARIADB (folder bin) itd.
   Użycie: node tools/check-code.js [js php py sql dom cs cpp java] [--only fragment treści] */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), { all, DIR } = require('./parse.js');
const args = process.argv.slice(2), oi = args.indexOf('--only'), only = oi >= 0 ? args.splice(oi, 2)[1] : '', want = new Set(args);
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'kq-')), E = process.env, first = l => l.find(p => p && fs.existsSync(p));
const P = {
  php: E.KQ_PHP || first(['C:/xampp/php/php.exe', '/usr/bin/php']), py: E.KQ_PYTHON || 'python', maria: E.KQ_MARIADB || first(['C:/xampp/mysql/bin']),
  edge: E.KQ_BROWSER || first(['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome']),
  javac: E.KQ_JAVAC || first(['C:/Program Files/JetBrains/WebStorm 2026.1.4/jbr/bin/javac.exe', 'C:/Program Files/JetBrains/IntelliJ IDEA 2025.1.3/jbr/bin/javac.exe']),
  vcvars: E.KQ_VCVARS || first(['C:/Program Files/Microsoft Visual Studio/2022/Community/VC/Auxiliary/Build/vcvars64.bat', 'C:/Program Files/Microsoft Visual Studio/18/Community/VC/Auxiliary/Build/vcvars64.bat']),
};
const run = (cmd, a, o = {}) => new Promise(r => { const c = cp.execFile(cmd, a, { timeout: 60000, maxBuffer: 1 << 24, windowsHide: true, cwd: T, ...o }, (e, so, se) => r({ code: e ? e.code || 1 : 0, out: String(so), err: String(se) })); if (o.input != null) c.stdin.end(o.input); });
const norm = s => String(s).replace(/\s+/g, ' ').trim();
const plain = s => { const m = s.match(/^`([^`]*)`$/); return (m ? m[1] : s.replace(/`/g, '')).trim(); };
/* zadania do wykonania: {q, lang, code, ok(out)→bool, name} */
const jobs = [], AN = { js: 1, php: 1, py: 1, sql: 1, dom: 1, cs: 1, cpp: 1, java: 1 };
if (!only) { for (const f of ['bank', 'gen', 'sections', 'core']) require('../js/' + f + '.js'); for (const g of KQ.GEN) for (let i = 1; i < 7; i++) { const x = KQ.get('g:' + g.id + ':' + i); if (['js', 'php', 'py', 'cs'].includes(x.g)) jobs.push({ q: { file: 'gen.js ' + g.id, line: i }, lang: x.g, code: x.c, name: 'szablon', ok: r => !r.err && norm(r.out) === norm(x.a[0]), show: x.a[0] }); } }
for (const q of all()) {
  if (only && !q.q[0].includes(only)) continue;
  const A = q.a.map(a => plain(a[0]));
  if (q.run) {
    const lang = q.lang, bad = q.run === '!err';
    jobs.push({ q, lang, code: q.code, name: 'wynik', err: bad, ok: r => bad ? r.err : !r.err && norm(r.out) === norm(A[0]), show: A[0] });
    if (!bad) A.slice(1).forEach(w => { if (norm(w) === norm(A[0])) jobs.push({ q, lang: 'js', code: '', name: 'pułapka równa odpowiedzi', ok: () => false }); });
  }
  for (const c of q.checks) {
    const m = c.replace(/^(\w+?)0 /, "$1 ").match(/^(\w+) ([^]*) => ([^]*)$/); if (!m || !AN[m[1]]) { console.log(`BŁĄD ${q.file}:${q.line} zły % ${c}`); process.exitCode = 1; continue; }
    const [, lang, tpl, exp] = m, ph = tpl.includes('@@') ? /@@/g : /\$\{([^}\w'"(]+)\}|\$(?=[^\w{]|$)|\$\$/g;
    const used = tpl.includes('@@') || (lang !== 'php' && ph.test(tpl)); ph.lastIndex = 0;
    const pre = q.lang === lang && !q.run && !/^\w+0 /.test(c) ? q.code + '\n' : '', html = lang === 'dom' ? q.code || '' : '';
    const go = (a, good, i) => jobs.push({ q, lang, html, code: (lang === 'dom' ? '' : pre) + tpl.replace(ph, (x, strip) => { let v = a; if (strip && typeof strip === 'string') { while (strip.includes(v[0])) v = v.slice(1); while (strip.includes(v[v.length - 1])) v = v.slice(0, -1); } return v; }), name: good ? 'dobra' : 'pułapka ' + i, expr: true, ok: r => (norm(r.out) === norm(exp) && !r.err) === good, show: (good ? '' : 'inny niż ') + exp });
    if (!used) go('', true, 0); else A.forEach((a, i) => go(a, i === 0, i));
  }
}
const pool = async (list, n, f) => { const L = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (L.length) { const j = L.shift(); j.r = await f(j); } })); };
const R = {
  async js(J) { const f = path.join(__dirname, 'run-js.js'); for (const j of J) j.r = require(f)(j.code, j.expr); },
  async php(J) { if (!P.php) return 'brak PHP'; await pool(J, 6, j => run(P.php, ['-d', 'display_errors=1', '-d', 'error_reporting=22527', '-r', j.code]).then(r => ({ out: r.out, err: r.code !== 0 || /(Fatal|Parse) error/.test(r.out) }))); },
  async py(J) { await pool(J, 6, j => run(P.py, ['-I', '-X', 'utf8', '-c', j.code]).then(r => ({ out: r.out, err: r.code !== 0 }))); },
  async dom(J) {
    if (!P.edge) return 'brak przeglądarki'; const f = path.join(T, 'dom.html'), b = s => JSON.stringify(s).replace(/</g, '\\u003c');
    fs.writeFileSync(f, `<!DOCTYPE html><meta charset="utf-8"><body><pre id="o"></pre><script>const J=${b(J.map(j => [j.html, j.code]))},O=[];(async()=>{for(const [h,c] of J){const f=document.createElement('iframe');f.width=1000;f.height=600;document.body.append(f);const d=f.contentDocument;d.open();d.write('<!DOCTYPE html><body>'+h.replace(/<\\/?body>/g,''));d.close();try{O.push([String(await f.contentWindow.eval(c)),0])}catch(e){O.push([String(e),1])}f.remove()}document.getElementById('o').textContent='@@'+encodeURIComponent(JSON.stringify(O))+'@@';})()</script>`);
    const r = await run(P.edge, ['--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + path.join(T, 'prof'), '--virtual-time-budget=15000', '--dump-dom', 'file:///' + f.replace(/\\/g, '/')]), m = r.out.match(/<pre id="o">@@([^@]*)@@/); if (!m) return 'przeglądarka nie zwróciła wyniku ' + r.err.slice(0, 200);
    JSON.parse(decodeURIComponent(m[1])).forEach(([out, e], i) => J[i].r = { out, err: !!e });
  },
  async sql(J) {
    if (!P.maria) return 'brak MariaDB'; const ex = n => { const p = path.join(P.maria, n); return fs.existsSync(p + '.exe') ? p + '.exe' : p; }, data = path.join(T, 'data'), port = 3399, inst = ex('mysql_install_db');
    const i = await run(inst, ['--datadir=' + data]); if (!fs.existsSync(path.join(data, 'mysql'))) return 'nie udało się utworzyć katalogu danych: ' + i.err + i.out;
    const srv = cp.spawn(ex('mysqld'), ['--no-defaults', '--datadir=' + data, '--port=' + port, '--bind-address=127.0.0.1', '--console'], { stdio: 'ignore', windowsHide: true }), cl = ['--no-defaults', '-h127.0.0.1', '-P' + port, '-uroot', '--default-character-set=utf8mb4', '-N', '-B'];
    for (let k = 0; k < 60; k++) { if (!(await run(ex('mysql'), [...cl, '-e', 'SELECT 1'])).code) break; await new Promise(r => setTimeout(r, 250)); }
    const fix = fs.readFileSync(path.join(DIR, 'fixture.sql'), 'utf8'); let n = 0;
    await pool(J, 6, async j => { const db = j.name === 'dobra' && /\bsklep\b/.test(j.code) ? 'sklep' : 'kq' + n++; const c = j.code.split(';').map(s => s.trim()).filter(Boolean).join(';\n') + ';'; const r = await run(ex('mysql'), cl, { input: `DROP DATABASE IF EXISTS ${db}; CREATE DATABASE ${db} CHARACTER SET utf8mb4; USE ${db};\n${fix}\n${c}\n` }); return { out: r.out.trim().split(/\r?\n/).map(l => l.split('\t').join(', ')).join('; '), err: r.code !== 0, msg: r.err }; });
    await run(ex('mysqladmin'), ['--no-defaults', '-h127.0.0.1', '-P' + port, '-uroot', 'shutdown']); await new Promise(r => { srv.on('exit', r); setTimeout(r, 8000); });
  },
  async cs(J) {
    const v = await run('dotnet', ['--list-sdks']); if (v.code) return 'brak .NET SDK'; const l = v.out.trim().split(/\r?\n/).pop().match(/^(\S+) \[(.*)\]/), csc = path.join(l[2], l[1], 'Roslyn', 'bincore', 'csc.dll'), sh = path.join(l[2], '..', 'shared', 'Microsoft.NETCore.App'), rt = fs.readdirSync(sh).filter(x => x.split('.')[0] === l[1].split('.')[0]).pop(), refs = fs.readdirSync(path.join(sh, rt)).filter(f => /^(System|Microsoft|mscorlib|netstandard).*\.dll$/.test(f) && !/Native/.test(f)).map(f => '-r:"' + path.join(sh, rt, f) + '"');
    const rsp = path.join(T, 'refs.rsp'); fs.writeFileSync(rsp, refs.join('\n')); const cfg = JSON.stringify({ runtimeOptions: { framework: { name: 'Microsoft.NETCore.App', version: rt } } });
    let n = 0; await pool(J, 5, async j => { const b = path.join(T, 'cs' + n++); fs.writeFileSync(b + '.cs', 'global using System; global using System.Collections.Generic; global using System.Linq; global using System.IO;\n' + j.code); fs.writeFileSync(b + '.runtimeconfig.json', cfg); const c = await run('dotnet', [csc, '-nologo', '-nowarn:CS8321', '-langversion:latest', '@' + rsp, '-out:' + b + '.dll', b + '.cs']); if (c.code) return { out: '', err: true, msg: c.out }; const r = await run('dotnet', [b + '.dll'], { env: { ...E, DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1' } }); return { out: r.out, err: r.code !== 0, msg: r.err }; });
  },
  async java(J) {
    if (!P.javac) return 'brak javac'; let n = 0; await pool(J, 4, async j => { const d = path.join(T, 'java' + n++); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'Main.java'), 'import java.util.*;\n' + (/class Main\b/.test(j.code) ? j.code : split(j.code, 'class Main { public static void main(String[] args_) {', '} }'))); const c = await run(P.javac, ['-encoding', 'UTF-8', 'Main.java'], { cwd: d }); if (c.code) return { out: '', err: true, msg: c.err }; const r = await run(P.javac.replace(/javac(\.exe)?$/, 'java$1'), ['-cp', d, 'Main']); return { out: r.out, err: r.code !== 0, msg: r.err }; });
  },
  async cpp(J) {
    if (!P.vcvars) return 'brak MSVC'; const d = path.join(T, 'cpp'); fs.mkdirSync(d); J.forEach((j, i) => fs.writeFileSync(path.join(d, `q${i}.cpp`), '#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <algorithm>\n#include <stdexcept>\nusing namespace std;\n' + (/int main\(/.test(j.code) ? j.code : split(j.code, 'int main() {', '}'))));
    fs.writeFileSync(path.join(d, 'b.bat'), `@call "${P.vcvars.replace(/\//g, '\\')}" >nul\r\n@cd /d "${d}"\r\n` + J.map((_, i) => `@cl /nologo /EHsc /std:c++17 /utf-8 q${i}.cpp >q${i}.log 2>&1\r\n`).join('')); await run('cmd', ['/c', path.join(d, 'b.bat')], { timeout: 170000 });
    await pool(J.map((j, i) => (j.i = i, j)), 5, async j => { const e = path.join(d, `q${j.i}.exe`); if (!fs.existsSync(e)) return { out: '', err: true, msg: fs.readFileSync(path.join(d, `q${j.i}.log`), 'utf8') }; const r = await run(e, []); return { out: r.out, err: r.code !== 0 }; });
  },
};
/* definicje klas i funkcji (od kolumny 0 do zamykającej klamry) zostają na zewnątrz, reszta trafia do main */
function split(code, open, close) { const out = [], body = []; let inn = false; for (const l of code.split('\n')) { let first = false; if (!inn && /^(template|(abstract |final |static )?(class|struct|enum|interface|record)\b|(int|void|double|bool|string|long|auto) \w+\(.*\{)/.test(l)) inn = first = true; (inn ? out : body).push(l); if (inn && (/^\}/.test(l) || first && /\}\s*;?\s*$/.test(l) && (l.match(/\{/g) || []).length === (l.match(/\}/g) || []).length)) inn = false; } return out.join('\n') + '\n' + open + '\n' + body.join('\n') + '\n' + close; }
(async () => {
  const by = {}; jobs.forEach(j => (by[j.lang] = by[j.lang] || []).push(j)); let bad = 0; const qs = new Set();
  await Promise.all(Object.keys(by).filter(l => !want.size || want.has(l)).map(async l => {
    const t = Date.now(), skip = await R[l](by[l]); if (skip) { console.log(`POMINIĘTO ${l}: ${skip}`); process.exitCode = 1; return; }
    let b = 0; for (const j of by[l]) { qs.add(j.q); if (!j.ok(j.r)) { b++; console.log(`BŁĄD ${j.q.file}:${j.q.line} [${l}, ${j.name}] oczekiwano: ${j.show}; jest: ${norm(j.r.out).slice(0, 200)}${j.r.err ? ' (błąd) ' + norm(j.r.msg || '').slice(0, 300) : ''}`); } }
    bad += b; console.log(`${l}: ${by[l].length} uruchomień, błędów ${b}, ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }));
  console.log(`Sprawdzono ${qs.size} pytań uruchomieniem, błędów: ${bad}`); if (bad) process.exitCode = 1;
  if (!process.env.KQ_KEEP) try { fs.rmSync(T, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { }
})();
