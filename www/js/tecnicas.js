/* Atlas de técnicas de exame objetivo — ilustrações animadas (SVG + CSS)
 * Conteúdo original, organizado segundo:
 *  - Brukner & Khan's Clinical Sports Medicine, 5.ª ed. (Vol. 1 – Lesões; Vol. 2 – Medicina do Exercício)
 *  - Magee DJ. Avaliação Musculoesquelética, 5.ª ed. (Manole)
 * Valores de sensibilidade (Sn) e especificidade (Sp) são aproximados (meta-análises citadas) e variam entre estudos.
 */
(function () {
  const C = {
    pele: '#efc39b', contorno: '#a8724d', luva: '#5b8fd6', luvaC: '#2f5f9e',
    seta: '#e4572e', destaque: '#ffc83d', mesa: '#d5dde8', osso: '#fff7e8', txt: '#22313f'
  };
  // membro = duas linhas sobrepostas (contorno + preenchimento)
  const L = (x1, y1, x2, y2, w) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.contorno}" stroke-width="${w + 3}" stroke-linecap="round"/>` +
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.pele}" stroke-width="${w}" stroke-linecap="round"/>`;
  const mao = (x, y, rx = 11, ry = 8, rot = 0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${C.luva}" stroke="${C.luvaC}" stroke-width="2" opacity=".92"/>`;
  const seta = (id, x1, y1, x2, y2, cls = 'seta') =>
    `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.seta}" stroke-width="4" stroke-linecap="round" marker-end="url(#ah-${id})"/>`;
  const mesa = (x, y, w, h = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${C.mesa}"/>`;
  const txt = (x, y, t, s = 11, a = 'start', cls = '') =>
    `<text class="${cls}" x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${C.txt}" font-weight="600">${t}</text>`;
  const brilho = (x, y, r = 7) =>
    `<circle class="pulso" cx="${x}" cy="${y}" r="${r}" fill="${C.destaque}" stroke="#e0a000" stroke-width="1.5"/>`;
  const linhaD = (x1, y1, x2, y2, w = 4, dash = '') =>
    `<line class="pulso" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.destaque}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
  const svg = (id, corpo) =>
    `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animação da técnica">` +
    `<defs><marker id="ah-${id}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C.seta}"/></marker></defs>` +
    corpo + `</svg>`;
  // grupos animados: rotação (--a) ou translação (--dx/--dy) em torno de uma origem
  const rot = (ox, oy, a, inner, cls = 'rot') =>
    `<g class="${cls}" style="transform-origin:${ox}px ${oy}px;--a:${a}deg">${inner}</g>`;
  const tr = (dx, dy, inner) => `<g class="tr" style="--dx:${dx}px;--dy:${dy}px">${inner}</g>`;
  const sq = (ox, oy, sx, sy, inner) =>
    `<g class="sq" style="transform-origin:${ox}px ${oy}px;--sx:${sx};--sy:${sy}">${inner}</g>`;

  const T = [];
  const add = (o) => T.push(o);

  /* ---------------- JOELHO ---------------- */
  add({
    id: 'lachman', nome: 'Teste de Lachman', regiao: 'Joelho', estrutura: 'Ligamento',
    alvo: 'Ligamento cruzado anterior (LCA)',
    posicao: 'Doente em decúbito dorsal, relaxado; joelho a 20–30° de flexão.',
    passos: ['Estabilizar a extremidade distal do fémur com uma mão (face lateral).',
      'Com a outra mão segurar a tíbia proximal (polegar na interlinha articular).',
      'Aplicar força de translação anterior da tíbia sobre o fémur.',
      'Comparar a amplitude e a qualidade do “end-point” com o lado contralateral.'],
    positivo: 'Translação anterior aumentada e/ou end-point mole (ausente) em comparação com o lado são.',
    precisao: 'Teste clínico mais sensível para rotura do LCA: Sn ≈ 85%, Sp ≈ 94% (Benjaminse et al., 2006).',
    dica: 'Mais fiável que a gaveta anterior na fase aguda (menos limitado por hemartrose e espasmo dos isquiotibiais).',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 35 (Acute knee injuries); Magee, Cap. 12 (Joelho)',
    svg: (id) => svg(id,
      mesa(5, 152, 310) +
      L(8, 138, 48, 138, 34) + L(48, 138, 165, 118, 30) +
      mao(148, 104, 14, 9, -10) +
      tr(0, -8, L(165, 118, 282, 142, 24) + L(282, 142, 296, 116, 13) + mao(192, 140, 13, 9, 10) +
        linhaD(160, 112, 176, 128, 5)) +
      seta(id, 200, 186, 200, 160) +
      txt(10, 20, 'Flexão 20–30°  ·  tíbia ➜ anterior') + txt(212, 182, 'tração', 10) +
      txt(118, 92, 'estabilizar fémur', 10))
  });
  add({
    id: 'gaveta-anterior-joelho', nome: 'Gaveta anterior (joelho)', regiao: 'Joelho', estrutura: 'Ligamento',
    alvo: 'LCA (e cápsula posteromedial)',
    posicao: 'Decúbito dorsal, anca a 45°, joelho a 90°, pé apoiado na marquesa (examinador senta-se sobre o pé).',
    passos: ['Confirmar primeiro que não existe “sag” posterior (evita falso positivo por lesão do LCP).',
      'Segurar a tíbia proximal com ambas as mãos, polegares na interlinha anterior.',
      'Confirmar relaxamento dos isquiotibiais.',
      'Tracionar a tíbia anteriormente; repetir em rotação interna e externa (componente rotacional).'],
    positivo: 'Translação anterior > 6 mm ou assimétrica em relação ao lado são.',
    precisao: 'Boa acurácia em lesões crónicas; sensibilidade reduzida na fase aguda (dor, hemartrose, defesa muscular).',
    dica: 'Se houver sag posterior, a tíbia “avança” até à posição neutra e simula gaveta anterior.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 35; Magee, Cap. 12',
    svg: (id) => svg(id,
      mesa(5, 168, 310) + L(8, 158, 45, 158, 34) + L(45, 158, 150, 82, 30) + L(215, 162, 252, 164, 14) +
      mao(232, 152, 14, 8) +
      tr(8, -7, L(150, 82, 215, 162, 24) + mao(160, 104, 12, 8, 50) + mao(176, 92, 12, 8, 50) + linhaD(145, 80, 158, 92, 5)) +
      seta(id, 186, 122, 206, 104) +
      txt(10, 20, 'Joelho 90° · pé fixo · tração anterior') + txt(236, 145, 'pé fixo', 10))
  });
  add({
    id: 'mcmurray', nome: 'Teste de McMurray', regiao: 'Joelho', estrutura: 'Menisco',
    alvo: 'Meniscos (corno posterior)',
    posicao: 'Decúbito dorsal; anca e joelho em flexão máxima.',
    passos: ['Uma mão palpa a interlinha articular; a outra segura o calcanhar.',
      'Menisco medial: rotação externa da tíbia + stress em valgo, estendendo lentamente o joelho.',
      'Menisco lateral: rotação interna da tíbia + stress em varo, estendendo o joelho.',
      'Procurar estalido/ressalto palpável doloroso na interlinha.'],
    positivo: 'Estalido (“click”) palpável e doloroso na interlinha articular durante a extensão.',
    precisao: 'Sn ≈ 70%, Sp ≈ 71% (Hegedus et al., 2007). Combinar com dor na interlinha e Thessaly.',
    dica: 'A dor na palpação da interlinha articular continua a ser o sinal isolado mais sensível.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 35; Magee, Cap. 12',
    svg: (id) => svg(id,
      mesa(5, 168, 310) + L(8, 158, 45, 158, 34) + L(45, 158, 140, 72, 30) +
      rot(140, 72, -110, L(140, 72, 92, 142, 24) + L(92, 142, 70, 128, 13) + mao(86, 148, 12, 9)) +
      mao(134, 60, 11, 8) + brilho(146, 78, 8) +
      txt(10, 20, 'Flexão máx. ➜ extensão + rotação') + txt(170, 60, 'RE + valgo → menisco medial', 10) +
      txt(170, 76, 'RI + varo → menisco lateral', 10))
  });
  add({
    id: 'valgo', nome: 'Stress em valgo (0° e 30°)', regiao: 'Joelho', estrutura: 'Ligamento',
    alvo: 'Ligamento colateral medial (LCM)',
    posicao: 'Decúbito dorsal; testar com o joelho a 30° de flexão e depois em extensão completa (0°).',
    passos: ['Uma mão na face lateral do joelho (fulcro).', 'A outra no tornozelo, levando a perna em abdução (valgo).',
      'Avaliar a abertura da interlinha medial e o end-point.', 'Comparar com o lado contralateral.'],
    positivo: 'Dor e/ou abertura medial aumentada. Laxidez só a 30° = lesão isolada do LCM; laxidez também a 0° = lesão associada (LCA/LCP, cápsula posteromedial).',
    precisao: 'Graduação clínica: I (sem laxidez), II (laxidez com end-point firme), III (sem end-point).',
    dica: 'A 0° a cápsula posterior e os cruzados estabilizam o joelho — abertura em extensão sugere lesão combinada.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 35; Magee, Cap. 12',
    svg: (id) => svg(id,
      L(160, 18, 160, 100, 30) + linhaD(141, 88, 141, 118, 5) +
      rot(160, 104, -9, L(160, 104, 160, 182, 24) + L(160, 182, 176, 190, 12) + mao(140, 172, 10, 12)) +
      mao(184, 100, 9, 13) + brilho(144, 104, 6) +
      seta(id, 212, 100, 192, 100) + seta(id, 112, 176, 132, 172) +
      txt(70, 30, 'Medial', 11, 'middle') + txt(250, 30, 'Lateral', 11, 'middle') + txt(10, 194, 'Testar a 30° e a 0°', 11))
  });
  add({
    id: 'thessaly', nome: 'Teste de Thessaly (20°)', regiao: 'Joelho', estrutura: 'Menisco',
    alvo: 'Meniscos',
    posicao: 'Doente em apoio unipodal, joelho a 20° de flexão; examinador segura-lhe as mãos para equilíbrio.',
    passos: ['Testar primeiro o membro são.', 'Rodar o corpo (e o joelho) interna e externamente 3 vezes.',
      'Manter a flexão de 20° durante as rotações.'],
    positivo: 'Dor na interlinha articular e/ou sensação de bloqueio/ressalto.',
    precisao: 'Estudo original: Sn/Sp ≈ 90% (Karachalios, 2005); estudos posteriores mostram valores mais modestos.',
    dica: 'Evitar se houver suspeita de instabilidade grave ou lesão aguda que impeça apoio.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 35; Magee, Cap. 12',
    svg: (id) => svg(id,
      `<circle cx="160" cy="110" r="62" fill="none" stroke="${C.mesa}" stroke-width="2" stroke-dasharray="6 6"/>` +
      `<ellipse cx="160" cy="160" rx="16" ry="30" fill="${C.pele}" stroke="${C.contorno}" stroke-width="2"/>` +
      rot(160, 100, 22, `<ellipse cx="160" cy="100" rx="62" ry="20" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` +
        `<circle cx="160" cy="100" r="17" fill="#d9a77d" stroke="${C.contorno}" stroke-width="2"/>` + mao(96, 100, 9, 9) + mao(224, 100, 9, 9), 'rotB') +
      brilho(144, 150, 5) + brilho(176, 150, 5) +
      txt(10, 20, 'Vista superior · apoio unipodal, joelho 20°') + txt(10, 194, 'Rodar o tronco ⟲ ⟳ ×3', 11))
  });

  /* ---------------- PERNA / TORNOZELO / PÉ ---------------- */
  add({
    id: 'thompson', nome: 'Teste de Thompson (Simmonds)', regiao: 'Tornozelo e Pé', estrutura: 'Tendão',
    alvo: 'Tendão de Aquiles (rotura completa)',
    posicao: 'Decúbito ventral, pés fora da marquesa (ou de joelhos numa cadeira).',
    passos: ['Comprimir o ventre muscular do tricípite sural.', 'Observar o movimento do pé.', 'Comparar com o lado são.'],
    positivo: 'Ausência de flexão plantar passiva à compressão da barriga da perna = rotura completa.',
    precisao: 'Sn ≈ 96%, Sp ≈ 93% (Maffulli, 1998). Associar ao defeito palpável e ao teste do ângulo de Matles.',
    dica: 'Flexão plantar ativa pode estar preservada (flexores longos, tibial posterior) — não excluir rotura por isso.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 40 (Pain in the Achilles region); Magee, Cap. 13',
    svg: (id) => svg(id,
      mesa(5, 122, 236) + L(12, 108, 236, 104, 26) +
      sq(150, 94, 1, 0.75, `<ellipse cx="150" cy="94" rx="42" ry="16" fill="${C.pele}" stroke="${C.contorno}" stroke-width="2"/>`) +
      mao(150, 70, 16, 8) + seta(id, 150, 44, 150, 60) +
      rot(238, 104, -32, L(238, 104, 246, 150, 15)) +
      txt(10, 20, 'Comprimir a barriga da perna') + txt(180, 176, 'Normal: flexão plantar', 10) +
      txt(180, 190, 'Rotura: pé imóvel', 10))
  });
  add({
    id: 'gaveta-tornozelo', nome: 'Gaveta anterior (tornozelo)', regiao: 'Tornozelo e Pé', estrutura: 'Ligamento',
    alvo: 'Ligamento talofibular anterior (LTFA)',
    posicao: 'Doente sentado, perna pendente; tornozelo em ~10–20° de flexão plantar.',
    passos: ['Estabilizar a tíbia distal com uma mão.', 'Com a outra segurar o calcanhar.',
      'Deslocar o calcâneo/astrágalo anteriormente sob a tíbia.', 'Comparar com o lado são; observar o “sinal da sucção” anterolateral.'],
    positivo: 'Translação anterior aumentada e/ou depressão cutânea anterolateral (sinal da sucção).',
    precisao: 'Exame diferido 4–5 dias após entorse: Sn ≈ 96%, Sp ≈ 84% para rotura ligamentar (van Dijk, 1996) quando combinado com dor à palpação e hematoma.',
    dica: 'Na fase hiperaguda a dor e o edema reduzem a acurácia — reavaliar ao 4.º–5.º dia.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 41 (Acute ankle injuries); Magee, Cap. 13',
    svg: (id) => svg(id,
      L(160, 8, 160, 128, 24) + mao(150, 104, 9, 14) +
      tr(9, 0, L(152, 140, 232, 146, 18) + `<circle cx="160" cy="138" r="14" fill="${C.pele}" stroke="${C.contorno}" stroke-width="2"/>` + mao(140, 146, 10, 13) +
        linhaD(172, 126, 184, 140, 5)) +
      seta(id, 104, 168, 136, 168) +
      txt(10, 20, 'Flexão plantar 10–20°') + txt(196, 120, 'LTFA', 11) + txt(10, 194, 'tração anterior do calcâneo', 10))
  });
  add({
    id: 'squeeze', nome: 'Squeeze test (compressão)', regiao: 'Tornozelo e Pé', estrutura: 'Ligamento',
    alvo: 'Sindesmose tibiofibular distal (entorse “alta”)',
    posicao: 'Doente sentado ou em decúbito; perna relaxada.',
    passos: ['Comprimir a tíbia contra a perónio a meio da perna.', 'Perguntar pela localização da dor.',
      'Complementar com teste de rotação externa (Kleiger).'],
    positivo: 'Dor referida à região da sindesmose distal (acima da interlinha do tornozelo).',
    precisao: 'Especificidade elevada, sensibilidade baixa — um teste negativo não exclui lesão.',
    dica: 'Lesões da sindesmose têm recuperação mais longa e podem necessitar de fixação se instáveis.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 41; Magee, Cap. 13',
    svg: (id) => svg(id,
      `<rect x="118" y="14" width="84" height="172" rx="34" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` +
      `<line x1="146" y1="24" x2="146" y2="178" stroke="${C.osso}" stroke-width="12" stroke-linecap="round"/>` +
      `<line x1="182" y1="30" x2="182" y2="180" stroke="${C.osso}" stroke-width="7" stroke-linecap="round"/>` +
      sq(160, 80, 0.9, 1, mao(108, 80, 9, 16) + mao(212, 80, 9, 16)) +
      seta(id, 76, 80, 96, 80) + seta(id, 244, 80, 224, 80) + brilho(164, 166, 8) +
      txt(10, 20, 'Compressão a meio da perna') + txt(210, 178, 'dor distal', 11))
  });
  add({
    id: 'ottawa', nome: 'Regras de Ottawa (tornozelo/pé)', regiao: 'Tornozelo e Pé', estrutura: 'Osso',
    alvo: 'Indicação para radiografia após traumatismo do tornozelo/médio-pé',
    posicao: 'Palpação sistemática + avaliação da capacidade de carga.',
    passos: ['A — Bordo posterior / ponta do maléolo lateral (6 cm distais).', 'B — Bordo posterior / ponta do maléolo medial (6 cm distais).',
      'C — Base do 5.º metatársico.', 'D — Escafoide (navicular).', 'Incapacidade de dar 4 passos (imediatamente e no serviço).'],
    positivo: 'Rx do tornozelo se dor na zona maleolar + (A ou B ou incapacidade de carga). Rx do pé se dor no médio-pé + (C ou D ou incapacidade de carga).',
    precisao: 'Sn ≈ 98–100% para fratura significativa; Sp baixa (~30–40%) (Bachmann et al., 2003).',
    dica: 'Regra de exclusão: quando negativa, dispensa Rx com segurança na maioria dos adultos.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 41; Magee, Cap. 13',
    svg: (id) => svg(id,
      `<path d="M120 20 L150 20 L156 120 Q170 140 210 146 L280 150 Q298 154 296 168 L290 176 L110 176 Q96 170 100 150 L110 124 Z" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` +
      brilho(150, 112, 8) + brilho(120, 112, 8) + brilho(232, 168, 8) + brilho(196, 140, 8) +
      txt(160, 104, 'A', 13) + txt(98, 104, 'B', 13) + txt(232, 194, 'C', 13, 'middle') + txt(196, 128, 'D', 13, 'middle') +
      txt(10, 20, 'Pontos de palpação') + txt(200, 40, 'A maléolo lat.', 10) + txt(200, 54, 'B maléolo med.', 10) +
      txt(200, 68, 'C base 5.º MT', 10) + txt(200, 82, 'D navicular', 10))
  });

  /* ---------------- OMBRO ---------------- */
  add({
    id: 'neer', nome: 'Sinal de Neer', regiao: 'Ombro', estrutura: 'Tendão',
    alvo: 'Dor subacromial / tendinopatia da coifa dos rotadores',
    posicao: 'Doente sentado ou de pé; examinador atrás/lateral.',
    passos: ['Estabilizar a escápula (impedir a rotação/elevação).', 'Rodar internamente o membro superior.',
      'Elevar passivamente o braço em flexão anterior até ao máximo.'],
    positivo: 'Dor na região anterolateral do ombro no final da elevação.',
    precisao: 'Sn ≈ 72%, Sp ≈ 60% (Hegedus et al., 2008) — melhor para excluir do que confirmar.',
    dica: 'O termo “conflito” está em desuso — prefere-se “dor do ombro relacionada com a coifa dos rotadores”.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 24 (Shoulder pain); Magee, Cap. 5',
    svg: (id) => svg(id,
      `<circle cx="160" cy="58" r="18" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` + L(160, 86, 160, 176, 40) +
      rot(160, 94, -160, L(160, 94, 160, 166, 16) + mao(160, 164, 9, 9)) + mao(136, 102, 9, 13) + brilho(170, 88, 7) +
      txt(10, 20, 'Escápula estabilizada') + txt(10, 194, 'Rotação interna + elevação passiva máxima', 11))
  });
  add({
    id: 'hawkins', nome: 'Teste de Hawkins-Kennedy', regiao: 'Ombro', estrutura: 'Tendão',
    alvo: 'Dor subacromial / coifa dos rotadores',
    posicao: 'Ombro a 90° de flexão anterior, cotovelo a 90°.',
    passos: ['Suportar o cotovelo do doente.', 'Rodar internamente o ombro de forma passiva e rápida (antebraço desce).'],
    positivo: 'Dor subacromial na rotação interna forçada.',
    precisao: 'Sn ≈ 79%, Sp ≈ 59% (Hegedus et al., 2008).',
    dica: 'Combinar Hawkins + arco doloroso + teste de força em RE aumenta a probabilidade pós-teste (cluster de Park).',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 24; Magee, Cap. 5',
    svg: (id) => svg(id,
      `<circle cx="120" cy="40" r="18" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` + L(120, 66, 120, 176, 40) +
      L(124, 72, 214, 72, 16) + mao(214, 86, 11, 8) +
      rot(214, 72, 80, L(214, 72, 214, 14, 14) + mao(214, 18, 9, 9)) + brilho(132, 66, 7) +
      seta(id, 244, 24, 254, 54) +
      txt(10, 194, 'Flexão 90° · cotovelo 90° · rotação interna forçada', 11))
  });
  add({
    id: 'jobe', nome: 'Teste de Jobe (“empty can”)', regiao: 'Ombro', estrutura: 'Tendão',
    alvo: 'Supraespinhoso',
    posicao: 'Braço a 90° de abdução no plano da omoplata (30° anterior ao plano frontal), rotação interna (polegar para baixo).',
    passos: ['O doente mantém a posição.', 'O examinador aplica força para baixo no antebraço distal.', 'Comparar força e dor bilateralmente.'],
    positivo: 'Fraqueza (sugere rotura) e/ou dor (sugere tendinopatia).',
    precisao: 'Fraqueza tem melhor valor que dor; variante “full can” (polegar para cima) provoca menos dor com acurácia semelhante.',
    dica: 'Avaliar também infraespinhoso (RE resistida, “lag sign”) e subescapular (belly-press, lift-off).',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 24; Magee, Cap. 5',
    svg: (id) => svg(id,
      `<circle cx="110" cy="34" r="18" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` + L(110, 64, 110, 176, 46) +
      rot(130, 72, 7, L(130, 72, 262, 72, 16) + mao(240, 60, 11, 7) + `<circle cx="268" cy="80" r="5" fill="${C.pele}" stroke="${C.contorno}" stroke-width="2"/>`) +
      seta(id, 240, 20, 240, 50) + linhaD(104, 58, 140, 64, 5) +
      txt(10, 194, '90° plano da omoplata · polegar para baixo · resistir', 11))
  });
  add({
    id: 'apreensao', nome: 'Apreensão e recolocação (Jobe)', regiao: 'Ombro', estrutura: 'Labrum/Cápsula',
    alvo: 'Instabilidade glenoumeral anterior',
    posicao: 'Decúbito dorsal, ombro a 90° de abdução, cotovelo a 90°.',
    passos: ['Rodar externamente o ombro de forma progressiva.', 'Observar apreensão (medo de luxação), não apenas dor.',
      'Recolocação: força posterior na cabeça umeral — a apreensão desaparece.'],
    positivo: 'Apreensão em RE que alivia com a recolocação.',
    precisao: 'Usando apreensão (e não dor) como critério: Sp > 90% (Farber et al., 2006).',
    dica: 'Primeira luxação em jovem atleta de contacto → risco elevado de recidiva; discutir estabilização.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 24; Magee, Cap. 5',
    svg: (id) => svg(id,
      mesa(5, 170, 310) + L(40, 150, 130, 150, 50) + `<circle cx="22" cy="150" r="18" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` +
      L(130, 140, 220, 140, 16) +
      rot(220, 140, 38, L(220, 140, 220, 72, 14) + mao(220, 76, 9, 9)) + mao(132, 124, 12, 8) + brilho(138, 136, 7) +
      seta(id, 250, 74, 262, 104) +
      txt(10, 20, 'Abdução 90° · rotação externa progressiva') + txt(140, 112, 'recolocação ↓', 10))
  });

  /* ---------------- COLUNA ---------------- */
  add({
    id: 'spurling', nome: 'Teste de Spurling', regiao: 'Coluna Cervical', estrutura: 'Nervo',
    alvo: 'Radiculopatia cervical (compressão foraminal)',
    posicao: 'Doente sentado.',
    passos: ['Extensão e inclinação lateral da cabeça para o lado sintomático (± rotação).', 'Aplicar compressão axial suave.',
      'Não realizar se suspeita de instabilidade ou fratura.'],
    positivo: 'Reprodução da dor/parestesias radiculares no membro superior (não apenas dor cervical local).',
    precisao: 'Sn baixa a moderada, Sp elevada (≈ 90%) — útil para confirmar.',
    dica: 'Cluster de Wainner: Spurling +, distração +, ULTT A +, rotação cervical < 60° → probabilidade elevada de radiculopatia.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 23 (Neck pain); Magee, Cap. 3',
    svg: (id) => svg(id,
      L(96, 124, 224, 124, 30) + L(160, 124, 160, 196, 64) + L(224, 124, 252, 194, 16) + L(96, 124, 70, 194, 16) +
      L(160, 92, 160, 116, 18) +
      rot(160, 108, 18, `<circle cx="160" cy="64" r="28" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` + mao(160, 34, 16, 7)) +
      seta(id, 174, 0, 172, 22) + linhaD(214, 126, 250, 190, 4, '6 5') +
      txt(10, 194, 'Extensão + inclinação + compressão', 11) + txt(232, 150, 'dor radicular', 10))
  });
  add({
    id: 'slr', nome: 'Elevação do membro inferior em extensão (Lasègue)', regiao: 'Coluna Lombar', estrutura: 'Nervo',
    alvo: 'Radiculopatia lombossagrada (L5/S1) – tensão neural',
    posicao: 'Decúbito dorsal, cabeça neutra.',
    passos: ['Elevar passivamente o membro com joelho em extensão.', 'Registar o ângulo de aparecimento dos sintomas.',
      'Diferenciação estrutural: baixar ligeiramente e fazer dorsiflexão (Bragard) ou flexão cervical.'],
    positivo: 'Reprodução de dor radicular abaixo do joelho entre ~30° e 70° de elevação.',
    precisao: 'Sn ≈ 91%, Sp ≈ 26% (Devillé, 2000). O SLR cruzado é muito mais específico (Sp ≈ 88%).',
    dica: 'Dor apenas posterior na coxa = tensão dos isquiotibiais, não é positivo.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 29 (Low back pain); Magee, Cap. 9',
    svg: (id) => svg(id,
      mesa(5, 168, 310) + `<circle cx="24" cy="150" r="16" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` + L(42, 152, 120, 152, 36) +
      L(120, 160, 280, 160, 22) +
      rot(120, 150, -55, L(120, 150, 284, 150, 24) + L(284, 150, 290, 126, 12) + mao(268, 160, 11, 8) +
        linhaD(132, 162, 262, 162, 4, '7 5')) +
      txt(10, 20, 'Elevação passiva com joelho estendido') + txt(170, 194, 'Positivo: 30–70°', 11))
  });

  /* ---------------- ANCA ---------------- */
  add({
    id: 'faber', nome: 'FABER (Patrick)', regiao: 'Anca e Virilha', estrutura: 'Articulação',
    alvo: 'Anca (intra-articular), articulação sacroilíaca, iliopsoas',
    posicao: 'Decúbito dorsal; perna em “4” (flexão, abdução, rotação externa), maléolo sobre o joelho oposto.',
    passos: ['Estabilizar a EIAS contralateral.', 'Pressionar suavemente o joelho em direção à marquesa.',
      'Medir a distância joelho–marquesa e comparar.'],
    positivo: 'Dor inguinal (anca) ou dor posterior na sacroilíaca; limitação assimétrica.',
    precisao: 'Sensível mas pouco específico; interpretar pela localização da dor.',
    dica: 'Dor na virilha sugere patologia intra-articular; dor na nádega/SI sugere sacroilíaca.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 31 (Hip pain); Magee, Cap. 11',
    svg: (id) => svg(id,
      `<rect x="120" y="22" width="90" height="40" rx="14" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` +
      L(140, 60, 140, 192, 24) +
      rot(190, 58, 14, L(190, 58, 262, 128, 26) + L(262, 128, 150, 126, 20) + mao(262, 118, 12, 9)) +
      mao(128, 38, 10, 8) + brilho(184, 66, 7) + seta(id, 282, 92, 278, 118) +
      txt(10, 20, 'Figura de “4”') + txt(10, 194, 'pressão no joelho', 10) + txt(212, 30, 'estabilizar EIAS opost.', 10))
  });
  add({
    id: 'fadir', nome: 'FADIR (teste de conflito anterior)', regiao: 'Anca e Virilha', estrutura: 'Labrum/Cartilagem',
    alvo: 'Síndrome de conflito femoroacetabular / lesão do labrum',
    posicao: 'Decúbito dorsal; anca e joelho a 90°.',
    passos: ['Aduzir a anca.', 'Rodar internamente (pé desloca-se lateralmente).', 'Perguntar se reproduz a dor habitual.'],
    positivo: 'Reprodução da dor inguinal habitual.',
    precisao: 'Sn muito elevada (≈ 94–99%), Sp baixa — bom para excluir (Reiman et al., 2015).',
    dica: 'Diagnóstico de FAI exige tríade: sintomas + sinais clínicos + imagem (Acordo de Warwick, 2016).',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 31; Magee, Cap. 11',
    svg: (id) => svg(id,
      mesa(5, 168, 310) + `<circle cx="24" cy="150" r="16" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` + L(42, 152, 92, 152, 36) +
      L(92, 152, 92, 60, 28) +
      sq(92, 60, 0.6, 1, L(92, 60, 196, 60, 22) + L(196, 60, 204, 36, 12)) + mao(96, 48, 12, 8) +
      seta(id, 132, 30, 108, 36) + brilho(100, 146, 8) +
      txt(140, 20, 'Flexão 90° + adução + RI') + txt(120, 146, 'dor inguinal', 10))
  });

  /* ---------------- PUNHO / MÃO ---------------- */
  add({
    id: 'phalen', nome: 'Teste de Phalen', regiao: 'Punho e Mão', estrutura: 'Nervo',
    alvo: 'Nervo mediano no túnel cárpico',
    posicao: 'Doente sentado.',
    passos: ['Flexão máxima dos dois punhos, dorsos das mãos encostados.', 'Manter 60 segundos.'],
    positivo: 'Parestesias no território do mediano (polegar, indicador, médio, metade radial do anelar).',
    precisao: 'Sn ≈ 68%, Sp ≈ 73% (valores variáveis). Confirmar com estudo de condução nervosa se dúvida.',
    dica: 'Combinar com Tinel no punho, teste de compressão de Durkan e diagrama de Katz.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 26 (Wrist pain); Magee, Cap. 7',
    svg: (id) => svg(id,
      L(118, 196, 150, 118, 20) + L(202, 196, 170, 118, 20) +
      rot(150, 118, 172, L(150, 118, 146, 72, 17)) + rot(170, 118, -172, L(170, 118, 174, 72, 17)) +
      brilho(150, 150, 5) + brilho(170, 150, 5) + brilho(160, 160, 5) +
      txt(10, 20, 'Flexão máxima dos punhos · 60 s') + txt(206, 150, 'parestesias', 10))
  });
  add({
    id: 'finkelstein', nome: 'Teste de Finkelstein / Eichhoff', regiao: 'Punho e Mão', estrutura: 'Tendão',
    alvo: '1.º compartimento extensor (abdutor longo e curto extensor do polegar) – De Quervain',
    posicao: 'Antebraço neutro; polegar fletido na palma, dedos fechados sobre ele (Eichhoff).',
    passos: ['Desvio cubital passivo do punho.', 'Na técnica original de Finkelstein o examinador traciona o polegar em desvio cubital.'],
    positivo: 'Dor aguda sobre a apófise estiloide radial.',
    precisao: 'Eichhoff tem mais falsos positivos; a técnica de Finkelstein / WHAT test é mais específica.',
    dica: 'Comum em pós-parto e em desportos de raquete/remo.',
    fonte: 'Brukner & Khan, Vol. 1, Cap. 26; Magee, Cap. 7',
    svg: (id) => svg(id,
      L(30, 100, 172, 100, 28) +
      rot(172, 100, 28, `<circle cx="198" cy="100" r="24" fill="${C.pele}" stroke="${C.contorno}" stroke-width="3"/>` +
        `<path d="M186 92 Q200 86 210 96" stroke="${C.contorno}" stroke-width="3" fill="none"/>` + mao(220, 96, 9, 12)) +
      brilho(170, 84, 7) + seta(id, 240, 120, 236, 150) +
      txt(10, 20, 'Polegar na palma + desvio cubital') + txt(120, 74, 'estiloide radial', 10) + txt(10, 194, 'Lado radial em cima', 10))
  });

  window.TECNICAS = T;
})();
