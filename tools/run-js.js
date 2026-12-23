/* Wykonuje fragment JS w osobnym kontekście; wynik to tekst z console.log albo wartość wyrażenia. */
const vm = require('vm');
module.exports = (code, expr) => { const out = [], fmt = v => typeof v === 'string' ? v : Array.isArray(v) || (v && typeof v === 'object') ? JSON.stringify(v) : String(v); try { const v = vm.runInNewContext(code, { console: { log: (...a) => out.push(a.map(fmt).join(' ')) }, URL }, { timeout: 2000 }); return { out: expr ? fmt(v) : out.join('\n'), err: false }; } catch (e) { return { out: out.join('\n'), err: true, msg: String(e) }; } };
