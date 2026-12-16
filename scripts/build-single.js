// Gera dist/meddesp-quiz.html (um só ficheiro, útil para testar no browser ou partilhar)
const fs = require('fs'), path = require('path');
const w = (p) => fs.readFileSync(path.join(__dirname, '..', 'www', p), 'utf8');
let html = w('index.html')
  .replace('<script src="js/atlas3d.js"></script>', () => fs.readdirSync(path.join(__dirname, '..', 'www', 'js', 'modelos')).map(f => `<script src="js/modelos/${f}"></script>`).join('\n') + '\n<script src="js/atlas3d.js"></script>')
  .replace('<link rel="stylesheet" href="css/app.css">', () => `<style>${w('css/app.css')}</style>`)
  .replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => `<script>${w(f)}</script>`)
  .split('img/icon.svg').join('data:image/svg+xml;base64,' + Buffer.from(w('img/icon.svg')).toString('base64'));
fs.mkdirSync(path.join(__dirname, '..', 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'dist', 'meddesp-quiz.html'), html);
console.log('dist/meddesp-quiz.html criado');
