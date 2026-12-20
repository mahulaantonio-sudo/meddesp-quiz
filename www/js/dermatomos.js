/* MedDesp Quiz — mapa esquemático de dermátomos (desenho original, sem figuras de livros).
 * Membro inferior e superior direitos, vistas anterior e posterior. As zonas são polígonos simples recortados pelo contorno do membro.
 * Pontos-chave sensitivos e músculos-chave: ISNCSCI (International Standards for Neurological Classification of SCI, ASIA/ISCoS).
 * Os dermátomos variam entre pessoas e sobrepõem-se; o desenho é aproximado. */
(function () {
  // contornos (viewBox 0 0 260 300); vista anterior à esquerda (lateral = esquerda), posterior à direita (lateral = direita)
  const PERNA_A = 'M22 6 C20 50 26 95 34 124 C36 134 34 142 33 150 C29 172 32 200 38 230 C40 242 40 250 39 258 C34 268 27 280 26 290 C34 296 74 297 84 291 C84 282 76 268 70 258 C68 250 68 242 70 230 C78 200 82 172 76 150 C74 142 73 134 74 124 C80 95 90 50 92 6 Z';
  const PERNA_P = 'M168 6 C170 50 180 95 186 124 C187 134 186 142 184 150 C178 172 180 200 188 230 C190 242 190 250 189 258 C188 270 184 282 190 292 C200 298 214 298 222 292 C226 282 224 270 221 258 C220 250 220 242 222 230 C230 200 234 172 230 150 C228 142 227 134 228 124 C236 95 240 50 238 6 Z';
  const BRACO_A = 'M30 8 C18 14 14 30 16 50 C18 80 22 110 24 140 C24 150 22 158 22 166 C22 200 26 228 32 250 C28 258 18 262 12 268 C10 274 16 276 22 272 L30 266 C30 276 30 288 34 294 C38 296 40 292 40 286 L42 296 C46 299 49 296 48 290 L50 297 C54 299 57 296 56 289 L58 292 C61 294 64 292 63 286 C64 276 62 262 60 250 C66 228 70 200 70 166 C70 158 68 150 68 140 C70 110 72 80 72 50 C72 30 62 14 50 8 Z';
  const BRACO_P = 'M210 8 C222 14 226 30 224 50 C222 80 218 110 216 140 C216 150 218 158 218 166 C218 200 214 228 208 250 C212 258 222 262 228 268 C230 274 224 276 218 272 L210 266 C210 276 210 288 206 294 C202 296 200 292 200 286 L198 296 C194 299 191 296 192 290 L190 297 C186 299 183 296 184 289 L182 292 C179 294 176 292 177 286 C176 276 178 262 180 250 C174 228 170 200 170 166 C170 158 172 150 172 140 C170 110 168 80 168 50 C168 30 178 14 190 8 Z';

  const DERM = {
    raiz_l4: { membro: 'inf', nome: 'L4', ponto: 'maléolo medial', musculo: 'dorsiflexão do tornozelo (tibial anterior)', reflexo: 'rotuliano (L3–L4)',
      zonas: ['M54 140 L100 140 L100 296 L80 296 L70 262 L56 200 Z', 'M150 140 L200 140 L196 200 L190 250 L196 300 L150 300 Z'], pts: [[68, 256]] },
    raiz_l5: { membro: 'inf', nome: 'L5', ponto: 'dorso do pé ao nível da 3.ª articulação metatarsofalângica', musculo: 'extensão do hálux (extensor longo do hálux)', reflexo: 'sem reflexo típico',
      zonas: ['M0 140 L54 140 L56 200 L70 262 L80 296 L40 296 L34 270 L20 140 Z', 'M200 140 L250 140 L250 210 L196 200 Z'], pts: [[52, 284]] },
    raiz_s1: { membro: 'inf', nome: 'S1', ponto: 'face lateral do calcanhar', musculo: 'flexão plantar (gastrocnémio, sóleo)', reflexo: 'aquiliano',
      zonas: ['M0 262 L36 266 L40 296 L0 296 Z', 'M196 200 L250 210 L250 300 L196 300 L190 250 Z'], pts: [[221, 286]] },
    raiz_c5: { membro: 'sup', nome: 'C5', ponto: 'face lateral da fossa antecubital, logo acima da prega do cotovelo', musculo: 'flexão do cotovelo (bicípite, braquial)', reflexo: 'bicipital (C5–C6)',
      zonas: ['M0 0 L44 0 L42 60 L36 175 L0 175 Z', 'M196 0 L260 0 L260 175 L204 175 L198 60 Z'], pts: [[28, 160]] },
    raiz_c6: { membro: 'sup', nome: 'C6', ponto: 'polegar (face dorsal da falange proximal)', musculo: 'extensão do punho (radiais longo e curto)', reflexo: 'estilorradial (C5–C6)',
      zonas: ['M0 175 L36 175 L40 250 L41 300 L0 300 Z', 'M204 175 L260 175 L260 300 L199 300 L200 250 Z'], pts: [[221, 270]] },
    raiz_c7: { membro: 'sup', nome: 'C7', ponto: 'dedo médio (face dorsal da falange proximal)', musculo: 'extensão do cotovelo (tricípite)', reflexo: 'tricipital (C7–C8)',
      zonas: ['M41 250 L49.5 250 L49.5 300 L41 300 Z', 'M199 250 L190.5 250 L190.5 300 L199 300 Z', 'M214 178 L198 178 L196 250 L208 250 Z'], pts: [[194.5, 284]] }
  };
  const VIZ = { inf: ['raiz_l4', 'raiz_l5', 'raiz_s1'], sup: ['raiz_c5', 'raiz_c6', 'raiz_c7'] };
  const COR = { raiz_l4: '#4f9d8a', raiz_l5: '#d9a441', raiz_s1: '#7a8fd1', raiz_c5: '#4f9d8a', raiz_c6: '#d9a441', raiz_c7: '#7a8fd1' };
  const LAB = { raiz_l4: [[86, 200], [158, 190]], raiz_l5: [[22, 200], [234, 176]], raiz_s1: [[10, 282], [238, 262]],
    raiz_c5: [[8, 100], [234, 100]], raiz_c6: [[6, 220], [236, 220]], raiz_c7: [[48, 244], [206, 214]] };

  function svg(id) {
    const d = DERM[id]; if (!d) return '';
    const inf = d.membro === 'inf', [A, P] = inf ? [PERNA_A, PERNA_P] : [BRACO_A, BRACO_P], u = 'dm' + id;
    let zonas = '', labs = '';
    VIZ[d.membro].forEach(k => {
      const sel = k === id;
      DERM[k].zonas.forEach(z => { zonas += `<path d="${z}" fill="${COR[k]}" fill-opacity="${sel ? 0.92 : 0.22}"/>`; });
      LAB[k].forEach(([x, y]) => { labs += `<text x="${x}" y="${y}" class="dm-t${sel ? ' on' : ''}">${DERM[k].nome}</text>`; });
    });
    const pts = d.pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" class="dm-p"/>`).join('');
    const lado = inf ? ['lat.', 'med.', 'med.', 'lat.'] : ['lat.', 'med.', 'med.', 'lat.'];
    return `<svg viewBox="-4 -16 268 330" class="dm-svg" role="img" aria-label="Dermátomo ${d.nome} (esquemático)">
      <defs><clipPath id="${u}"><path d="${A}"/><path d="${P}"/></clipPath></defs>
      <path d="${A}" class="dm-c"/><path d="${P}" class="dm-c"/>
      <g clip-path="url(#${u})">${zonas}</g>
      <path d="${A}" class="dm-l"/><path d="${P}" class="dm-l"/>${inf ? '<path d="M40 293 L40 285 M51 295 L51 286 M62 295 L62 286 M72 293 L71 284" class="dm-l"/>' : ''}${pts}${labs}
      <text x="57" y="-5" class="dm-v">Anterior</text><text x="203" y="-5" class="dm-v">Posterior</text>
      <text x="0" y="312" class="dm-s">${lado[0]}</text><text x="${inf ? 92 : 70}" y="312" class="dm-s">${lado[1]}</text>
      <text x="${inf ? 164 : 168}" y="312" class="dm-s">${lado[2]}</text><text x="236" y="312" class="dm-s">${lado[3]}</text></svg>`;
  }
  function cartao(id) {
    const d = DERM[id]; if (!d) return '';
    return `<div class="dm"><h4>Dermátomo ${d.nome} <small>(esquemático)</small></h4>${svg(id)}
      <ul class="dm-lista"><li><b>Ponto-chave sensitivo:</b> ${d.ponto} <span class="dm-dot"></span></li><li><b>Músculo-chave:</b> ${d.musculo}</li><li><b>Reflexo:</b> ${d.reflexo}</li></ul>
      <p class="fonte">Pontos e músculos-chave: ISNCSCI (ASIA/ISCoS). Os dermátomos variam entre pessoas e sobrepõem-se — o desenho é aproximado. Membro ${d.membro === 'inf' ? 'inferior' : 'superior'} direito.</p></div>`;
  }
  window.DERMATOMOS = { DERM, svg, cartao };
})();
