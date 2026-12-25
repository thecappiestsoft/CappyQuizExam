#!/usr/bin/env node
/* Wersje jednoplikowe: dist/CappyQuizExam.html (cała aplikacja, działa z dysku) i dist/klasa.html (telefon w klasie, bez bazy pytań). Użycie: node tools/bundle.js */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), D = path.join(ROOT, 'dist'); fs.mkdirSync(D, { recursive: true });
for (const [src, out] of [['index.html', 'CappyQuizExam.html'], ['klasa/index.html', 'klasa.html']]) {
  const read = f => fs.readFileSync(path.join(ROOT, path.dirname(src), f), 'utf8'); let html = fs.readFileSync(path.join(ROOT, src), 'utf8').replace('data-klasa="klasa/index.html"', 'data-klasa="klasa.html"');
  html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => '<style>\n' + read(f) + '\n</style>').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => '<script>\n' + read(f).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--') + '\n</script>').replace(/href="(\.\.\/)?icon\.svg"/, () => 'href="data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'icon.svg')).toString('base64') + '"');
  fs.writeFileSync(path.join(D, out), html); console.log('dist/' + out, Math.round(Buffer.byteLength(html) / 1024) + ' KB');
}
