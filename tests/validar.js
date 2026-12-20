// Validação do banco de questões (corre em Node, sem browser): node tests/validar.js
global.window = {}; global.document = {};
const path = require('path'), d = (f) => path.join(__dirname, '..', 'www', 'js', f);
['icones','tecnicas','questoes','mecanismos','eco','suporte','base1','base2','base3','gerador','taller','dermatomos','atlas3d'].forEach(f => require(d(f + '.js')));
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
const A3 = window.ATLAS3D; let a3n = 0, a3c = 0;
for (const [rk, R] of Object.entries(A3.REGIOES)) {
  const ids = new Set(R.E.map(e => e.id)); a3n += R.E.length; a3c += R.CASOS.length;
  if (ids.size !== R.E.length) falha(`atlas 3D ${rk}: id de estrutura duplicado`);
  for (const e of R.E) { if (!R.camadas[e.camada]) falha(`atlas 3D ${rk}: camada inválida ${e.id}`); if (e.tec && !window.TECNICAS.some(t => t.id === e.tec)) falha(`atlas 3D ${rk}: técnica inexistente ${e.id}`); if (!e.desc || !e.lesao || !e.kw) falha(`atlas 3D ${rk}: texto em falta ${e.id}`); }
  for (const c of R.CASOS) if (!ids.has(c.alvo)) falha(`atlas 3D ${rk}: alvo inexistente ${c.alvo}`);
  // cada estrutura tem geometria: real (modelo) ou esquemática
  global.window.A3D_DADOS = {}; require(d('modelos/' + R.modelo + '.js'));
  const reais = new Set(Object.keys(window.A3D_DADOS[R.modelo].partes)), esq = new Set();
  R.esquema({ tubo: id => esq.add(id), fita: id => esq.add(id), menisco: id => esq.add(id), anel: id => esq.add(id) });
  for (const e of R.E) if (!reais.has(e.id) && !esq.has(e.id)) falha(`atlas 3D ${rk}: sem geometria ${e.id}`);
  for (const id of [...reais, ...esq]) if (!ids.has(id)) falha(`atlas 3D ${rk}: geometria sem estrutura ${id}`);
}
for (const id of Object.keys(window.DERMATOMOS.DERM)) if (!Object.values(A3.REGIOES).some(R => R.E.some(e => e.id === id))) falha(`dermátomo sem estrutura 3D ${id}`);
console.log(`${Q.length} questões · ${window.BASE.length} lesões · ${window.TECNICAS.length} técnicas · ${Object.keys(window.ECO.IMG).length} imagens · ${window.TALLERES.length} talleres · atlas 3D: ${Object.keys(A3.REGIOES).length} regiões, ${a3n} estruturas, ${a3c} casos`);
if (erros) { console.error(`${erros} erro(s)`); process.exit(1); } else console.log('✔ banco de questões válido');
