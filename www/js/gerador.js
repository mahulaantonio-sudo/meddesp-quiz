/* Gerador de questões a partir da base de conhecimento (BASE), das técnicas (TECNICAS) e das imagens ecográficas (ECO).
 * Determinístico (semente por questão): os mesmos ids geram sempre a mesma questão, o que permite guardar o progresso.
 */
(function () {
  const B = window.BASE, T = window.TECNICAS, IMG = (window.ECO && window.ECO.IMG) || {};
  const out = [];
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // escolhe 3 distratores: mesma região → mesma estrutura → qualquer
  function distratores(i, campo, r, n = 3, excluirRegiao = false) {
    const alvo = B[i], vistos = new Set([alvo[campo]]), res = [];
    const pools = excluirRegiao
      ? [B.filter((x, j) => j !== i && x.r !== alvo.r && x.s !== alvo.s)]
      : [B.filter((x, j) => j !== i && x.r === alvo.r), B.filter((x, j) => j !== i && x.s === alvo.s), B.filter((x, j) => j !== i)];
    for (const p of pools) for (const x of shuffle(p, r)) { if (res.length >= n) break; if (!vistos.has(x[campo])) { vistos.add(x[campo]); res.push(x[campo]); } }
    return res;
  }
  function add(id, base, tipo, p, certa, erradas, extra = {}) {
    const r = rng(hash(id) + 11);
    const o = shuffle([certa, ...erradas], r);
    out.push(Object.assign({ id, regiao: base.r, estrutura: base.s, tipo, p, o, c: o.indexOf(certa), gerada: 1 }, extra));
  }
  const expl = (b) => `${b.n}. Mecanismo: ${b.mec}. Clínica: ${b.cli}. Exame objetivo: ${b.ex}. Imagem: ${b.img}. Tratamento: ${b.tx}. Pérola: ${b.p}.`;
  const ESTR = { 'Osso': 'Osso', 'Ligamento': 'Ligamento', 'Tendão': 'Tendão', 'Músculo': 'Músculo', 'Nervo': 'Nervo periférico/raiz', 'Articulação': 'Articulação/bursa/sinovial', 'Labrum/Cartilagem': 'Cartilagem/labrum (osteocondral)', 'Labrum/Cápsula': 'Labrum/cápsula articular', 'Menisco': 'Menisco' };
  const SEXO = (idade, r) => idade < 18 ? (r() < 0.5 ? 'Rapaz' : 'Rapariga') : (r() < 0.5 ? 'Homem' : 'Mulher');

  B.forEach((b, i) => {
    const k = 'g' + i + '_';
    const ex = { e: expl(b), m: b.mec, d: b.img, f: b.f };
    // 1) Casos clínicos — 6 combinações diferentes de pistas
    const combos = [['cli', 'ex'], ['mec', 'cli'], ['mec', 'ex'], ['cli', 'img'], ['mec', 'cli', 'ex'], ['ex', 'img']];
    combos.forEach((cb, v) => {
      const r = rng(hash(k + 'v' + v));
      const idade = Math.round(b.id[0] + r() * (b.id[1] - b.id[0]));
      const dp = b.dp[Math.floor(r() * b.dp.length)];
      const partes = cb.map(c => c === 'cli' ? `Refere ${b.cli}.` : c === 'mec' ? `Mecanismo provável: ${b.mec}.` : c === 'ex' ? `Ao exame objetivo: ${b.ex}.` : `Exame complementar: ${b.img}.`);
      add(k + 'v' + v, b, 'caso', 'Qual o diagnóstico mais provável?', b.n, distratores(i, 'n', r),
        Object.assign({ caso: `${SEXO(idade, r)} de ${idade} anos, pratica ${dp}. ${partes.join(' ')}` }, ex));
    });
    let r = rng(hash(k + 'x'));
    add(k + 'm1', b, 'mecanismo', `Que lesão resulta tipicamente deste mecanismo: ${b.mec}?`, b.n, distratores(i, 'n', r), ex);
    add(k + 'm2', b, 'mecanismo', `Qual o mecanismo de lesão típico de: ${b.n}?`, cap(b.mec), distratores(i, 'mec', r).map(cap), ex);
    add(k + 'm3', b, 'mecanismo', `${b.n} é, tipicamente, uma lesão:`, b.k === 'aguda' ? 'Aguda (evento traumático identificável)' : 'De sobrecarga (microtrauma repetido)',
      [b.k === 'aguda' ? 'De sobrecarga (microtrauma repetido)' : 'Aguda (evento traumático identificável)'], ex);
    add(k + 'x1', b, 'exame', `Que achado do exame objetivo é mais característico de: ${b.n}?`, cap(b.ex), distratores(i, 'ex', r).map(cap), ex);
    add(k + 'x2', b, 'exame', `Ao exame objetivo encontra: ${b.ex}. Qual o diagnóstico mais provável?`, b.n, distratores(i, 'n', r), ex);
    add(k + 'd1', b, 'diagnostico', `Que exame complementar / achado suporta o diagnóstico de: ${b.n}?`, cap(b.img), distratores(i, 'img', r).map(cap), ex);
    add(k + 'd2', b, 'diagnostico', `Exame complementar: ${b.img}. Que diagnóstico é sugerido?`, b.n, distratores(i, 'n', r), ex);
    add(k + 'd3', b, 'diagnostico', `Um atleta refere ${b.cli}. Qual a hipótese principal?`, b.n, distratores(i, 'n', r), ex);
    if (ESTR[b.s]) {
      const outras = Object.values(ESTR).filter(v => v !== ESTR[b.s]);
      add(k + 'd4', b, 'diagnostico', `Qual a estrutura principalmente afetada em: ${b.n}?`, ESTR[b.s], shuffle(outras, r).slice(0, 3), ex);
    }
    add(k + 't1', b, 'tratamento', `Qual a abordagem de primeira linha em: ${b.n}?`, cap(b.tx), distratores(i, 'tx', r).map(cap), ex);
    add(k + 't2', b, 'tratamento', `Em que situação clínica a abordagem indicada é: ${b.tx}?`, b.n, distratores(i, 'n', r), ex);
    add(k + 'p1', b, 'atualizacao', `Qual destas pérolas clínicas se aplica a: ${b.n}?`, cap(b.p), distratores(i, 'p', r).map(cap), ex);
    // negativas: o intruso vem de outra região e estrutura
    const intrusoEx = distratores(i, 'ex', r, 1, true)[0], intrusoMec = distratores(i, 'mec', r, 1, true)[0];
    if (intrusoEx) add(k + 'n1', b, 'exame', `Qual destes NÃO é característico de: ${b.n}?`, cap(intrusoEx), [cap(b.ex), cap(b.cli), cap(b.mec)], ex);
    if (intrusoMec) add(k + 'n2', b, 'mecanismo', `Qual destes NÃO se relaciona com: ${b.n}?`, cap(intrusoMec), [cap(b.img), cap(b.tx), cap(b.cli)], ex);
  });

  // 2) Técnicas de exame objetivo
  T.forEach((t, i) => {
    const r = rng(hash('tec' + i));
    const outras = (campo) => [...new Set(shuffle(T.filter((x, j) => j !== i && x[campo] !== t[campo]), r).map(x => x[campo]))].slice(0, 3);
    const base = { r: t.regiao, s: t.estrutura };
    const ex = { e: `${t.nome}: ${t.posicao} ${t.passos.join(' ')} Positivo: ${t.positivo} ${t.precisao}`, t: t.id, f: t.fonte };
    add('tc' + i + 'a', base, 'exame', `O que avalia o ${t.nome}?`, t.alvo, outras('alvo'), ex);
    add('tc' + i + 'b', base, 'exame', `Que teste se usa para avaliar: ${t.alvo}?`, t.nome, outras('nome'), ex);
    add('tc' + i + 'c', base, 'exame', `Qual o critério de positividade do ${t.nome}?`, t.positivo, outras('positivo'), ex);
    add('tc' + i + 'd', base, 'exame', `Posição correta para o ${t.nome}:`, t.posicao, outras('posicao'), ex);
    add('tc' + i + 'e', base, 'exame', `A que teste corresponde este resultado positivo: ${t.positivo}`, t.nome, outras('nome'), ex);
    add('tc' + i + 'f', base, 'atualizacao', `O que se sabe sobre a acurácia / interpretação do ${t.nome}?`, t.precisao, outras('precisao'), ex);
    add('tc' + i + 'g', base, 'exame', `Qual destas pérolas se aplica ao ${t.nome}?`, t.dica, outras('dica'), ex);
  });

  // 3) Imagens ecográficas
  const ims = Object.values(IMG);
  ims.forEach((im, i) => {
    const r = rng(hash('img' + i));
    const base = { r: 'Ecografia', s: im.estrutura };
    const outras = shuffle(ims.filter(x => x.id !== im.id), r).slice(0, 3).map(x => x.desc);
    add('im' + i + 'a', base, 'imagem', 'Esta imagem ecográfica é normal ou patológica?', im.pat ? 'Patológica' : 'Normal', [im.pat ? 'Normal' : 'Patológica'],
      { img: im.id, e: `${im.titulo}. ${im.desc}`, f: 'Iriarte & Pedret, Ecografía Musculoesquelética' });
    add('im' + i + 'b', base, 'imagem', 'Qual a descrição correta desta imagem ecográfica?', im.desc, outras,
      { img: im.id, e: `${im.titulo}. ${im.desc}`, f: 'Iriarte & Pedret, Ecografía Musculoesquelética' });
    add('im' + i + 'c', base, 'imagem', 'O que mostra esta imagem?', im.titulo, shuffle(ims.filter(x => x.id !== im.id && x.titulo !== im.titulo), r).slice(0, 3).map(x => x.titulo),
      { img: im.id, e: `${im.titulo}. ${im.desc}`, f: 'Iriarte & Pedret, Ecografía Musculoesquelética' });
  });

  window.QUESTOES_GERADAS = out;
  window.QUESTOES.push(...out);
})();
