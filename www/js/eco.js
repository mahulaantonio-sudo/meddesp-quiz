/* Imagens ecográficas ESQUEMÁTICAS (modo B) geradas por código — normal vs patológico.
 * Desenhos originais didáticos (não são cópias de figuras de livros), inspirados na semiologia descrita em:
 * Iriarte Posse Í, Pedret Carballido C. Ecografía Musculoesquelética. Exploración Anatómica y Patológica.
 * Cada imagem é desenhada num canvas, recebe ruído "speckle" e é guardada em cache como JPEG.
 */
(function () {
  const W = 320, H = 220, S = 2;
  const g = (v) => `rgb(${v},${v},${v})`;
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));

  /* ---------- primitivas ---------- */
  function poly(c, pts, fill) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); }
  function suave(c, pts, fill) { // polígono com cantos arredondados (curvas pelos pontos médios)
    const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    c.beginPath(); let p0 = m(pts[n - 1], pts[0]); c.moveTo(p0[0], p0[1]);
    for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function banda(c, top, bot, x0, x1, fill) { const p = []; for (let x = x0; x <= x1; x += 2) p.push([x, top(x)]); for (let x = x1; x >= x0; x -= 2) p.push([x, bot(x)]); poly(c, p, fill); }
  function linha(c, f, x0, x1, cor, w = 1.2) { c.beginPath(); for (let x = x0; x <= x1; x += 2) x === x0 ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); }
  // padrão fibrilar: linhas paralelas hiperecogénicas entre top e bot
  function fibras(c, r, top, bot, x0, x1, n, v, o = {}) {
    for (let i = 1; i < n; i++) {
      const t = i / n; let x = x0;
      while (x < x1) {
        const len = 8 + r() * (o.curto ? 8 : 26), gap = r() < (o.quebra || 0.05) ? 4 + r() * 10 : 1 + r() * 2;
        const xe = Math.min(x1, x + len), vv = v - r() * (o.dim || 30);
        c.beginPath();
        for (let xx = x; xx <= xe; xx += 2) { const y = top(xx) + t * (bot(xx) - top(xx)) + (o.ond ? Math.sin(xx / 6 + i) * o.ond : 0); xx === x ? c.moveTo(xx, y) : c.lineTo(xx, y); }
        c.strokeStyle = g(Math.max(20, (vv * 0.85) | 0)); c.lineWidth = 0.6 + r() * 0.6; c.stroke();
        x = xe + gap;
      }
    }
  }
  function subcut(c, r, y0, y1, v = 85) {
    c.fillStyle = g(v); c.fillRect(0, y0, W, y1 - y0);
    for (let i = 0; i < 7; i++) { const yb = y0 + r() * (y1 - y0), a = r() * 6; linha(c, (x) => yb + Math.sin(x / 25 + a) * 3, 0, W, g(150 + r() * 60 | 0), 1); }
  }
  function osso(c, f, x0, x1, sombraAte = H) { // cortical hiperecogénica + sombra acústica
    banda(c, (x) => f(x) + 1, () => sombraAte, x0, x1, g(6));
    linha(c, f, x0, x1, g(250), 3.2);
  }
  function musculo(c, r, y0, y1, v = 48, o = {}) {
    c.fillStyle = g(v); c.fillRect(0, y0, W, y1 - y0);
    const ap = o.aponevrose || ((x) => (y0 + y1) / 2);
    linha(c, ap, 0, W, g(225), 2.2);
    for (let x = -80; x < W + 40; x += 20 + r() * 14) { // septos fibroadiposos (padrão peniforme)
      for (const s of [-1, 1]) {
        const ya = ap(Math.max(0, Math.min(W, x))), ye = s < 0 ? y0 : y1, k = 1.6 + r() * 0.5;
        let t = 0;
        while (t < 1) {
          const t2 = Math.min(1, t + 0.15 + r() * 0.35);
          if (r() > 0.25) {
            c.beginPath();
            c.moveTo(x + (ye - ya) * k * s * t * 0.55, ya + (ye - ya) * t);
            c.lineTo(x + (ye - ya) * k * s * t2 * 0.55 + r() * 2, ya + (ye - ya) * t2);
            c.strokeStyle = g(110 + r() * 70 | 0); c.lineWidth = 0.8 + r() * 0.8; c.stroke();
          }
          t = t2 + 0.05;
        }
      }
    }
  }
  function liquido(c, pts, reforco = true) {
    if (reforco) {
      const ys = pts.map(p => p[1]), xs = pts.map(p => p[0]), yb = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs);
      const gr = c.createLinearGradient(0, yb - 4, 0, yb + 45); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gr; suave(c, [[x0 + 6, yb - 6], [x1 - 6, yb - 6], [x1 - 10, yb + 45], [x0 + 10, yb + 45]], gr);
    }
    suave(c, pts, g(5));
  }
  const elipse = (cx, cy, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(2 * Math.PI * i / n), cy + ry * Math.sin(2 * Math.PI * i / n)]);
  function doppler(c, r, x0, x1, y0, y1, n) {
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = 3 + r() * 7;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r() * 4, y + l / 2, x + r() * 3 - 1, y + l);
      c.strokeStyle = r() < 0.7 ? '#e8361f' : '#ffb020'; c.lineWidth = 2.2; c.stroke();
    }
  }

  /* ---------- speckle + desfocagem ---------- */
  function speckle(cv0, seed) {
    const cv = document.createElement('canvas'); cv.width = cv0.width; cv.height = cv0.height;
    const c = cv.getContext('2d'); c.filter = 'blur(1.6px)'; c.drawImage(cv0, 0, 0); c.filter = 'none';
    const w = cv.width, h = cv.height, d = c.getImageData(0, 0, w, h), p = d.data, r = rng(seed);
    const row = new Float32Array(w), prev = new Float32Array(w), raw = new Float32Array(w);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) raw[x] = Math.sqrt(-2 * Math.log(1 - r() * 0.999)); // amplitude de Rayleigh
      for (let x = 0; x < w; x++) { const a = raw[Math.max(0, x - 2)], b = raw[Math.max(0, x - 1)], m = raw[x], e = raw[Math.min(w - 1, x + 1)], f = raw[Math.min(w - 1, x + 2)]; row[x] = 0.55 * ((a + b + m + e + f) / 5) + 0.45 * prev[x]; }
      prev.set(row);
      const tgc = 1 - 0.3 * (y / h);
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, n = Math.pow(row[x] / 1.25, 1.8) * 1.05;
        if (p[i] !== p[i + 1] || p[i] !== p[i + 2]) continue; // não mexer no Doppler (cor)
        const v = Math.min(255, p[i] * n * tgc + r() * 6);
        p[i] = p[i + 1] = p[i + 2] = v;
      }
    }
    c.putImageData(d, 0, 0);
    const out = document.createElement('canvas'); out.width = w; out.height = h;
    const o = out.getContext('2d'); o.filter = 'blur(0.5px)'; o.drawImage(cv, 0, 0); o.filter = 'none';
    return out;
  }
  function moldura(o, im, legendas, anot) {
    const c = o.getContext('2d'); c.save(); c.scale(S, S);
    // escala de profundidade + orientação
    c.fillStyle = '#9fd'; c.font = '600 8px system-ui'; c.fillText(im.corte, 6, H - 6);
    for (let y = 10; y < H; y += 31) { c.fillStyle = '#ddd'; c.fillRect(W - 6, y, 4, 1.2); }
    c.fillStyle = '#4af'; c.beginPath(); c.arc(8, 8, 2.6, 0, 7); c.fill();
    if (anot) {
      c.font = '700 9px system-ui'; c.lineWidth = 1;
      legendas.forEach(([tx, x, y, lx, ly, pat]) => {
        const cor = pat ? '#ff6b6b' : '#ffd84a';
        c.strokeStyle = cor; c.beginPath(); c.moveTo(x, y); c.lineTo(lx, ly); c.stroke();
        c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fillStyle = cor; c.fill();
        const tw = c.measureText(tx).width + 6; const bx = Math.min(W - tw - 8, Math.max(2, lx - (lx > W / 2 ? tw : 0)));
        c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(bx, ly - 9, tw, 12); c.fillStyle = cor; c.fillText(tx, bx + 3, ly);
      });
    }
    c.restore();
  }

  /* ---------- catálogo de imagens ---------- */
  const IMG = {};
  const def = (id, o) => { IMG[id] = Object.assign({ id }, o); };

  // TENDÃO DE AQUILES (corte longitudinal)
  const aquiles = (estado) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 8, 34, 80);
    const tb = estado === 'tendinopatia' ? (x) => 72 + 30 * gauss(x, 150, 55) : estado === 'rotura' ? (x) => 72 + 8 * gauss(x, 125, 20) + 8 * gauss(x, 205, 20) : () => 70;
    const tt = estado === 'tendinopatia' ? (x) => 36 - 5 * gauss(x, 150, 55) : () => 36;
    // gordura de Kager
    c.fillStyle = g(95); c.fillRect(0, 72, W, 90);
    for (let i = 0; i < 10; i++) { const yb = 85 + r() * 70; linha(c, (x) => yb + Math.sin(x / 18 + i) * 4, 0, 240, g(170 + r() * 50 | 0), 1); }
    musculo(c, r, 160, H, 45, { aponevrose: () => 190 }); // flexor longo do hálux
    banda(c, tt, tb, 0, W, g(estado === 'normal' ? 70 : 62));
    fibras(c, r, tt, tb, 0, W, estado === 'tendinopatia' ? 9 : 14, estado === 'normal' ? 245 : 215,
      estado === 'tendinopatia' ? { quebra: 0.35, dim: 120, curto: 1 } : { quebra: 0.04, dim: 12 });
    linha(c, tt, 0, W, g(235), 1.6); linha(c, tb, 0, estado === 'rotura' ? 145 : W, g(235), 1.6);
    if (estado === 'tendinopatia') { poly(c, elipse(155, 62, 48, 14), g(38)); poly(c, elipse(120, 75, 22, 7), g(30)); }
    if (estado === 'rotura') {
      liquido(c, [[148, 34], [182, 32], [190, 50], [184, 88], [150, 92], [142, 60]]);
      for (let i = 0; i < 14; i++) { c.fillStyle = g(120 + r() * 80 | 0); c.fillRect(150 + r() * 32, 45 + r() * 40, 2, 1.5); }
    }
    osso(c, (x) => 205 - Math.sqrt(Math.max(0, 9000 - (x - 330) ** 2)) * 1.25, 236, W); // calcâneo
    if (estado === 'tendinopatia') doppler(c, r, 105, 195, 70, 100, 16);
  };
  const lgAq = [['Tendão de Aquiles', 60, 54, 40, 26], ['Gordura de Kager', 80, 120, 70, 112], ['Calcâneo', 290, 92, 250, 150], ['Flexor longo do hálux', 60, 185, 40, 178]];
  def('aquiles-normal', { titulo: 'Aquiles normal', estrutura: 'Tendão', corte: 'LONG · tendão de Aquiles', pat: false, desenho: aquiles('normal'), leg: lgAq,
    desc: 'Banda hiperecogénica de espessura uniforme (~5–6 mm) com padrão fibrilar paralelo contínuo; bordos bem definidos; gordura de Kager por baixo.' });
  def('aquiles-tendinopatia', { titulo: 'Tendinopatia do Aquiles (porção média)', estrutura: 'Tendão', corte: 'LONG · tendão de Aquiles', pat: true, desenho: aquiles('tendinopatia'),
    leg: [['Espessamento fusiforme', 150, 92, 200, 26, 1], ['Áreas hipoecogénicas', 155, 62, 230, 52, 1], ['Neovasos (Doppler)', 140, 96, 60, 140, 1], ['Calcâneo', 290, 92, 260, 150]],
    desc: 'Espessamento fusiforme da porção média (2–6 cm da inserção), perda do padrão fibrilar, áreas hipoecogénicas e neovascularização no Doppler (sobretudo na face profunda).' });
  def('aquiles-rotura', { titulo: 'Rotura completa do Aquiles', estrutura: 'Tendão', corte: 'LONG · tendão de Aquiles', pat: true, desenho: aquiles('rotura'),
    leg: [['Gap anecoico (hematoma)', 166, 60, 200, 22, 1], ['Topo proximal', 125, 70, 60, 120, 1], ['Topo distal retraído', 205, 70, 240, 120, 1]],
    desc: 'Descontinuidade completa das fibras com gap anecoico/heterogéneo (hematoma), topos espessados e retraídos; a manobra dinâmica (flexão plantar) mostra se os topos se aproximam.' });

  // SUPRAESPINHOSO (longitudinal)
  const cabeca = (x) => 255 - Math.sqrt(Math.max(0, 150 ** 2 - (x - 160) ** 2));
  const supra = (rot) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 6, 22, 85);
    musculo(c, r, 22, 190, 50, { aponevrose: () => 46 });
    const th = (x) => x < 225 ? 34 : Math.max(0, 34 * (1 - (x - 225) / 55));
    const bot = (x) => cabeca(x) - 6, top = (x) => bot(x) - th(x);
    banda(c, (x) => top(x) - 2, top, 20, 290, g(230)); // bursa SASD (linha hiperecogénica)
    banda(c, top, bot, 20, 290, g(72));
    fibras(c, r, top, bot, 20, 285, 12, 230, { quebra: 0.08, curto: 1 });
    banda(c, bot, (x) => cabeca(x), 20, 290, g(8)); // cartilagem hialina anecoica
    if (rot) {
      const def = [[188, top(188) - 4], [236, top(236) - 4], [232, bot(232)], [194, bot(194)]];
      liquido(c, def, false);
      banda(c, (x) => top(x) - 4 + 10 * gauss(x, 212, 14), (x) => top(x) + 6 * gauss(x, 212, 14), 180, 245, g(48)); // deltoide afunda: perda da convexidade
      linha(c, (x) => bot(x) + 1, 192, 234, g(255), 2.4); // sinal da interface cartilagínea
    }
    osso(c, cabeca, 10, 300);
  };
  def('supra-normal', { titulo: 'Supraespinhoso normal', estrutura: 'Tendão', corte: 'LONG · supraespinhoso', pat: false, desenho: supra(false),
    leg: [['Deltoide', 60, 40, 40, 32], ['Bursa SASD', 120, 78, 90, 60], ['Supraespinhoso', 150, 94, 175, 76], ['Cartilagem (anecoica)', 110, 116, 60, 150], ['Cabeça umeral', 200, 112, 225, 160], ['Tuberosidade maior', 270, 160, 240, 200]],
    desc: 'Tendão em “bico de pássaro”: superfície bursal convexa, ecogenicidade homogénea e fibrilar, inserção na tuberosidade maior; cartilagem anecoica regular sobre a cabeça umeral.' });
  def('supra-rotura', { titulo: 'Rotura transfixiva do supraespinhoso', estrutura: 'Tendão', corte: 'LONG · supraespinhoso', pat: true, desenho: supra(true),
    leg: [['Defeito anecoico transfixivo', 212, 115, 230, 40, 1], ['Perda da convexidade', 212, 96, 120, 60, 1], ['Sinal da interface cartilagínea', 212, 138, 140, 180, 1]],
    desc: 'Defeito anecoico/hipoecogénico que atravessa toda a espessura (bursal → articular), perda da convexidade da superfície bursal (deltoide “afunda”) e sinal da interface cartilagínea.' });

  // LIGAMENTO TALOFIBULAR ANTERIOR
  const ltfa = (les) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 8, 40, 88);
    subcut(c, r, 40, H, 62);
    const top = les ? (x) => 56 - 4 * gauss(x, 160, 50) : (x) => 56 + (x - 70) * 0.03;
    const bot = les ? (x) => 72 + 14 * gauss(x, 160, 50) : (x) => 71 + (x - 70) * 0.03;
    if (les) { liquido(c, elipse(160, 96, 58, 11, 12)); liquido(c, elipse(118, 50, 20, 5, 10), false); }
    banda(c, top, bot, 70, 250, g(les ? 55 : 80));
    fibras(c, r, top, bot, 70, 250, les ? 5 : 9, les ? 140 : 255, les ? { quebra: 0.4, dim: 80, ond: 2, curto: 1 } : { quebra: 0.02, dim: 10 });
    if (les) suave(c, elipse(161, 72, 9, 13, 10), g(18));
    osso(c, (x) => 60 + (70 - x) * 0.55, 0, 74); // perónio (maléolo lateral)
    osso(c, (x) => 74 + (x - 246) * 0.35, 246, W); // astrágalo
  };
  def('ltfa-normal', { titulo: 'LTFA normal', estrutura: 'Ligamento', corte: 'LONG · lig. talofibular anterior', pat: false, desenho: ltfa(false),
    leg: [['Maléolo lateral', 30, 80, 20, 140], ['LTFA (fibrilar, tenso)', 160, 64, 140, 30], ['Astrágalo', 280, 86, 270, 150]],
    desc: 'Banda fina (~2 mm), hiperecogénica e fibrilar, retilínea e tensa entre o maléolo lateral e o colo do astrágalo.' });
  def('ltfa-rotura', { titulo: 'Rotura do LTFA', estrutura: 'Ligamento', corte: 'LONG · lig. talofibular anterior', pat: true, desenho: ltfa(true),
    leg: [['Ligamento espessado, hipoecogénico', 120, 70, 60, 22, 1], ['Descontinuidade', 160, 76, 200, 30, 1], ['Derrame/hematoma anecoico', 160, 94, 190, 140, 1]],
    desc: 'Ligamento espessado, hipoecogénico, ondulado e descontínuo, com hematoma/derrame anecoico adjacente; a manobra de gaveta sob ecografia mostra abertura dinâmica.' });

  // MÚSCULO (isquiotibial – junção miotendinosa)
  const musc = (les) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 8, 30, 86);
    linha(c, () => 31, 0, W, g(230), 2);
    musculo(c, r, 32, 188, 46, { aponevrose: (x) => 112 - x * 0.03 });
    if (les) {
      liquido(c, [[110, 104], [160, 92], [220, 98], [236, 112], [200, 128], [140, 128]]);
      for (let i = 0; i < 40; i++) { c.fillStyle = g(150 + r() * 90 | 0); c.fillRect(110 + r() * 120, 95 + r() * 32, 3, 1.4); }
    }
    osso(c, () => 196, 0, W);
  };
  def('musculo-normal', { titulo: 'Músculo normal (bicípite femoral)', estrutura: 'Músculo', corte: 'LONG · coxa posterior', pat: false, desenho: musc(false),
    leg: [['Fáscia', 60, 31, 40, 24], ['Músculo hipoecogénico', 90, 70, 70, 60], ['Septos fibroadiposos', 180, 60, 230, 50], ['Aponevrose/JMT', 160, 108, 200, 140], ['Fémur', 260, 196, 240, 212]],
    desc: 'Corte longitudinal: fundo hipoecogénico com septos hiperecogénicos oblíquos (padrão “peniforme/pena”); no corte transversal, padrão em “céu estrelado”.' });
  def('musculo-rotura', { titulo: 'Lesão muscular na junção miotendinosa', estrutura: 'Músculo', corte: 'LONG · coxa posterior', pat: true, desenho: musc(true),
    leg: [['Hematoma anecoico', 175, 112, 230, 60, 1], ['Perda do padrão peniforme', 140, 100, 60, 60, 1], ['Aponevrose', 80, 110, 40, 150]],
    desc: 'Coleção anecoica/heterogénea (hematoma) na junção miotendinosa com interrupção dos septos e perda da arquitetura peniforme. Avaliar envolvimento do tendão central (pior prognóstico — BAMIC “c”). Ideal reavaliar 24–72 h após a lesão.' });

  // TENDÃO ROTULIANO
  const rotul = (tp) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 8, H, 85);
    c.fillStyle = g(120); c.fillRect(0, 58, W, 110); // gordura de Hoffa
    for (let i = 0; i < 8; i++) { const yb = 75 + r() * 80; linha(c, (x) => yb + Math.sin(x / 20 + i) * 4, 60, W, g(170 + r() * 60 | 0), 1); }
    const top = () => 28, bot = tp ? (x) => 56 + 24 * gauss(x, 105, 35) : () => 55;
    banda(c, top, bot, 58, W, g(70));
    fibras(c, r, top, bot, 58, W, 14, 255, { quebra: 0.04, dim: 12 }); linha(c, top, 58, W, g(235), 1.6); linha(c, bot, 58, W, g(235), 1.6);
    if (tp) { poly(c, elipse(100, 52, 32, 14), g(36)); doppler(c, r, 70, 140, 55, 82, 12); }
    osso(c, (x) => 30 + (70 - x) * 0.4, 0, 72); // polo inferior da rótula
  };
  def('rotuliano-normal', { titulo: 'Tendão rotuliano normal', estrutura: 'Tendão', corte: 'LONG · tendão rotuliano', pat: false, desenho: rotul(false),
    leg: [['Rótula (polo inferior)', 30, 40, 20, 80], ['Tendão rotuliano', 200, 42, 220, 20], ['Gordura de Hoffa', 200, 110, 230, 130]],
    desc: 'Banda fibrilar hiperecogénica de espessura uniforme (~4–5 mm) desde o polo inferior da rótula; gordura de Hoffa ecogénica por baixo.' });
  def('rotuliano-tendinopatia', { titulo: 'Tendinopatia rotuliana proximal', estrutura: 'Tendão', corte: 'LONG · tendão rotuliano', pat: true, desenho: rotul(true),
    leg: [['Espessamento proximal', 105, 76, 150, 120, 1], ['Zona hipoecogénica', 100, 50, 150, 18, 1], ['Neovasos (Doppler)', 90, 70, 40, 140, 1]],
    desc: 'Espessamento focal proximal (inserção no polo inferior, face profunda), área hipoecogénica com perda fibrilar e neovascularização no Doppler.' });

  // NERVO MEDIANO (transversal, túnel cárpico)
  const mediano = (stc) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 6, 34, 88);
    const ret = stc ? (x) => 46 - 14 * gauss(x, 160, 60) : (x) => 46 - 4 * gauss(x, 160, 80);
    subcut(c, r, 34, H, 55);
    [[120, 105], [170, 100], [215, 110], [145, 140], [195, 140], [240, 140], [95, 135], [125, 165]].forEach(([x, y]) => { // tendões flexores (SAX)
      poly(c, elipse(x, y, 16, 11), g(95));
      for (let i = 0; i < 26; i++) { c.fillStyle = g(200 + r() * 55 | 0); c.fillRect(x - 13 + r() * 26, y - 8 + r() * 16, 2, 1.6); }
    });
    const [rx, ry] = stc ? [36, 17] : [22, 10];
    poly(c, elipse(140, 64 - (stc ? 2 : 0), rx + 2, ry + 2), g(225));
    poly(c, elipse(140, 64 - (stc ? 2 : 0), rx, ry), g(stc ? 40 : 165));
    if (!stc) for (let i = 0; i < 16; i++) poly(c, elipse(140 - 17 + r() * 34, 64 - 6 + r() * 12, 2.6, 2), g(35));
    linha(c, ret, 40, 280, g(240), 2.4); // retináculo dos flexores
    osso(c, (x) => 190 - 14 * Math.sin((x - 30) / 260 * Math.PI) + 4 * Math.sin(x / 12), 30, 290); // ossos do carpo
  };
  def('mediano-normal', { titulo: 'Nervo mediano normal (entrada do túnel)', estrutura: 'Nervo', corte: 'TRANSV · punho (pisiforme)', pat: false, desenho: mediano(false),
    leg: [['Nervo mediano – “favo de mel”', 140, 64, 30, 60], ['Retináculo dos flexores', 230, 44, 250, 24], ['Tendões flexores', 215, 110, 270, 96], ['Ossos do carpo', 160, 180, 200, 210]],
    desc: 'Corte transversal: estrutura oval com fascículos hipoecogénicos em estroma hiperecogénico (“favo de mel”), área seccional < 10 mm², sem abaulamento do retináculo.' });
  def('mediano-stc', { titulo: 'Síndrome do túnel cárpico', estrutura: 'Nervo', corte: 'TRANSV · punho (pisiforme)', pat: true, desenho: mediano(true),
    leg: [['Nervo aumentado, hipoecogénico (AST ≈ 15 mm²)', 140, 62, 20, 24, 1], ['Abaulamento palmar do retináculo', 220, 40, 200, 96, 1]],
    desc: 'Nervo edemaciado, hipoecogénico, com perda do padrão fascicular; área seccional > 10–12 mm² à entrada do túnel (ou razão punho/antebraço ≥ 1,4) e abaulamento palmar do retináculo.' });

  // DERRAME ARTICULAR (recesso suprarrotuliano)
  const derr = (d) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 6, 22, 86);
    banda(c, () => 24, () => 48, 0, 250, g(70)); fibras(c, r, () => 24, () => 48, 0, 250, 10, 240);
    c.fillStyle = g(110); c.fillRect(0, 48, W, 120);
    for (let i = 0; i < 9; i++) { const yb = 52 + r() * 100; linha(c, (x) => yb + Math.sin(x / 22 + i) * 3, 0, W, g(165 + r() * 60 | 0), 1); }
    const yr = d ? 62 : 80;
    if (d) liquido(c, [[0, 62], [240, 60], [262, 74], [240, 112], [0, 116]]);
    else linha(c, () => yr, 0, 240, g(10), 2.5);
    osso(c, (x) => 150 - 6 * Math.sin(x / 90), 0, 255); // fémur distal
    osso(c, (x) => 22 + (x - 250) * 0.6, 250, W); // rótula
  };
  def('joelho-normal', { titulo: 'Recesso suprarrotuliano normal', estrutura: 'Articulação', corte: 'LONG · suprarrotuliano', pat: false, desenho: derr(false),
    leg: [['Tendão quadricipital', 100, 36, 80, 18], ['Recesso colapsado (fino)', 120, 80, 150, 100], ['Gordura pré-femoral', 120, 130, 60, 120], ['Fémur', 180, 150, 200, 190], ['Rótula', 290, 50, 280, 110]],
    desc: 'O recesso suprarrotuliano surge como fina linha anecoica (< 2–4 mm) entre a gordura suprarrotuliana e a pré-femoral.' });
  def('joelho-derrame', { titulo: 'Derrame articular do joelho', estrutura: 'Articulação', corte: 'LONG · suprarrotuliano', pat: true, desenho: derr(true),
    leg: [['Derrame anecoico', 120, 88, 160, 72, 1], ['Reforço acústico posterior', 120, 124, 40, 150, 1], ['Tendão quadricipital', 100, 36, 80, 18]],
    desc: 'Distensão anecoica e compressível do recesso suprarrotuliano com reforço acústico posterior. Conteúdo ecogénico/níveis sugerem hemartrose (pensar em LCA, luxação da rótula, fratura osteocondral).' });

  // FÁSCIA PLANTAR
  const fascia = (fp) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 6, H, 80); subcut(c, r, 6, 72, 92); // almofada plantar
    const th = fp ? 36 : 22;
    const top = () => 74, bot = (x) => 74 + th * (fp ? (0.7 + 0.3 * gauss(x, 60, 70)) : 1);
    if (fp) liquido(c, [[70, 76 + th], [180, 76 + th], [180, 84 + th], [70, 84 + th]], false);
    musculo(c, r, 74 + th + (fp ? 8 : 0), H, 46, { aponevrose: () => 160 });
    banda(c, top, bot, 40, W, g(fp ? 58 : 75));
    fibras(c, r, top, bot, 40, W, fp ? 6 : 10, fp ? 160 : 255, fp ? { quebra: 0.3, dim: 80, curto: 1 } : { dim: 12 });
    if (!fp) { linha(c, top, 40, W, g(235), 1.6); linha(c, bot, 40, W, g(235), 1.6); }
    osso(c, (x) => 80 + (110 - x) * 0.35 + 40 * gauss(x, 0, 60), 0, 110); // calcâneo
  };
  def('fascia-normal', { titulo: 'Fáscia plantar normal', estrutura: 'Tendão', corte: 'LONG · fáscia plantar (inserção)', pat: false, desenho: fascia(false),
    leg: [['Almofada plantar', 200, 40, 220, 24], ['Fáscia plantar ≈ 3 mm', 150, 85, 160, 62], ['Calcâneo', 40, 104, 30, 150], ['Flexor curto dos dedos', 220, 150, 240, 190]],
    desc: 'Banda fibrilar hiperecogénica com espessura < 4 mm na inserção no tubérculo medial do calcâneo.' });
  def('fascia-fasciopatia', { titulo: 'Fasciopatia plantar', estrutura: 'Tendão', corte: 'LONG · fáscia plantar (inserção)', pat: true, desenho: fascia(true),
    leg: [['Fáscia espessada (> 4 mm), hipoecogénica', 110, 92, 140, 60, 1], ['Líquido perifascial', 120, 114, 200, 140, 1]],
    desc: 'Espessamento > 4–4,5 mm (ou assimetria > 1 mm), hipoecogenicidade, perda fibrilar e por vezes líquido perifascial ou calcificação entésica.' });

  // CORTICAL ÓSSEA (tíbia)
  const cortical = (fx) => (c, r) => {
    c.fillStyle = g(0); c.fillRect(0, 0, W, H);
    subcut(c, r, 6, 46, 88);
    linha(c, () => 56, 0, W, g(180), 1.2); // periósteo
    if (fx) { liquido(c, [[110, 50], [210, 50], [200, 62], [120, 62]], false); doppler(c, r, 115, 205, 40, 58, 10); }
    osso(c, fx ? (x) => 64 + (x > 162 ? 3 : 0) + (Math.abs(x - 162) < 4 ? 6 : 0) : () => 64, 0, W);
  };
  def('osso-normal', { titulo: 'Cortical tibial normal', estrutura: 'Osso', corte: 'LONG · tíbia anteromedial', pat: false, desenho: cortical(false),
    leg: [['Tecido subcutâneo', 60, 26, 40, 18], ['Cortical lisa e contínua', 200, 64, 220, 100], ['Sombra acústica posterior', 120, 150, 140, 180]],
    desc: 'Linha hiperecogénica lisa e contínua com sombra acústica posterior total — a ecografia não “vê” dentro do osso.' });
  def('osso-fratura-stress', { titulo: 'Fratura de stress (tíbia)', estrutura: 'Osso', corte: 'LONG · tíbia anteromedial', pat: true, desenho: cortical(true),
    leg: [['Espessamento/edema periósteo', 160, 56, 210, 26, 1], ['Irregularidade/degrau cortical', 162, 68, 200, 110, 1], ['Hiperemia (Doppler)', 130, 48, 40, 100, 1]],
    desc: 'Elevação hipoecogénica do periósteo, irregularidade ou degrau cortical e hiperemia no Doppler, com dor à pressão da sonda. A RM continua a ser o exame de eleição para graduar.' });

  /* ---------- API ---------- */
  const cache = {};
  function render(id, anot) {
    const k = id + (anot ? '+' : '');
    if (cache[k]) return cache[k];
    const im = IMG[id]; if (!im) return '';
    const base = cache[id + '#'] || (() => {
      const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
      const c = cv.getContext('2d'); c.scale(S, S);
      let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
      im.desenho(c, rng(h));
      return (cache[id + '#'] = speckle(cv, h + 7));
    })();
    const o = document.createElement('canvas'); o.width = W * S; o.height = H * S;
    o.getContext('2d').drawImage(base, 0, 0);
    moldura(o, im, im.leg, anot);
    return (cache[k] = o.toDataURL('image/jpeg', 0.86));
  }
  window.ECO = { IMG, render };
})();
