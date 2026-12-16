// Validação do banco de questões (corre em Node, sem browser): node tests/validar.js
global.window = {}; global.document = {};
const path = require('path'), d = (f) => path.join(__dirname, '..', 'www', 'js', f);
['icones','tecnicas','questoes','mecanismos','eco','suporte','base1','base2','base3','gerador','taller','atlas3d'].forEach(f => require(d(f + '.js')));
const Q = window.QUESTOES, ids = new Set(); let erros = 0;
const falha = (m) => { erros++; if (erros < 30) console.error('✘', m); };
for (const q of Q) {
  if (ids.has(q.id)) falha('id duplicado ' + q.id); ids.add(q.id);
  if (!q.p || !Array.isArray(q.o) || q.o.length < 2) falha('questão incompleta ' + q.id);
  if (!(q.c >= 0 && q.c < q.o.length)) falha('índice de resposta inválido ' + q.id);
  if (new Set(q.o).size !== q.o.length) falha('opções repetidas ' + q.id);
  if (q.oi && q.oi.some(i => !window.ECO.IMG[i])) falha('imagem inexistente ' + q.id);
  if (q.img && !window.ECO.IMG[q.img]) falha('imagem inexistente ' + q.id);
  if (q.t && !window.TECNICAS.some(t => t.id === q.t)) falha('técnica inexistente ' + q.id);
}
for (const t of window.TALLERES) for (const tk of t.tarefas) {
  let ok = ids.has(tk);
  if (tk.startsWith('g:')) { const [, n, s] = tk.split(':'); const i = window.BASE.findIndex(b => b.n === n); ok = i >= 0 && ids.has('g' + i + '_' + s); }
  if (!ok) falha(`tarefa inexistente ${tk} em ${t.id}`);
}
const A3 = window.ATLAS3D, a3ids = new Set(A3.ESTRUTURAS.map(e => e.id));
if (a3ids.size !== A3.ESTRUTURAS.length) falha('atlas 3D: id de estrutura duplicado');
for (const e of A3.ESTRUTURAS) { if (!A3.CAMADAS[e.camada]) falha('atlas 3D: camada inválida ' + e.id); if (e.tec && !window.TECNICAS.some(t => t.id === e.tec)) falha('atlas 3D: técnica inexistente ' + e.id); if (!e.desc || !e.lesao) falha('atlas 3D: texto em falta ' + e.id); }
for (const c of A3.CASOS) if (!a3ids.has(c.alvo)) falha('atlas 3D: alvo inexistente ' + c.alvo);
console.log(`${Q.length} questões · ${window.BASE.length} lesões · ${window.TECNICAS.length} técnicas · ${Object.keys(window.ECO.IMG).length} imagens · ${window.TALLERES.length} talleres · atlas 3D: ${A3.ESTRUTURAS.length} estruturas, ${A3.CASOS.length} casos`);
if (erros) { console.error(`${erros} erro(s)`); process.exit(1); } else console.log('✔ banco de questões válido');
