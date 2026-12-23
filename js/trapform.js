/* Formularz pułapki: wspólny dla aplikacji i telefonu w klasie. */
(() => {
  const KQ = globalThis.KQ, U = KQ.ui, { L, h, btn } = U;
  /* d: szkic {s, q, c, a[4], w[4]}; onChange po każdej zmianie; onDone(trap) po udanej kontroli */
  KQ.trapForm = (d, { onChange = () => { }, onDone, label, qual }) => {
    d.a = d.a || ['', '', '', '']; d.w = d.w || ['', '', '', '']; const out = h('ul', { class: 'check', 'aria-live': 'polite' });
    const see = () => { const t = KQ.cleanTrap(d), c = KQ.checkTrap(t); if (!d.s) c.unshift({ lvl: 'err', m: 'Wybierz dział.|Choose a section.' }); U.fill(out, c.length ? c.map(x => h('li', { class: x.lvl }, x.lvl === 'err' ? L('Do poprawy: |To fix: ') : L('Sprawdź: |Check: '), L(x.m))) : h('li', { class: 'good' }, L('✓ Pytanie wygląda dobrze.|✓ The question looks good.'))); go.disabled = c.some(x => x.lvl === 'err'); return t; };
    const f = (o, k, lab, max, rows, ph) => h('label', { class: 'wide' }, L(lab), h(rows ? 'textarea' : 'input', { value: o[k] || '', maxlength: max, rows: rows || null, placeholder: ph ? L(ph) : null, autocomplete: 'off', oninput: e => { o[k] = e.target.value; onChange(); see(); } }));
    const go = btn(label || 'Dodaj pytanie|Add the question', () => onDone(see()), { class: 'go lg' }), ids = Object.keys(KQ.SECTIONS).filter(s => !qual || KQ.QUALS[qual].mix[s]); if (!ids.includes(d.s)) d.s = '';
    const box = h('div', { class: 'tform' }, h('label', { class: 'wide' }, L('Dział|Section'), h('select', { onchange: e => { d.s = e.target.value; onChange(); see(); } }, h('option', { value: '', disabled: true, selected: !d.s }, L('Wybierz dział|Choose a section')), ids.map(s => h('option', { value: s, selected: s === d.s }, L(KQ.SECTIONS[s]))))),
      f(d, 'q', 'Pytanie|Question', KQ.LIM.q, 2, 'Krótko i konkretnie. `kod` w odwróconych apostrofach.|Short and specific. Put `code` in backticks.'), h('details', { open: !!d.c }, h('summary', {}, L('Dodaj fragment kodu|Add a code snippet')), f(d, 'c', 'Kod|Code', KQ.LIM.c, 5)),
      h('fieldset', { class: 'fgood' }, h('legend', {}, L('Poprawna odpowiedź|Correct answer')), f(d.a, 0, 'Odpowiedź|Answer', KQ.LIM.a), f(d.w, 0, 'Dlaczego jest poprawna?|Why is it right?', KQ.LIM.w, 2)),
      [1, 2, 3].map(i => h('fieldset', {}, h('legend', {}, L(`Pułapka ${i}|Trap ${i}`)), f(d.a, i, 'Odpowiedź|Answer', KQ.LIM.a), f(d.w, i, 'Dlaczego kusi i co jest nie tak?|Why is it tempting, and what is wrong?', KQ.LIM.w, 2))), out, go);
    see(); return box;
  };
})();
