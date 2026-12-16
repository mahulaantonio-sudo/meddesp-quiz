/* MedDesp Quiz — Atlas 3D do joelho (joelho direito, modelo esquemático desenhado por código com three.js).
 * Sem modelos de terceiros: as formas são simplificadas para fins didáticos (posição relativa, trajeto e inserções).
 * Eixos: y = proximal, x = medial (+) / lateral (−), z = anterior (+) / posterior (−). */
(function () {
  const CAMADAS = { ossos: 'Ossos', ligamentos: 'Ligamentos', meniscos: 'Meniscos', tendoes: 'Tendões' };
  const COR = { ossos: 0xe8dcc0, ligamentos: 0x8fb8d6, meniscos: 0xc9e4ea, tendoes: 0xe2b867 };

  /* Estruturas: kw = palavras para encontrar questões relacionadas no banco (região Joelho). */
  const E = [
    { id: 'femur', nome: 'Fémur distal (côndilos)', camada: 'ossos', kw: ['côndilo femoral', 'osteocondr', 'fémur distal'],
      desc: 'Côndilos medial e lateral articulam com o planalto tibial; a tróclea anterior recebe a rótula. A chanfradura intercondiliana aloja os ligamentos cruzados.',
      lesao: 'Contusão óssea do côndilo lateral (com o planalto posterolateral) é o padrão típico do pivot-shift na rotura aguda do LCA; osteocondrite dissecante no côndilo medial (face lateral) no adolescente.' },
    { id: 'tibia', nome: 'Tíbia proximal (planalto)', camada: 'ossos', kw: ['planalto tibial', 'Segond', 'tíbia proximal'],
      desc: 'Planalto medial côncavo e lateral convexo; as espinhas tibiais dão inserção aos cruzados e às raízes dos meniscos.',
      lesao: 'Fratura de Segond (avulsão da margem lateral do planalto): sinal radiográfico fortemente associado a rotura do LCA. Fraturas do planalto em traumatismos de alta energia.' },
    { id: 'tuberosidade', nome: 'Tuberosidade anterior da tíbia', camada: 'ossos', kw: ['Osgood', 'tuberosidade'],
      desc: 'Inserção distal do tendão rotuliano; apófise de tração até ao fecho da fise.',
      lesao: 'Osgood-Schlatter: apofisite por tração em adolescentes com saltos e sprints repetidos (dor localizada e proeminência da tuberosidade).' },
    { id: 'fibula', nome: 'Cabeça do perónio', camada: 'ossos', kw: ['cabeça do perónio', 'nervo peroneal'],
      desc: 'Inserção do LCL e do bicípite femoral; o nervo peroneal comum contorna o colo.',
      lesao: 'Avulsão da cabeça do perónio (“arcuate sign”) indica lesão do canto posterolateral; risco de neuropraxia do peroneal comum.' },
    { id: 'rotula', nome: 'Rótula', camada: 'ossos', kw: ['rótula', 'patelofemoral', 'luxação da rótula'],
      desc: 'Maior sesamoide do corpo; aumenta o braço de alavanca do quadricípite. Articula com a tróclea femoral.',
      lesao: 'Dor patelofemoral (sobrecarga), luxação lateral aguda (rotação interna do fémur sobre o pé fixo, com valgo) e fratura por impacto direto.' },
    { id: 'lca', nome: 'Ligamento cruzado anterior (LCA)', camada: 'ligamentos', tec: 'lachman', kw: ['LCA', 'cruzado anterior'],
      desc: 'Da face medial do côndilo lateral (posterior) à área intercondiliana anterior da tíbia. Trava a translação anterior e a rotação interna da tíbia.',
      lesao: 'Sem contacto: desaceleração, mudança de direção ou receção de salto com valgo dinâmico e rotação, pé fixo. Estalido, incapacidade de continuar e hemartrose em poucas horas.' },
    { id: 'lcp', nome: 'Ligamento cruzado posterior (LCP)', camada: 'ligamentos', kw: ['LCP', 'cruzado posterior'],
      desc: 'Da face lateral do côndilo medial (anterior) à face posterior da tíbia. Principal estabilizador contra a translação posterior.',
      lesao: 'Impacto na face anterior da tíbia com joelho fletido (“dashboard”) ou queda sobre o joelho fletido com o pé em flexão plantar. Gaveta posterior e sinal de Godfrey.' },
    { id: 'lcm', nome: 'Ligamento colateral medial (LCM)', camada: 'ligamentos', tec: 'valgo', kw: ['LCM', 'colateral medial'],
      desc: 'Do epicôndilo medial à tíbia, cerca de 5–7 cm abaixo da interlinha (feixe superficial). Restringe o valgo, sobretudo a 30° de flexão.',
      lesao: 'Força em valgo (golpe na face lateral do joelho). Laxidez a 30° = lesão isolada; laxidez também a 0° sugere lesão associada (cruzados/cápsula posteromedial).' },
    { id: 'lcl', nome: 'Ligamento colateral lateral (LCL)', camada: 'ligamentos', kw: ['LCL', 'colateral lateral', 'canto posterolateral'],
      desc: 'Cordão do epicôndilo lateral à cabeça do perónio, extracapsular. Restringe o varo; faz parte do canto posterolateral.',
      lesao: 'Força em varo (golpe na face medial) ou hiperextensão com varo. Lesões isoladas são raras: procurar lesão do canto posterolateral e dos cruzados.' },
    { id: 'lpfm', nome: 'Ligamento patelofemoral medial (LPFM)', camada: 'ligamentos', kw: ['LPFM', 'patelofemoral medial', 'luxação da rótula'],
      desc: 'Da região entre o tubérculo adutor e o epicôndilo medial ao bordo medial da rótula. Principal restritor passivo da translação lateral da rótula (0–30°).',
      lesao: 'Rompe-se em quase todas as luxações laterais agudas da rótula; contusões ósseas na faceta medial da rótula e no côndilo lateral.' },
    { id: 'mm', nome: 'Menisco medial', camada: 'meniscos', tec: 'mcmurray', kw: ['menisco medial'],
      desc: 'Em forma de “C”, aderente à cápsula e ao LCM — menos móvel e mais vulnerável. Distribui carga e contribui para a estabilidade anteroposterior.',
      lesao: 'Rotação com o joelho fletido em carga; roturas degenerativas no corno posterior. Na laxidez crónica do LCA aumenta o risco de rotura do menisco medial.' },
    { id: 'ml', nome: 'Menisco lateral', camada: 'meniscos', tec: 'thessaly', kw: ['menisco lateral'],
      desc: 'Quase circular (“O”) e mais móvel; separado do LCL pelo tendão do popliteu.',
      lesao: 'Associado com frequência à rotura aguda do LCA. Menisco discoide lateral em crianças (estalidos, bloqueio).' },
    { id: 'quadricipital', nome: 'Tendão quadricipital', camada: 'tendoes', kw: ['tendão quadricipital', 'quadricipital'],
      desc: 'União dos quatro ventres do quadricípite no polo superior da rótula; mecanismo extensor.',
      lesao: 'Rotura por contração excêntrica brusca (tropeço, receção) sobretudo depois dos 40 anos: gap suprapatelar e incapacidade de extensão ativa.' },
    { id: 'rotuliano', nome: 'Tendão rotuliano', camada: 'tendoes', kw: ['rotuliano', 'patelar', 'jumper'],
      desc: 'Do polo inferior da rótula à tuberosidade anterior da tíbia; transmite a força do quadricípite.',
      lesao: 'Tendinopatia (“joelho do saltador”) no polo inferior da rótula por carga repetida de salto; dor proporcional à carga (ex.: single-leg decline squat).' },
    { id: 'bit', nome: 'Banda iliotibial', camada: 'tendoes', kw: ['iliotibial', 'Noble', 'Ober'],
      desc: 'Espessamento da fáscia lata que termina no tubérculo de Gerdy (tíbia anterolateral); passa sobre o epicôndilo lateral.',
      lesao: 'Síndrome da banda iliotibial em corredores e ciclistas: dor lateral por compressão/fricção perto dos 20–30° de flexão (teste de Noble).' },
    { id: 'pata', nome: 'Pata de ganso (sartório, grácil, semitendinoso)', camada: 'tendoes', kw: ['pata de ganso', 'anserin'],
      desc: 'Inserção conjunta na face anteromedial da tíbia, abaixo da interlinha e superficial ao LCM distal. Fletores e rotadores internos.',
      lesao: 'Tendinopatia/bursite anserina: dor anteromedial cerca de 5 cm abaixo da interlinha, frequente em corredores e na gonartrose.' },
    { id: 'biceps', nome: 'Bicípite femoral (tendão)', camada: 'tendoes', kw: ['bicípite femoral', 'isquiotibiais'],
      desc: 'Insere-se na cabeça do perónio junto ao LCL; flexor do joelho e rotador externo da tíbia. Componente do canto posterolateral.',
      lesao: 'Avulsão distal com lesões do canto posterolateral; o ventre da longa porção é o local mais frequente de lesão dos isquiotibiais em sprint.' },
    { id: 'popliteu', nome: 'Tendão do popliteu', camada: 'tendoes', kw: ['popliteu', 'dial test'],
      desc: 'Do côndilo lateral (intra-articular) à face posterior da tíbia. “Destranca” o joelho (rotação interna da tíbia) no início da flexão; estabilizador posterolateral.',
      lesao: 'Lesão do canto posterolateral (hiperextensão + varo): dial test positivo a 30° (lesão isolada) e a 30° e 90° (associada ao LCP).' }
  ];

  /* Casos clínicos para o quiz de localização: o utilizador toca na estrutura. */
  const CASOS = [
    { p: 'Futebolista de 22 anos: desaceleração e mudança de direção com o pé fixo, ouviu um estalido e não conseguiu continuar. Derrame volumoso em 2 h. Toque na estrutura mais provavelmente lesada.', alvo: 'lca' },
    { p: 'Motociclista bate com a face anterior da tíbia contra o depósito com o joelho fletido. Sinal de Godfrey positivo. Toque na estrutura lesada.', alvo: 'lcp' },
    { p: 'Defesa leva uma entrada na face lateral do joelho em apoio. Dor na face medial e abertura em valgo a 30°, estável a 0°. Toque no ligamento lesado.', alvo: 'lcm' },
    { p: 'Golpe na face medial do joelho em apoio; dor lateral e abertura em varo a 30°. Toque no ligamento lesado.', alvo: 'lcl' },
    { p: 'Agachamento com rotação em carga; dor na interlinha medial e McMurray positivo com rotação externa da tíbia. Toque na estrutura lesada.', alvo: 'mm' },
    { p: 'Na rotura aguda do LCA, qual dos meniscos se lesa com mais frequência? Toque nele.', alvo: 'ml' },
    { p: 'Ginasta de 16 anos: primeira luxação lateral da rótula, que reduziu espontaneamente. Toque no principal estabilizador medial que quase sempre se rompe.', alvo: 'lpfm' },
    { p: 'Voleibolista com dor no polo inferior da rótula que agrava com saltos e com o single-leg decline squat. Toque na estrutura afetada.', alvo: 'rotuliano' },
    { p: 'Corredor de fundo com dor lateral que surge após alguns km e aumenta a descer; teste de Noble positivo. Toque na estrutura envolvida.', alvo: 'bit' },
    { p: 'Corredora de 50 anos com dor anteromedial cerca de 5 cm abaixo da interlinha, sem derrame. Toque na estrutura envolvida.', alvo: 'pata' },
    { p: 'Rapaz de 13 anos, futebolista, com dor e proeminência dolorosa abaixo da rótula, pior a correr e a ajoelhar. Toque no local da apofisite.', alvo: 'tuberosidade' },
    { p: 'Hiperextensão com varo; dial test positivo a 30° mas não a 90°. Toque no tendão do canto posterolateral que passa entre o LCL e o menisco lateral.', alvo: 'popliteu' },
    { p: 'Homem de 52 anos tropeça num degrau; gap palpável acima da rótula e incapacidade de extensão ativa. Toque na estrutura rota.', alvo: 'quadricipital' },
    { p: 'Radiografia com pequena avulsão da margem lateral do planalto tibial (fratura de Segond). Toque no osso onde se localiza.', alvo: 'tibia' },
    { p: 'Rx após traumatismo em varo mostra avulsão do local de inserção do LCL e do bicípite femoral. Toque nesse osso.', alvo: 'fibula' },
    { p: 'Contusão óssea “em beijo” após pivot-shift: planalto tibial posterolateral e… toque no outro osso envolvido.', alvo: 'femur' },
    { p: 'Que estrutura é avaliada pelo teste de Lachman? Toque nela.', alvo: 'lca' },
    { p: 'O teste de Thessaly a 20° avalia sobretudo os meniscos. Toque no menisco “em O”, mais móvel.', alvo: 'ml' }
  ];

  const VISTAS = {
    anterior: { nome: 'Anterior', th: 0, ph: 1.45, r: 13 },
    medial: { nome: 'Medial', th: Math.PI / 2, ph: 1.45, r: 13 },
    lateral: { nome: 'Lateral', th: -Math.PI / 2, ph: 1.45, r: 13 },
    posterior: { nome: 'Posterior', th: Math.PI, ph: 1.45, r: 13 },
    planalto: { nome: 'Planalto', th: 0, ph: 0.25, r: 6.5, ocultar: ['femur', 'rotula', 'quadricipital', 'lpfm', 'bit', 'pata', 'biceps'] }
  };

  /* ---------- geometria ---------- */
  function criarModelo(T) {
    const V = (x, y, z) => new T.Vector3(x, y, z);
    const partes = {}; // id -> [geometrias]
    const add = (id, g) => (partes[id] = partes[id] || []).push(g);
    const esfera = (c, s, seg = 32) => { const g = new T.SphereGeometry(1, seg, seg / 2 + 4); g.scale(s[0], s[1], s[2]); g.translate(c[0], c[1], c[2]); return g; };
    const cil = (y0, y1, r0, r1, sz = 1, x = 0, z = 0) => { const g = new T.CylinderGeometry(r1, r0, y1 - y0, 40, 1); g.scale(1, 1, sz); g.translate(x, (y0 + y1) / 2, z); return g; };
    const tubo = (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), 48, r, 10, false);
    function fita(pts, w, t) { // faixa achatada; face virada para fora do eixo do membro
      const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), n = 40, pos = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, p = c.getPointAt(u), tg = c.getTangentAt(u);
        const out = V(p.x, 0, p.z).normalize(); out.sub(tg.clone().multiplyScalar(out.dot(tg))).normalize();
        const b = new T.Vector3().crossVectors(tg, out).normalize();
        [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sb, so]) => { const q = p.clone().addScaledVector(b, sb * w / 2).addScaledVector(out, so * t / 2); pos.push(q.x, q.y, q.z); });
      }
      for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
        const a = i * 4 + k, b2 = i * 4 + (k + 1) % 4, c2 = a + 4, d = b2 + 4; idx.push(a, c2, b2, b2, c2, d);
      }
      idx.push(0, 1, 2, 0, 2, 3); const L = n * 4; idx.push(L, L + 2, L + 1, L, L + 3, L + 2);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }
    function menisco(cx, R, tubo_, arco) {
      const g = new T.TorusGeometry(R, tubo_, 14, 64, arco);
      const gap = arco + (2 * Math.PI - arco) / 2;
      g.rotateZ((cx > 0 ? Math.PI : 0) - gap); g.rotateX(-Math.PI / 2); g.scale(1, 0.55, 1.05); g.translate(cx, -0.07, -0.05); return g;
    }
    // Ossos
    add('femur', esfera([0.6, 0.6, -0.1], [0.58, 0.6, 0.85])); add('femur', esfera([-0.6, 0.6, -0.1], [0.6, 0.6, 0.88]));
    { const g = new T.CylinderGeometry(0.45, 0.45, 1.5, 32); g.rotateZ(Math.PI / 2); g.translate(0, 0.95, 0.3); add('femur', g); }
    add('femur', cil(0.75, 2.2, 1.08, 0.55, 0.9)); add('femur', cil(2.2, 3.6, 0.55, 0.5));
    add('tibia', cil(-0.5, -0.12, 1.2, 1.2, 0.85)); add('tibia', cil(-2.2, -0.5, 0.6, 1.15, 0.85)); add('tibia', cil(-3.6, -2.2, 0.48, 0.6, 0.9));
    { const g = new T.ConeGeometry(0.1, 0.22, 16); g.translate(0.12, 0, 0); add('tibia', g); const h = new T.ConeGeometry(0.1, 0.22, 16); h.translate(-0.12, 0, 0); add('tibia', h); }
    add('tuberosidade', esfera([0, -1.25, 0.82], [0.3, 0.42, 0.22]));
    add('fibula', esfera([-1.05, -0.8, -0.45], [0.26, 0.28, 0.26])); add('fibula', tubo([[-1.03, -0.9, -0.45], [-0.95, -2.2, -0.4], [-0.9, -3.6, -0.35]], 0.15));
    add('rotula', esfera([0, 1.0, 1.0], [0.5, 0.62, 0.22]));
    // Ligamentos
    add('lca', tubo([[-0.2, 0.42, -0.42], [-0.05, 0.15, -0.05], [0.08, -0.08, 0.3]], 0.085));
    add('lcp', tubo([[0.2, 0.5, 0.05], [0.08, 0.1, -0.35], [0.0, -0.35, -0.78]], 0.095));
    add('lcm', fita([[1.2, 0.75, 0.0], [1.25, 0.1, 0.05], [1.26, -0.3, 0.1], [1.06, -1.0, 0.15], [0.86, -1.6, 0.2]], 0.38, 0.05));
    add('lcl', tubo([[-1.21, 0.7, -0.1], [-1.28, 0.0, -0.25], [-1.18, -0.6, -0.42]], 0.065));
    add('lpfm', tubo([[1.12, 1.05, 0.0], [0.88, 1.1, 0.6], [0.48, 1.1, 0.95]], 0.045));
    // Meniscos
    add('mm', menisco(0.58, 0.44, 0.12, 1.5 * Math.PI)); add('ml', menisco(-0.58, 0.38, 0.12, 1.82 * Math.PI));
    // Tendões
    add('quadricipital', fita([[0, 3.4, 0.52], [0, 2.4, 0.66], [0, 1.6, 1.0]], 0.75, 0.1));
    add('rotuliano', fita([[0, 0.42, 1.08], [0, -0.25, 1.13], [0, -0.85, 1.05], [0, -1.12, 1.02]], 0.42, 0.08));
    add('bit', fita([[-0.98, 3.4, 0.0], [-1.08, 1.6, 0.05], [-1.27, 0.6, 0.15], [-1.17, -0.2, 0.45], [-0.85, -0.55, 0.78]], 0.45, 0.05));
    [0, 1, 2].forEach(k => add('pata', tubo([[0.85 + k * 0.08, 3.2, -0.75 + k * 0.12], [1.22, 0.9, -0.6 + k * 0.1], [1.28, -0.2, -0.45 + k * 0.1], [1.12, -1.0, -0.08 + k * 0.06], [0.68 - k * 0.04, -1.95 - k * 0.08, 0.45 + k * 0.05]], 0.06)));
    add('biceps', tubo([[-0.9, 3.4, -0.6], [-1.15, 1.2, -0.62], [-1.24, 0.0, -0.55], [-1.12, -0.62, -0.48]], 0.1));
    add('popliteu', tubo([[-1.16, 0.35, -0.05], [-1.02, -0.2, -0.62], [-0.5, -0.9, -1.0], [0.2, -1.5, -0.86]], 0.06));
    return partes;
  }

  /* ---------- visualizador ---------- */
  function criar(caixa, opt = {}) {
    const T = window.THREE;
    if (!T) throw new Error('three.js não carregado');
    const W = () => caixa.clientWidth || 360, H = () => caixa.clientHeight || 420;
    let renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opt.preservar }); }
    catch (e) { caixa.innerHTML = '<p class="fonte" style="padding:16px">Este dispositivo não suporta WebGL (gráficos 3D).</p>'; return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W(), H());
    caixa.append(renderer.domElement);
    const cena = new T.Scene(), cam = new T.PerspectiveCamera(38, W() / H(), 0.1, 100);
    cena.add(new T.HemisphereLight(0xffffff, 0x556677, 1.6));
    const luz = new T.DirectionalLight(0xffffff, 2.2); luz.position.set(3, 5, 8); cam.add(luz); cena.add(cam);
    const meshes = {}, todos = [];
    const partes = criarModelo(T);
    E.forEach(e => {
      const mat = new T.MeshStandardMaterial({ color: COR[e.camada], roughness: 0.62, metalness: 0.05 });
      meshes[e.id] = (partes[e.id] || []).map(g => { const m = new T.Mesh(g, mat); m.userData.id = e.id; cena.add(m); todos.push(m); return m; });
      e._mat = mat;
    });
    // ancoragem das legendas: centro da caixa envolvente
    const ancora = {};
    E.forEach(e => { const b = new T.Box3(); meshes[e.id].forEach(m => b.expandByObject(m)); ancora[e.id] = b.getCenter(new T.Vector3()); });
    ancora.femur.set(0, 1.9, 0); ancora.tibia.set(0, -2.4, 0); ancora.fibula.set(-1.05, -0.8, -0.45); ancora.pata.set(1.15, -1.05, -0.05);

    const camLegendas = document.createElement('div'); camLegendas.className = 'a3d-legendas'; caixa.append(camLegendas);
    const st = { th: 0.35, ph: 1.4, r: 13, alvoY: 0, sel: null, legendas: !!opt.legendas, marcas: {} };
    const pedir = (() => { let pend = false; return () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; desenhar(); }); }; })();
    function desenhar() {
      st.ph = Math.max(0.08, Math.min(Math.PI - 0.08, st.ph)); st.r = Math.max(4, Math.min(24, st.r));
      cam.position.set(st.r * Math.sin(st.ph) * Math.sin(st.th), st.alvoY + st.r * Math.cos(st.ph), st.r * Math.sin(st.ph) * Math.cos(st.th));
      cam.lookAt(0, st.alvoY, 0); renderer.render(cena, cam); pintarLegendas();
    }
    function pintarLegendas() {
      camLegendas.innerHTML = '';
      const ids = st.legendas ? E.filter(e => visivel(e.id)).map(e => e.id) : (st.sel && visivel(st.sel) ? [st.sel] : []);
      const pos = [];
      ids.map(id => { const p = ancora[id].clone().project(cam); return { id, p, x: (p.x + 1) / 2 * W(), y: (1 - p.y) / 2 * H() }; })
        .filter(o => o.p.z <= 1).sort((a, b) => a.y - b.y).forEach(o => {
          const txt = E.find(e => e.id === o.id).nome.replace(/ \(.*\)$/, ''), w = txt.length * 6 + 18;
          let y = o.y; // evita sobreposição: desce a legenda até ficar livre
          for (let k = 0; k < 12 && pos.some(q => Math.abs(q.x - o.x) < (q.w + w) / 2 && Math.abs(q.y - y) < 19); k++) y += 19;
          pos.push({ x: o.x, y, w });
          const d = document.createElement('span'); d.className = 'a3d-leg' + (o.id === st.sel ? ' on' : '');
          d.textContent = txt; d.style.left = o.x + 'px'; d.style.top = y + 'px'; camLegendas.append(d);
        });
    }
    const visivel = (id) => meshes[id].some(m => m.visible);
    function pintarCores() {
      E.forEach(e => {
        const m = st.marcas[e.id];
        e._mat.emissive.setHex(m === 'ok' ? 0x1f9d6b : m === 'ko' ? 0xd64545 : e.id === st.sel ? 0xe4572e : 0x000000);
        e._mat.emissiveIntensity = m || e.id === st.sel ? 0.75 : 0;
      });
      pedir();
    }
    // gestos: arrastar = rodar; dois dedos / roda = zoom; arrastar com 2 dedos na vertical também desloca
    const ptrs = new Map(); let dist0 = 0, mov = 0, ini = null;
    const cv = renderer.domElement; cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); mov = 0; ini = [e.clientX, e.clientY]; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; dist0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      const [x0, y0] = ptrs.get(e.pointerId), dx = e.clientX - x0, dy = e.clientY - y0; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      mov += Math.abs(dx) + Math.abs(dy);
      if (ptrs.size === 1) { st.th -= dx * 0.01; st.ph -= dy * 0.01; }
      else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (dist0) st.r *= dist0 / d; dist0 = d; st.alvoY = Math.max(-2.5, Math.min(2.5, st.alvoY + dy * 0.005)); }
      pedir();
    });
    const fim = e => {
      const eraUm = ptrs.size === 1; ptrs.delete(e.pointerId); if (ptrs.size < 2) dist0 = 0;
      if (eraUm && mov < 8 && ini && e.type === 'pointerup') tocar(e.clientX, e.clientY);
    };
    cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
    cv.addEventListener('wheel', e => { e.preventDefault(); st.r *= e.deltaY > 0 ? 1.1 : 0.9; pedir(); }, { passive: false });
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    function escolherEm(cx, cy) {
      const r = cv.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam); const hit = ray.intersectObjects(todos.filter(m => m.visible), false)[0];
      return hit ? hit.object.userData.id : null;
    }
    function tocar(cx, cy) { const id = escolherEm(cx, cy); if (opt.aoTocar) opt.aoTocar(id); }
    const ro = window.ResizeObserver ? new ResizeObserver(() => { renderer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); pedir(); }) : null;
    if (ro) ro.observe(caixa);
    cam.aspect = W() / H(); cam.updateProjectionMatrix(); desenhar();

    const api = {
      selecionar(id) { st.sel = id; pintarCores(); },
      marcar(id, tipo) { if (tipo) st.marcas[id] = tipo; else delete st.marcas[id]; pintarCores(); },
      limparMarcas() { st.marcas = {}; pintarCores(); },
      camada(c, on) { E.filter(e => e.camada === c).forEach(e => meshes[e.id].forEach(m => m.visible = on)); pedir(); },
      ocultar(id) { meshes[id].forEach(m => m.visible = false); if (st.sel === id) st.sel = null; pintarCores(); },
      isolar(id) { todos.forEach(m => m.visible = m.userData.id === id); pedir(); },
      mostrarTudo() { todos.forEach(m => m.visible = true); pedir(); },
      visivel, legendas(on) { st.legendas = on; pedir(); },
      vista(k) { const v = VISTAS[k]; st.th = v.th; st.ph = v.ph; st.r = v.r; st.alvoY = 0; todos.forEach(m => m.visible = !(v.ocultar || []).includes(m.userData.id)); pedir(); },
      // utilitário para testes: coordenadas de ecrã de uma estrutura visível
      pontoDe(id) { const p = ancora[id].clone().project(cam), r = cv.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; },
      escolherEm,
      destruir() { if (ro) ro.disconnect(); todos.forEach(m => m.geometry.dispose()); E.forEach(e => e._mat && e._mat.dispose()); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} }
    };
    return api;
  }

  window.ATLAS3D = { ESTRUTURAS: E, CASOS, CAMADAS, VISTAS, criar };
})();
