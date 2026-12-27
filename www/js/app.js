/* MedDesp Quiz — lógica da aplicação (vanilla JS, offline) */
(function () {
  const Q = window.QUESTOES, TEC = window.TECNICAS, ECO = window.ECO, ic = window.ic;
  const $app = document.getElementById('app');
  const $voltar = document.getElementById('btnVoltar');
  const TIPOS = { exame: 'Exame objetivo', mecanismo: 'Mecanismo de lesão', diagnostico: 'Diagnóstico', imagem: 'Ecografia / imagem', tratamento: 'Tratamento', atualizacao: 'Atualizações & pérolas', caso: 'Caso clínico' };
  const tecPorId = Object.fromEntries(TEC.map(t => [t.id, t]));
  const qPorId = Object.fromEntries(Q.map(q => [q.id, q]));
  const TEMAS = { // rotação semanal (igual ao evento do Google Calendar)
    1: { nome: 'Ombro e cotovelo', reg: ['Ombro', 'Cotovelo'], ler: ['Brukner & Khan V1 Caps. 24–25', 'Magee Caps. 5–6', 'Ecografia (Iriarte & Pedret) Caps. 4–8'] },
    2: { nome: 'Punho, mão e coluna', reg: ['Punho e Mão', 'Coluna Cervical', 'Coluna Lombar'], ler: ['Brukner & Khan V1 Caps. 23, 26–27, 29', 'Magee Caps. 3, 7, 9', 'Ecografia Caps. 9–12, 23–24'] },
    3: { nome: 'Anca, virilha e coxa', reg: ['Anca e Virilha', 'Coxa'], ler: ['Brukner & Khan V1 Caps. 31–34', 'Magee Caps. 10–11', 'Ecografia Caps. 13–14'] },
    4: { nome: 'Joelho', reg: ['Joelho'], ler: ['Brukner & Khan V1 Caps. 35–37', 'Magee Cap. 12', 'Ecografia Caps. 15–16'] },
    5: { nome: 'Perna, tornozelo e pé', reg: ['Perna', 'Tornozelo e Pé'], ler: ['Brukner & Khan V1 Caps. 38–43', 'Magee Cap. 13', 'Ecografia Caps. 17–22'] },
    6: { nome: 'Princípios, ecografia e reabilitação', reg: ['Princípios', 'Ecografia'], ler: ['Brukner & Khan V1 Caps. 3–4, 14–18', 'Ecografia Caps. 1–3', 'Consensos: PEACE & LOVE, BAMIC, ISTS'] },
    0: { nome: 'Concussão, face, tórax e medicina do exercício', reg: ['Concussão', 'Cabeça e Face', 'Tórax', 'Medicina do Exercício'], ler: ['Brukner & Khan V1 Caps. 20, 22, 28', 'Brukner & Khan V2 Caps. 9, 23, 29, 38', 'Consenso de Amesterdão 2022 (SCAT6)'] }
  };

  /* ---------- progresso ---------- */
  const CH = 'meddesp_quiz_v1';
  let P = { r: {}, sessoes: 0, melhor: 0, dia: {}, lembrete: { on: false, h: '07:00' }, taller: {} };
  try { const s = localStorage.getItem(CH); if (s) P = Object.assign(P, JSON.parse(s)); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CH, JSON.stringify(P)); } catch (e) {} };
  const registar = (id, ok) => { const r = P.r[id] || { n: 0, ok: 0, ult: null }; r.n++; if (ok) r.ok++; r.ult = ok; r.t = Date.now(); P.r[id] = r; guardar(); };
  const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const resumo = () => {
    let n = 0, ok = 0, vistos = 0; const erros = [];
    for (const k in P.r) { if (!qPorId[k]) continue; vistos++; n += P.r[k].n; ok += P.r[k].ok; if (P.r[k].ult === false) erros.push(k); }
    return { n, ok, vistos, pct: n ? Math.round(100 * ok / n) : 0, erros };
  };
  function sequencia() {
    let s = 0; const d = new Date();
    if (!(P.dia[hoje(d)] || {}).feito) d.setDate(d.getDate() - 1);
    while ((P.dia[hoje(d)] || {}).feito) { s++; d.setDate(d.getDate() - 1); }
    return s;
  }

  /* ---------- navegação ---------- */
  const pilha = [];
  let pararTimer = null;
  function ir(fn, ...args) { pilha.push([fn, args]); render(); }
  function render() {
    if (pararTimer) { pararTimer(); pararTimer = null; }
    const [fn, args] = pilha[pilha.length - 1];
    $voltar.hidden = pilha.length <= 1;
    $app.innerHTML = ''; window.scrollTo(0, 0); fn(...args);
  }
  function voltar() { if (pilha.length > 1) { pilha.pop(); render(); return true; } return false; }
  const inicioLimpo = () => { pilha.length = 0; ir(inicio); };
  $voltar.onclick = voltar;
  document.getElementById('btnInicio').onclick = inicioLimpo;
  const CAP = window.Capacitor && window.Capacitor.Plugins;
  try { if (CAP && CAP.App) CAP.App.addListener('backButton', () => { if (!voltar()) CAP.App.exitApp(); }); } catch (e) {}

  /* ---------- utilitários ---------- */
  const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const baralhar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const contar = (campo) => Q.reduce((m, q) => (m[q[campo]] = (m[q[campo]] || 0) + 1, m), {});
  const aviso = (t) => { const a = el(`<div class="toast">${esc(t)}</div>`); document.body.append(a); setTimeout(() => a.remove(), 3200); };
  let uid = 0;
  function animacao(t, grande = true) {
    const id = t.id + '-' + (++uid);
    const box = el(`<div class="anim">${t.svg(id)}${grande ? `<div class="ctrl"><button data-a="p">${ic('pause', 16)} Pausa</button><button data-a="l">${ic('snail', 16)} Lento</button></div>` : ''}</div>`);
    if (grande) box.querySelectorAll('button').forEach(b => b.onclick = () => {
      if (b.dataset.a === 'p') { box.classList.toggle('pausa'); b.innerHTML = box.classList.contains('pausa') ? `${ic('play', 16)} Reproduzir` : `${ic('pause', 16)} Pausa`; }
      else { box.classList.toggle('lento'); b.innerHTML = box.classList.contains('lento') ? `${ic('rabbit', 16)} Normal` : `${ic('snail', 16)} Lento`; }
    });
    return box;
  }
  function eco(id, anot = false, legenda = true) {
    const im = ECO.IMG[id]; if (!im) return el('<div></div>');
    const f = el(`<figure class="eco"><img alt="${esc(im.titulo)}"><figcaption></figcaption><button class="ecobtn">${ic(anot ? 'eye-off' : 'eye', 16)} ${anot ? 'Ocultar' : 'Mostrar'} legendas</button></figure>`);
    const img = f.querySelector('img'), b = f.querySelector('button'), cap = f.querySelector('figcaption');
    const pint = () => { img.src = ECO.render(id, anot); b.innerHTML = `${ic(anot ? 'eye-off' : 'eye', 16)} ${anot ? 'Ocultar' : 'Mostrar'} legendas`; cap.textContent = legenda && anot ? im.titulo : ''; };
    b.onclick = (e) => { e.stopPropagation(); anot = !anot; pint(); };
    if (!legenda) b.remove();
    pint(); return f;
  }

  /* ---------- desafio diário ---------- */
  function desafioHoje() {
    const k = hoje();
    if (P.dia[k] && P.dia[k].ids) return P.dia[k];
    const tema = TEMAS[new Date().getDay()];
    const vistos = new Set(Object.keys(P.r));
    const erros = baralhar(Object.keys(P.r).filter(id => P.r[id].ult === false && qPorId[id]));
    const doTema = baralhar(Q.filter(q => tema.reg.includes(q.regiao) && !vistos.has(q.id)));
    const novos = baralhar(Q.filter(q => !vistos.has(q.id)));
    const ids = [];
    const pega = (arr, n) => { for (const x of arr) { if (n <= 0) break; const id = x.id || x; if (!ids.includes(id)) { ids.push(id); n--; } } };
    pega(erros, 5); pega(doTema, 10); pega(novos, 20 - ids.length); pega(baralhar(Q), 20 - ids.length);
    P.dia[k] = { ids: baralhar(ids), feito: false, certas: 0, leitura: 0 }; guardar();
    return P.dia[k];
  }

  /* ---------- ecrã inicial ---------- */
  function inicio() {
    const s = resumo(), d = desafioHoje(), tema = TEMAS[new Date().getDay()], seq = sequencia();
    const minLidos = Math.min(30, Math.round((d.leitura || 0) / 60));
    $app.append(el(`<section>
      <div class="hero">
        <div class="hero-top"><span>${ic('calendar-check', 18)} Desafio de hoje</span><span class="fogo">${ic('flame', 18)} ${seq} ${seq === 1 ? 'dia' : 'dias'}</span></div>
        <h1>${d.feito ? `Concluído: ${d.certas}/20` : '20 questões'}</h1>
        <p>Tema do dia: <b>${esc(tema.nome)}</b> · leitura ${minLidos}/30 min</p>
        <div class="hero-btns"><button class="btn" id="bDes">${ic(d.feito ? 'rotate-ccw' : 'play', 18)} ${d.feito ? 'Rever desafio' : 'Começar desafio'}</button>
        <button class="btn sec" id="bLer">${ic('book-open', 18)} Leitura 30 min</button></div>
      </div>
      <div class="stats">
        <div class="stat"><b>${s.vistos}</b><span>de ${Q.length} vistas</span></div>
        <div class="stat"><b>${s.pct}%</b><span>acerto global</span></div>
        <div class="stat"><b>${s.erros.length}</b><span>para rever</span></div>
      </div></section>`));
    $app.querySelector('#bDes').onclick = () => ir(quiz, d.ids.map(id => qPorId[id]).filter(Boolean), { titulo: 'Desafio do dia', diario: hoje() });
    $app.querySelector('#bLer').onclick = () => ir(leitura);
    const g = el('<div class="grelha"></div>');
    const modos = [
      ['book-open', 'HC e exame objetivo', 'História clínica e exame por região', () => ir(hceoLista)],
      ['users', 'Clase Taller', 'Aprender por etapas: orientação, trabalho, debate, conclusões', () => ir(talleres)],
      ['zap', 'Quiz rápido', '10 questões aleatórias', () => ir(quiz, baralhar(Q).slice(0, 10), { titulo: 'Quiz rápido' })],
      ['stethoscope', 'Casos clínicos', 'Raciocínio a partir de cenários', () => ir(quiz, baralhar(Q.filter(q => q.tipo === 'caso')).slice(0, 20), { titulo: 'Casos clínicos' })],
      ['scan-line', 'Ecografia', 'Normal vs patológico em imagens', () => ir(ecografia)],
      ['bone', 'Por região', 'Ombro, joelho, tornozelo…', () => ir(filtro, 'regiao')],
      ['dna', 'Por estrutura', 'Ligamento, tendão, músculo…', () => ir(filtro, 'estrutura')],
      ['list-checks', 'Por tipo', 'Exame, mecanismo, tratamento…', () => ir(filtro, 'tipo')],
      ['clapperboard', 'Atlas de técnicas', 'Testes de exame animados', () => ir(atlas)],
      ['box', 'Atlas 3D', '9 regiões: membros, anca e coluna — rodar, dissecar e localizar', () => ir(atlas3dRegioes)],
      ['timer', 'Exame simulado', '30 questões · 30 minutos', () => ir(quiz, baralhar(Q).slice(0, 30), { titulo: 'Exame simulado', tempo: 30 * 60 })],
      ['rotate-ccw', 'Rever erros', s.erros.length ? `${s.erros.length} questões falhadas` : 'Sem erros pendentes', () => ir(quiz, baralhar(s.erros.map(id => qPorId[id])).slice(0, 30), { titulo: 'Revisão de erros' })],
      ['bell', 'Lembretes', P.lembrete.on ? `Diário às ${P.lembrete.h}` : 'Notificação diária', () => ir(lembretes)],
    ];
    modos.forEach(([i, t, dsc, fn]) => { const b = el(`<button class="modo"><span class="ic">${ic(i, 24)}</span><b>${t}</b><small>${dsc}</small></button>`); b.onclick = fn; g.append(b); });
    $app.append(g);
    const rod = el(`<div class="rodape">Ferramenta de estudo para estudantes e internos. Não substitui o juízo clínico.<br><a href="#" id="lnkFontes">Fontes e créditos</a> · <a href="#" id="lnkCopia">Exportar/importar progresso</a> · <a href="#" id="lnkReset">Repor progresso</a></div>`);
    rod.querySelector('#lnkFontes').onclick = (e) => { e.preventDefault(); ir(fontes); };
    rod.querySelector('#lnkCopia').onclick = (e) => { e.preventDefault(); ir(copiaSeguranca); };
    rod.querySelector('#lnkReset').onclick = (e) => { e.preventDefault(); if (confirm('Apagar todo o progresso guardado?')) { P.r = {}; P.dia = {}; P.taller = {}; guardar(); render(); } };
    $app.append(rod);
  }

  /* ---------- leitura 30 min ---------- */
  function leitura() {
    const k = hoje(), d = desafioHoje(), tema = TEMAS[new Date().getDay()];
    const box = el(`<section><h1>Leitura do tema</h1><p class="sub">${esc(tema.nome)}</p>
      <div class="cartao relogio"><div class="tempo" id="tmp"></div><div class="barra"><i id="bar"></i></div>
      <button class="btn" id="bTog"></button></div>
      <div class="cartao"><div class="secao" style="margin-top:0">${ic('book', 16)} O que ler hoje</div><ul class="lista">${tema.ler.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
      <div class="secao">${ic('lightbulb', 16)} Método sugerido</div><ol class="lista"><li>5 min — rever os erros do desafio de hoje.</li><li>20 min — ler os capítulos com foco em mecanismo, exame, imagem e tratamento.</li><li>5 min — escrever 3 pontos-chave.</li></ol></div></section>`);
    $app.append(box);
    const tmp = box.querySelector('#tmp'), bar = box.querySelector('#bar'), tog = box.querySelector('#bTog');
    const total = 30 * 60;
    let ini = P.leituraIni && P.leituraIni.k === k ? P.leituraIni.t : null;
    const feito = () => (d.leitura || 0) + (ini ? (Date.now() - ini) / 1000 : 0);
    const pinta = () => {
      const s = Math.min(total, feito()), rest = Math.max(0, total - s);
      tmp.textContent = `${String(Math.floor(rest / 60)).padStart(2, '0')}:${String(Math.floor(rest % 60)).padStart(2, '0')}`;
      bar.style.width = (100 * s / total) + '%';
      tog.innerHTML = s >= total ? `${ic('circle-check', 18)} Leitura concluída` : ini ? `${ic('pause', 18)} Pausar` : `${ic('play', 18)} ${d.leitura ? 'Continuar' : 'Iniciar'} leitura`;
      if (s >= total && ini) { d.leitura = total; ini = null; P.leituraIni = null; guardar(); aviso('Leitura de 30 minutos concluída!'); }
    };
    tog.onclick = () => {
      if (feito() >= total) return;
      if (ini) { d.leitura = feito(); ini = null; P.leituraIni = null; } else { ini = Date.now(); P.leituraIni = { k, t: ini }; }
      guardar(); pinta();
    };
    pinta(); const h = setInterval(pinta, 1000); pararTimer = () => clearInterval(h);
  }

  /* ---------- lembretes (notificação local diária) ---------- */
  function lembretes() {
    const LN = CAP && CAP.LocalNotifications, DK = window.desktop;
    const box = el(`<section><h1>Lembrete diário</h1><p class="sub">Notificação no telemóvel para o desafio de 20 questões e os 30 min de leitura.</p>
      <div class="cartao"><label class="campo">Hora <input type="time" id="hh" value="${esc(P.lembrete.h)}"></label>
      <label class="campo"><input type="checkbox" id="on" ${P.lembrete.on ? 'checked' : ''}> Ativar lembrete diário</label>
      <button class="btn" id="gv">${ic('check', 18)} Guardar</button>
      <p class="fonte">${LN ? 'As notificações funcionam mesmo com a app fechada.' : DK ? 'No computador, a app fica na bandeja do sistema e arranca com o computador enquanto o lembrete estiver ativo.' : 'Pré-visualização no browser: as notificações só funcionam na app instalada (Android ou computador).'}</p></div></section>`);
    $app.append(box);
    box.querySelector('#gv').onclick = async () => {
      P.lembrete = { on: box.querySelector('#on').checked, h: box.querySelector('#hh').value || '07:00' }; guardar();
      if (!LN && DK) {
        try { await DK.setLembrete(P.lembrete); aviso(P.lembrete.on ? `Lembrete diário às ${P.lembrete.h}.` : 'Lembrete desativado.'); } catch (e) { aviso('Não foi possível agendar: ' + e.message); }
        return;
      }
      if (!LN) { aviso('Guardado. As notificações ficam ativas na app instalada.'); return; }
      try {
        await LN.cancel({ notifications: [{ id: 1 }] });
        if (P.lembrete.on) {
          const perm = await LN.requestPermissions();
          if (perm.display !== 'granted') { aviso('Permissão de notificações recusada.'); return; }
          const [h, m] = P.lembrete.h.split(':').map(Number);
          await LN.schedule({ notifications: [{ id: 1, title: 'MedDesp Quiz', body: 'Desafio do dia: 20 questões + 30 min de leitura do tema.', schedule: { on: { hour: h, minute: m }, allowWhileIdle: true } }] });
          aviso(`Lembrete diário às ${P.lembrete.h}.`);
        } else aviso('Lembrete desativado.');
      } catch (e) { aviso('Não foi possível agendar: ' + e.message); }
    };
  }

  /* ---------- filtros ---------- */
  function filtro(campo) {
    const nomes = { regiao: 'região', estrutura: 'estrutura afetada', tipo: 'tipo de questão' };
    const cont = contar(campo), sel = new Set();
    $app.append(el(`<div><h1>Escolher ${nomes[campo]}</h1><p class="sub">Selecione uma ou mais opções (sessões de até 30 questões).</p></div>`));
    const chips = el('<div class="chips"></div>');
    Object.keys(cont).sort().forEach(k => {
      const c = el(`<button class="chip">${esc(campo === 'tipo' ? TIPOS[k] || k : k)}<span class="n">${cont[k]}</span></button>`);
      c.onclick = () => { sel.has(k) ? sel.delete(k) : sel.add(k); c.classList.toggle('on'); atualizar(); };
      chips.append(c);
    });
    $app.append(chips);
    const b = el('<button class="btn" disabled>Começar</button>');
    const atualizar = () => { const n = Q.filter(q => sel.has(q[campo])).length; b.disabled = !n; b.textContent = n ? `Começar (${Math.min(30, n)} de ${n})` : 'Começar'; };
    b.onclick = () => ir(quiz, baralhar(Q.filter(q => sel.has(q[campo]))).slice(0, 30), { titulo: [...sel].map(k => campo === 'tipo' ? TIPOS[k] || k : k).join(' · ') });
    $app.append(b);
  }

  /* ---------- motor do quiz ---------- */
  function quiz(lista, opt = {}) {
    if (!lista.length) { $app.append(el('<div class="vazio">Não há questões neste conjunto.</div>')); return; }
    const estado = opt._estado || (opt._estado = { i: 0, certas: 0, resp: [], fim: opt.tempo ? Date.now() + opt.tempo * 1000 : 0 });
    if (estado.i >= lista.length) return opt.depois ? opt.depois(estado) : resultado(lista, opt);
    const q = lista[estado.i];
    const ordem = baralhar(q.o.map((t, k) => ({ t, k })));
    const box = el(`<section>
      <div class="sub"><span>${esc(opt.titulo || 'Quiz')} · ${estado.i + 1}/${lista.length}</span>${estado.fim ? '<span class="timer" id="tmr"></span>' : ''}</div>
      <div class="barra"><i style="width:${100 * estado.i / lista.length}%"></i></div>
      <div class="cartao">
        <div class="meta"><span class="tag">${esc(q.regiao)}</span><span class="tag">${esc(q.estrutura)}</span><span class="tag t-${q.tipo}">${TIPOS[q.tipo] || q.tipo}</span></div>
        ${q.caso ? `<div class="caso"><b>Caso:</b> ${esc(q.caso)}</div>` : ''}
        <div class="imgq"></div>
        <p class="pergunta">${esc(q.p)}</p>
        <div class="ops ${q.oi ? 'ops-img' : ''}"></div><div class="fb"></div>
      </div></section>`);
    if (q.img) box.querySelector('.imgq').append(eco(q.img, false, false));
    const ops = box.querySelector('.ops');
    ordem.forEach((o, n) => {
      const b = q.oi ? el(`<button class="opcao opimg"><span class="l">${'ABCDE'[n]}</span></button>`) : el(`<button class="opcao"><span class="l">${'ABCDE'[n]}</span><span>${esc(o.t)}</span></button>`);
      if (q.oi) { const f = el('<img alt="">'); f.src = ECO.render(q.oi[o.k], false); b.append(f); }
      b.onclick = () => responder(o.k, b);
      ops.append(b);
    });
    $app.append(box);
    if (estado.ansAt === estado.i) { const n = ordem.findIndex(o => o.k === estado.ansK); responder(estado.ansK, ops.children[n], true); }
    if (estado.fim) {
      const tmr = box.querySelector('#tmr');
      const tick = () => {
        const s = Math.max(0, Math.round((estado.fim - Date.now()) / 1000));
        tmr.innerHTML = `${ic('clock', 16)} ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        if (s <= 0) { estado.i = lista.length; render(); }
      };
      tick(); const h = setInterval(tick, 1000); pararTimer = () => clearInterval(h);
    }
    function responder(k, botao, repetir) {
      const ok = k === q.c;
      ops.querySelectorAll('button').forEach((b, n) => { b.disabled = true; if (ordem[n].k === q.c) b.classList.add('certa'); });
      if (!ok) botao.classList.add('errada');
      if (!repetir) { registar(q.id, ok); if (ok) estado.certas++; estado.resp.push({ q, ok }); estado.ansAt = estado.i; estado.ansK = k; }
      if (q.img) { const w = box.querySelector('.imgq'); w.innerHTML = ''; w.append(eco(q.img, true)); }
      if (q.oi) ops.querySelectorAll('button').forEach((b, n) => { const im = ECO.IMG[q.oi[ordem[n].k]]; b.append(el(`<small class="optit">${esc(im.titulo)}</small>`)); });
      const fb = el(`<div class="feedback ${ok ? 'ok' : 'ko'}"><h3>${ic(ok ? 'circle-check' : 'circle-x', 20)} ${ok ? 'Correto!' : 'Incorreto'}</h3><p style="margin:0">${esc(q.e || '')}</p>
        <div class="mec"></div><div class="sup"></div><div class="tecbox"></div><div class="fonte">${ic('book', 14)} ${esc(q.f || '')}</div></div>`);
      const ME = (window.MEC_ESTRUTURA || {})[q.estrutura];
      if (q.m || (ME && ME.aguda !== '—')) fb.querySelector('.mec').append(el(`<div class="mecbox"><div class="secao" style="margin-top:0">${ic('activity', 16)} Mecanismo de lesão · ${esc(q.estrutura)}</div>
          ${q.m ? `<p><b>Neste caso:</b> ${esc(q.m)}</p>` : ''}
          ${ME && ME.aguda !== '—' ? `<p><b>Aguda:</b> ${esc(ME.aguda)}</p>${ME.sobrecarga !== '—' ? `<p><b>Sobrecarga:</b> ${esc(ME.sobrecarga)}</p>` : ''}` : ''}</div>`));
      const ES = (window.ECO_ESTRUTURA || {})[q.estrutura];
      if (q.d || q.ei || ES) {
        const sb = el(`<div class="supbox"><div class="secao" style="margin-top:0">${ic('microscope', 16)} Suporte diagnóstico</div>
          ${q.d ? `<p><b>Neste caso:</b> ${esc(q.d)}</p>` : ''}
          ${ES && ES.normal !== '—' ? `<p><b>Estrutura normal:</b> ${esc(ES.normal)}</p>` : ''}
          ${ES && ES.lesao !== '—' ? `<p><b>Quando lesionada:</b> ${esc(ES.lesao)}</p>` : ''}
          ${ES ? `<p><b>Imagiologia:</b> ${esc(ES.imagem)}</p>` : ''}<div class="par"></div></div>`);
        if (q.ei) { const par = sb.querySelector('.par'); q.ei.forEach((id, n) => { const w = el(`<div><div class="parlab">${n ? 'Lesionada' : 'Normal'}</div></div>`); w.append(eco(id, true)); par.append(w); }); }
        fb.querySelector('.sup').append(sb);
      }
      if (q.t && tecPorId[q.t]) {
        const t = tecPorId[q.t], tb = fb.querySelector('.tecbox');
        tb.append(el(`<div class="secao">${ic('clapperboard', 16)} Técnica: ${esc(t.nome)}</div>`), animacao(t));
        const ver = el('<button class="btn sec">Ver ficha completa da técnica</button>'); ver.onclick = () => ir(tecnica, t.id); tb.append(ver);
      }
      const lig = A3 && a3Ligar(q);
      if (lig) { const b = el(`<button class="btn sec a3link">${ic('box', 18)} Ver no Atlas 3D: ${esc(lig.nome.replace(/ \(.*\)$/, ''))}</button>`); b.onclick = () => ir(atlas3d, lig.reg, lig.id); fb.append(b); }
      const prox = el(`<button class="btn">${estado.i + 1 < lista.length ? `Seguinte ${ic('chevron-right', 18)}` : 'Ver resultado'}</button>`);
      prox.onclick = () => { estado.i++; render(); };
      fb.append(prox);
      box.querySelector('.fb').append(fb);
      if (!repetir) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function resultado(lista, opt) {
    const e = opt._estado, tot = e.resp.length, pct = tot ? Math.round(100 * e.certas / tot) : 0;
    if (!opt._contado) {
      opt._contado = 1; P.sessoes++; if (pct > P.melhor && tot >= 10) P.melhor = pct;
      if (opt.diario && P.dia[opt.diario]) { P.dia[opt.diario].feito = true; P.dia[opt.diario].certas = e.certas; }
      guardar();
    }
    const cor = pct >= 75 ? 'var(--certo)' : pct >= 50 ? 'var(--ouro)' : 'var(--errado)';
    const msg = pct >= 85 ? 'Excelente domínio!' : pct >= 70 ? 'Muito bom — reveja os pontos falhados.' : pct >= 50 ? 'No bom caminho. Use o atlas e a ecografia para consolidar.' : 'Vale a pena rever os capítulos indicados nas fontes.';
    $app.append(el(`<section class="cartao resultado"><h1>${esc(opt.titulo || 'Resultado')}</h1>
      <div class="anel" style="background:conic-gradient(${cor} ${pct * 3.6}deg,var(--linha) 0)"><div class="anel-in">${pct}%</div></div>
      <p><b>${e.certas}/${tot}</b> corretas${tot < lista.length ? ` (${lista.length - tot} sem resposta)` : ''}. ${msg}</p>
      ${opt.diario ? `<p class="sub">${ic('flame', 16)} Sequência: ${sequencia()} ${sequencia() === 1 ? 'dia' : 'dias'}. Agora, 30 min de leitura do tema.</p>` : ''}</section>`));
    if (opt.diario) { const b = el(`<button class="btn">${ic('book-open', 18)} Ir para a leitura de 30 min</button>`); b.onclick = () => ir(leitura); $app.append(b); }
    const porReg = {};
    e.resp.forEach(({ q, ok }) => { const r = porReg[q.regiao] || (porReg[q.regiao] = [0, 0]); r[1]++; if (ok) r[0]++; });
    if (Object.keys(porReg).length > 1) {
      const c = el('<div class="cartao"><div class="secao" style="margin-top:0">Desempenho por região</div></div>');
      Object.entries(porReg).forEach(([k, [a, n]]) => c.append(el(`<div class="linhaReg"><span>${esc(k)}</span><div class="barra"><i style="width:${100 * a / n}%"></i></div><b>${a}/${n}</b></div>`)));
      $app.append(c);
    }
    const falh = e.resp.filter(r => !r.ok);
    if (falh.length) {
      const c = el('<div class="cartao"><div class="secao" style="margin-top:0">Para rever</div><ul class="lista"></ul></div>');
      falh.forEach(({ q }) => c.querySelector('ul').append(el(`<li>${esc(q.caso ? q.caso + ' ' + q.p : q.p)}<br><small class="fonte">${ic('check', 14)} ${esc(q.oi ? ECO.IMG[q.oi[q.c]].titulo : q.o[q.c])}</small></li>`)));
      $app.append(c);
      const b = el('<button class="btn">Repetir só as falhadas</button>');
      b.onclick = () => ir(quiz, baralhar(falh.map(r => r.q)), { titulo: 'Repetir falhadas' });
      $app.append(b);
    }
    const ini = el('<button class="btn sec">Voltar ao início</button>'); ini.onclick = inicioLimpo; $app.append(ini);
  }

  /* ---------- ecografia ---------- */
  function ecografia() {
    const qs = Q.filter(q => q.tipo === 'imagem');
    $app.append(el(`<div><h1>Ecografia musculoesquelética</h1><p class="sub">Imagens esquemáticas em modo B: compare a estrutura normal com a lesionada. Toque em “Mostrar legendas”.</p></div>`));
    const b = el(`<button class="btn">${ic('target', 18)} Treinar: o que é patológico? (${Math.min(20, qs.length)} questões)</button>`);
    b.onclick = () => ir(quiz, baralhar(qs).slice(0, 20), { titulo: 'Ecografia: normal vs patológico' });
    $app.append(b);
    const grupos = {};
    Object.values(ECO.IMG).forEach(im => { const k = im.corte.split('·')[1].trim(); (grupos[k] = grupos[k] || []).push(im); });
    Object.entries(grupos).forEach(([k, ims]) => {
      $app.append(el(`<h2>${esc(k.charAt(0).toUpperCase() + k.slice(1))}</h2>`));
      const g = el('<div class="grelha2"></div>');
      ims.forEach(im => { const c = el(`<div class="cartao ecocard"><div class="meta"><span class="tag ${im.pat ? 't-diagnostico' : 't-tratamento'}">${im.pat ? 'Patológico' : 'Normal'}</span></div><b>${esc(im.titulo)}</b><p class="fonte">${esc(im.desc)}</p></div>`); c.insertBefore(eco(im.id, true), c.children[1]); g.append(c); });
      $app.append(g);
    });
  }

  /* ---------- Clase Taller ---------- */
  const resolverTarefa = (t) => {
    if (!t.startsWith('g:')) return qPorId[t];
    const [, nome, suf] = t.split(':'); const i = window.BASE.findIndex(b => b.n === nome);
    return i >= 0 ? qPorId['g' + i + '_' + suf] : null;
  };
  function talleres() {
    $app.append(el(`<div><h1>Clase Taller</h1><p class="sub">Inspirada na forma de ensino da escola médica cubana: aprender a resolver problemas reais em 4 etapas, individualmente ou em pequenos grupos (3–4 colegas).</p>
      <div class="etapas"><span>1 · Orientação</span><span>2 · Trabalho independente</span><span>3 · Discussão</span><span>4 · Conclusões</span></div></div>`));
    window.TALLERES.forEach(t => {
      const st = P.taller[t.id];
      const c = el(`<button class="modo largo"><span class="ic">${ic('graduation-cap', 24)}</span><b>${esc(t.titulo)}</b><small>${esc(t.regiao)} · ${t.tarefas.length} tarefas${st ? ` · último resultado ${st.certas}/${st.total}` : ''}</small></button>`);
      c.onclick = () => ir(tallerOrientacao, t.id); $app.append(c);
    });
  }
  function tallerOrientacao(id) {
    const t = window.TALLERES.find(x => x.id === id);
    const box = el(`<section><div class="etapa">Etapa 1 · Introdução e orientação</div><h1>${esc(t.titulo)}</h1>
      <div class="cartao"><div class="secao" style="margin-top:0">${ic('target', 16)} Objetivos</div><ul class="lista">${t.objetivos.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
      <div class="caso"><b>Situação-problema:</b> ${esc(t.situacao)}</div>
      <div class="cartao"><div class="secao" style="margin-top:0">${ic('info', 16)} Orientações</div><p>Resolva as tarefas individualmente ou em grupo. Antes de responder, discuta: <i>que mecanismo? que estrutura? que teste? que imagem? que conduta?</i> No fim haverá debate e conclusões.</p></div>
      <div class="tec"></div></section>`);
    if (t.tecnica && tecPorId[t.tecnica]) box.querySelector('.tec').append(el(`<div class="secao">${ic('clapperboard', 16)} Técnica a dominar: ${esc(tecPorId[t.tecnica].nome)}</div>`), animacao(tecPorId[t.tecnica]));
    $app.append(box);
    const b = el(`<button class="btn">${ic('play', 18)} Etapa 2 · Trabalho independente</button>`);
    const lista = t.tarefas.map(resolverTarefa).filter(Boolean);
    b.onclick = () => ir(quiz, lista, { titulo: 'Clase Taller · Etapa 2', depois: (est) => { pilha.pop(); ir(tallerDebate, id, est.certas, lista.length); } });
    $app.append(b);
  }
  function tallerDebate(id, certas, total) {
    const t = window.TALLERES.find(x => x.id === id), auto = {};
    $app.append(el(`<section><div class="etapa">Etapa 3 · Discussão e socialização</div><h1>Debate</h1><p class="sub">Responda em voz alta ou em grupo; depois compare com a resposta modelo e autoavalie-se.</p></section>`));
    t.debate.forEach((d, n) => {
      const c = el(`<div class="cartao"><p class="pergunta">${ic('message-square', 18)} ${esc(d.p)}</p><button class="btn sec">Ver resposta modelo</button><div class="modelo" hidden><p>${esc(d.r)}</p><div class="chips"><button class="chip" data-v="2">Respondi bem</button><button class="chip" data-v="1">Parcialmente</button><button class="chip" data-v="0">Não sabia</button></div></div></div>`);
      c.querySelector('.btn').onclick = (e) => { c.querySelector('.modelo').hidden = false; e.target.remove(); };
      c.querySelectorAll('.chip').forEach(ch => ch.onclick = () => { c.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); ch.classList.add('on'); auto[n] = +ch.dataset.v; });
      $app.append(c);
    });
    const b = el(`<button class="btn">${ic('chevron-right', 18)} Etapa 4 · Conclusões e avaliação</button>`);
    b.onclick = () => { pilha.pop(); ir(tallerConclusoes, id, certas, total, Object.values(auto)); };
    $app.append(b);
  }
  function tallerConclusoes(id, certas, total, auto) {
    const t = window.TALLERES.find(x => x.id === id);
    const pctT = Math.round(100 * certas / total), pctD = auto.length ? Math.round(100 * auto.reduce((a, b) => a + b, 0) / (2 * t.debate.length)) : 0;
    const nota = Math.round(0.7 * pctT + 0.3 * pctD);
    const qual = nota >= 90 ? 'Excelente (5)' : nota >= 75 ? 'Bem (4)' : nota >= 60 ? 'Regular (3)' : 'Insuficiente (2)';
    P.taller[id] = { certas, total, nota, data: hoje() }; guardar();
    $app.append(el(`<section><div class="etapa">Etapa 4 · Conclusões, avaliação e estudo independente</div><h1>${esc(t.titulo)}</h1>
      <div class="cartao resultado"><div class="anel" style="background:conic-gradient(var(--verde2) ${nota * 3.6}deg,var(--linha) 0)"><div class="anel-in">${nota}%</div></div>
      <p><b>${qual}</b> · tarefas ${certas}/${total} · autoavaliação do debate ${pctD}%</p></div>
      <div class="cartao"><div class="secao" style="margin-top:0">${ic('list-checks', 16)} Conclusões</div><ul class="lista">${t.conclusoes.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>
      <div class="cartao"><div class="secao" style="margin-top:0">${ic('book-open', 16)} Estudo independente</div><ul class="lista">${t.estudo.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div></section>`));
    const b = el(`<button class="btn sec">Voltar às Clases Taller</button>`); b.onclick = () => { pilha.pop(); render(); }; $app.append(b);
  }

  /* ---------- atlas de técnicas ---------- */
  function atlas() {
    $app.append(el(`<div><h1>Atlas de técnicas</h1><p class="sub">Animação, execução passo a passo, critério de positividade e acurácia.</p></div>`));
    [...new Set(TEC.map(t => t.regiao))].forEach(r => {
      $app.append(el(`<h2>${esc(r)}</h2>`));
      const g = el('<div class="grelha"></div>');
      TEC.filter(t => t.regiao === r).forEach(t => {
        const c = el(`<button class="tec"><div class="mini"></div><b>${esc(t.nome)}</b><small>${esc(t.alvo)}</small></button>`);
        c.querySelector('.mini').append(animacao(t, false)); c.onclick = () => ir(tecnica, t.id); g.append(c);
      });
      $app.append(g);
    });
  }
  function tecnica(id) {
    const t = tecPorId[id];
    const rel = Q.filter(q => q.t === id);
    const c = el(`<section><div class="meta"><span class="tag">${esc(t.regiao)}</span><span class="tag">${esc(t.estrutura)}</span></div>
      <h1>${esc(t.nome)}</h1><p class="sub">Avalia: ${esc(t.alvo)}</p><div class="av"></div>
      <div class="cartao">
        <div class="secao" style="margin-top:0">Posição</div><p>${esc(t.posicao)}</p>
        <div class="secao">Execução</div><ol class="lista">${t.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
        <div class="secao">Resultado positivo</div><p>${esc(t.positivo)}</p>
        <div class="secao">Acurácia diagnóstica</div><p>${esc(t.precisao)}</p>
        <div class="secao">${ic('lightbulb', 16)} Pérola clínica</div><p>${esc(t.dica)}</p>
        <div class="fonte">${ic('book', 14)} ${esc(t.fonte)}</div>
      </div></section>`);
    c.querySelector('.av').append(animacao(t)); $app.append(c);
    if (rel.length) { const b = el(`<button class="btn">Praticar ${Math.min(20, rel.length)} questões sobre esta técnica</button>`); b.onclick = () => ir(quiz, baralhar(rel).slice(0, 20), { titulo: t.nome }); $app.append(b); }
  }

  /* ---------- história clínica e exame objetivo ---------- */
  function hceoLista() {
    $app.append(el(`<div><h1>HC e exame objetivo</h1><p class="sub">${window.HCEO.length} regiões. A pesquisa também procura dentro do texto (ex.: Lachman, Ottawa, Doha).</p><input class="pesquisa" type="search" placeholder="Procurar região, teste ou sinal" aria-label="Procurar"></div>`));
    const g = el('<div class="grelha"></div>'); $app.append(g);
    const texto = (h) => (h.nome || h.name) + ' ' + (h.hc + h.eo + (h.extra || '')).replace(/<[^>]+>/g, ' ');
    const pintar = (q) => {
      g.innerHTML = '';
      window.HCEO.filter(h => !q || texto(h).toLowerCase().includes(q)).forEach(h => {
        const b = el(`<button class="modo" data-hc="${h.id}"><b>${esc(h.name)}</b><small>${h.hc ? 'História clínica · Exame' : 'Exame objetivo'}${h.extra ? ' · Protocolo' : ''}</small></button>`);
        b.onclick = () => ir(hceoRegiao, h.id); g.append(b);
      });
      if (!g.children.length) g.append(el('<p class="vazio">Nada encontrado.</p>'));
    };
    $app.querySelector('.pesquisa').oninput = (e) => pintar(e.target.value.trim().toLowerCase());
    pintar('');
  }
  function hceoRegiao(id) {
    const h = window.HCEO.find(x => x.id === id);
    const abas = [['hc', 'História clínica'], ['eo', 'Exame objetivo'], ['extra', 'Protocolo detalhado']].filter(a => h[a[0]]);
    $app.append(el(`<div><h1>${esc(h.name)}</h1></div>`));
    const chips = el('<div class="chips"></div>'), corpo = el('<article class="cartao doc"></article>');
    const mostrar = (k) => { corpo.innerHTML = h[k]; chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.k === k)); };
    abas.forEach(([k, n]) => { const c = el(`<button class="chip" data-k="${k}">${n}</button>`); c.onclick = () => mostrar(k); chips.append(c); });
    $app.append(chips, corpo); mostrar(abas[0][0]);
    const rel = Q.filter(q => q.regiao === h.regiao);
    if (rel.length) { const b = el(`<button class="btn">Praticar questões: ${esc(h.regiao)}</button>`); b.onclick = () => ir(quiz, baralhar(rel).slice(0, 20), { titulo: h.regiao }); $app.append(b); }
  }

  /* ---------- Atlas 3D ---------- */
  const A3 = window.ATLAS3D;
  const a3Est = (reg, id) => A3.REGIOES[reg].E.find(e => e.id === id);
  /* liga uma questão à estrutura 3D mais provável (técnica associada > palavras-chave na resposta certa > enunciado > explicação) */
  const a3Norm = (t) => ' ' + (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.ºª-]+/g, ' ') + ' ';
  function a3Ligar(q) {
    let best = null;
    const tr = a3Norm(q.o[q.c]), tp = a3Norm((q.caso || '') + ' ' + q.p), te = a3Norm(q.e);
    Object.entries(A3.REGIOES).forEach(([rk, R]) => {
      if (!R.regioesQ.includes(q.regiao)) return;
      R.E.forEach(e => {
        let s = e.tec && q.t === e.tec ? 60 : 0;
        e.kw.forEach(k => {
          let kk = a3Norm(k); const n = kk.trim().length;
          if (n < 3 && !/[0-9]/.test(kk)) return;
          if (n >= 7 && /[oa] $/.test(kk)) kk = kk.slice(0, -2); // rotuliano ~ rotuliana
          const w = kk.trim().length; if (tr.includes(kk)) s += 4 * w; if (tp.includes(kk)) s += 2 * w; if (te.includes(kk)) s += w;
        });
        if (s >= 12 && (!best || s > best.s)) best = { s, reg: rk, id: e.id, nome: e.nome };
      });
    });
    return best;
  }
  const a3Questoes = (reg, e) => Q.filter(q => A3.REGIOES[reg].regioesQ.includes(q.regiao) && e.kw.some(k => ((q.caso || '') + ' ' + q.p + ' ' + (q.e || '')).toLowerCase().includes(k.toLowerCase())));
  function a3Viewer(caixa, reg, opt, pronto) {
    caixa.innerHTML = '<p class="fonte a3d-carregar">A carregar o modelo 3D…</p>';
    A3.carregar(reg, (err) => {
      if (!caixa.isConnected) return;
      caixa.innerHTML = '';
      let v = null;
      try { if (err) throw err; v = A3.criar(caixa, reg, opt); } catch (e) { caixa.innerHTML = `<p class="fonte" style="padding:16px">Não foi possível abrir o modelo 3D: ${esc(e.message)}</p>`; }
      if (v) { pararTimer = () => v.destruir(); window.__a3d = v; pronto(v); } // __a3d: usado pelos testes
    });
  }
  function a3Barra(v, reg) {
    const R = A3.REGIOES[reg], bar = el(`<div class="a3d-barra"></div>`);
    const vs = el(`<div class="chips mini"></div>`);
    Object.entries(R.vistas).forEach(([k, x]) => { const c = el(`<button class="chip">${esc(x.nome)}</button>`); c.onclick = () => { v.vista(k); bar.querySelectorAll('.cam').forEach(b => b.classList.add('on')); }; vs.append(c); });
    const cs = el(`<div class="chips mini"></div>`);
    Object.entries(R.camadas).forEach(([k, n]) => { const c = el(`<button class="chip on cam">${ic('layers', 14)} ${esc(n)}</button>`); c.onclick = () => { c.classList.toggle('on'); v.camada(k, c.classList.contains('on')); }; cs.append(c); });
    const tudo = el(`<button class="chip">${ic('eye', 14)} Mostrar tudo</button>`); tudo.onclick = () => { v.mostrarTudo(); bar.querySelectorAll('.cam').forEach(b => b.classList.add('on')); }; cs.append(tudo);
    bar.append(vs, cs); return bar;
  }
  function atlas3dRegioes() {
    $app.append(el(`<div><h1>Atlas 3D</h1><p class="sub">Ossos, discos e músculos reais (BodyParts3D) com ligamentos, meniscos, lábruns e nervos desenhados sobre eles. Membros do lado direito.</p></div>`));
    Object.entries(A3.REGIOES).forEach(([k, R]) => {
      const st = (P.a3d && P.a3d[k]) || null;
      const c = el(`<button class="modo largo"><span class="ic">${ic('box', 24)}</span><b>${esc(R.nome)}</b><small>${R.E.length} estruturas · ${R.CASOS.length} casos de localização${st ? ` · melhor quiz ${st.melhor}/10` : ''}</small></button>`);
      c.onclick = () => ir(atlas3d, k); $app.append(c);
    });
    const b = el(`<button class="btn">${ic('target', 18)} Quiz 3D misto (10 casos de todas as regiões)</button>`); b.onclick = () => ir(quiz3d, null); $app.append(b);
  }
  function atlas3d(reg, selInicial) {
    const R = A3.REGIOES[reg];
    $app.append(el(`<div><h1>Atlas 3D · ${esc(R.nome)}</h1><p class="sub">Arraste para rodar, dois dedos para zoom, toque numa estrutura para a identificar.</p></div>`));
    const caixa = el('<div class="a3d"></div>'), info = el('<div class="cartao a3d-info"></div>');
    $app.append(caixa);
    a3Viewer(caixa, reg, { aoTocar: (id) => mostrar(id) }, (v) => {
      const leg = el(`<button class="chip">${ic('book', 14)} Legendas</button>`);
      leg.onclick = () => { leg.classList.toggle('on'); v.legendas(leg.classList.contains('on')); };
      const bar = a3Barra(v, reg); bar.lastElementChild.append(leg);
      window.__a3dMostrar = mostrar; // usado pelos testes
      caixa.after(bar, info); mostrar(selInicial && a3Est(reg, selInicial) ? selInicial : null);
      const b = el(`<button class="btn">${ic('target', 18)} Quiz 3D · ${esc(R.nome)} (10)</button>`); b.onclick = () => ir(quiz3d, reg); info.after(b);
    });
    function mostrar(id) {
      const v = window.__a3d; if (!v) return;
      v.selecionar(id);
      if (!id) { info.innerHTML = `<p class="fonte" style="margin:0">${ic('info', 14)} Toque numa estrutura. Use as camadas para “dissecar”: desligue os ossos ou os músculos para ver as estruturas profundas.</p>`; return; }
      const e = a3Est(reg, id), rel = a3Questoes(reg, e), t = e.tec && tecPorId[e.tec];
      info.innerHTML = `<div class="meta"><span class="tag">${esc(R.camadas[e.camada])}</span>${e.esq ? '<span class="tag">esquemático</span>' : ''}</div><h3 style="margin:4px 0 6px">${esc(e.nome)}</h3>
        <p><b>Anatomia e função:</b> ${esc(e.desc)}</p><p><b>Lesão / mecanismo:</b> ${esc(e.lesao)}</p>
        <div class="chips mini"><button class="chip" data-a="o">${ic('eye-off', 14)} Ocultar</button><button class="chip" data-a="i">${ic('target', 14)} Isolar</button>
        ${t ? `<button class="chip" data-a="t">${ic('clapperboard', 14)} ${esc(t.nome)}</button>` : ''}</div>`;
      info.querySelector('[data-a=o]').onclick = () => { v.ocultar(id); mostrar(null); };
      info.querySelector('[data-a=i]').onclick = () => v.isolar(id);
      if (t) info.querySelector('[data-a=t]').onclick = () => ir(tecnica, t.id);
      if (window.DERMATOMOS && window.DERMATOMOS.DERM[id]) info.append(el(window.DERMATOMOS.cartao(id)));
      if (rel.length) { const b = el(`<button class="btn sec">Praticar ${Math.min(20, rel.length)} questões sobre esta estrutura</button>`); b.onclick = () => ir(quiz, baralhar(rel).slice(0, 20), { titulo: e.nome }); info.append(b); }
    }
  }
  function quiz3d(reg) {
    // reg = null → misto: 10 casos de todas as regiões, mudando o modelo quando necessário
    const regs = reg ? [reg] : Object.keys(A3.REGIOES);
    let lista;
    if (reg) {
      const R = A3.REGIOES[reg], casos = baralhar(R.CASOS).slice(0, 7).map(c => ({ ...c, reg }));
      const usados = new Set(casos.map(c => c.alvo));
      baralhar(R.E.filter(e => !usados.has(e.id))).slice(0, 3).forEach(e => casos.push({ p: `Localize no modelo: ${e.nome}.`, alvo: e.id, reg }));
      lista = baralhar(casos);
    } else lista = baralhar(regs.flatMap(k => A3.REGIOES[k].CASOS.map(c => ({ ...c, reg: k })))).slice(0, 10).sort((a, b) => regs.indexOf(a.reg) - regs.indexOf(b.reg));
    let i = 0, certas = 0, respondido = false, v = null, regAtual = null;
    const topo = el(`<div><div class="sub"><span>Quiz 3D · <b id="q3n"></b></span></div><div class="barra"><i id="q3b"></i></div><div class="caso" id="q3p"></div></div>`);
    const caixa = el('<div class="a3d"></div>'), barra = el('<div></div>'), fb = el('<div></div>');
    $app.append(topo, caixa, barra, fb);
    function mostrarQ() {
      const c = lista[i];
      respondido = false; fb.innerHTML = '';
      topo.querySelector('#q3n').textContent = `${A3.REGIOES[c.reg].nome} · ${i + 1}/${lista.length}`; topo.querySelector('#q3b').style.width = (100 * i / lista.length) + '%';
      topo.querySelector('#q3p').textContent = c.p;
      fb.append(el(`<p class="fonte">${ic('info', 14)} Toque na estrutura no modelo. Estruturas profundas: rode o modelo ou desligue camadas.</p>`));
      if (c.reg !== regAtual) {
        if (v) { v.destruir(); v = null; }
        regAtual = c.reg; barra.innerHTML = '';
        a3Viewer(caixa, c.reg, { aoTocar: (id) => responder(id) }, (nv) => { v = nv; barra.append(a3Barra(v, c.reg)); });
      } else { v.limparMarcas(); v.selecionar(null); v.mostrarTudo(); }
    }
    function responder(id) {
      if (respondido || !id) return;
      const c = lista[i], ok = id === c.alvo, e = a3Est(c.reg, c.alvo);
      respondido = true; if (ok) certas++;
      v.marcar(c.alvo, 'ok'); if (!ok) v.marcar(id, 'ko');
      fb.innerHTML = '';
      const f = el(`<div class="feedback ${ok ? 'ok' : 'ko'}"><h3>${ic(ok ? 'circle-check' : 'circle-x', 20)} ${ok ? 'Correto!' : `Incorreto — tocou em: ${esc(a3Est(c.reg, id).nome)}`}</h3>
        <p><b>${esc(e.nome)}.</b> ${esc(e.desc)}</p><p><b>Mecanismo:</b> ${esc(e.lesao)}</p></div>`);
      if (!ok) { const vr = el(`<button class="btn sec">${ic('target', 18)} Ver a resposta isolada</button>`); vr.onclick = () => { v.isolar(c.alvo); v.selecionar(c.alvo); }; f.append(vr); }
      const prox = el(`<button class="btn">${i + 1 < lista.length ? `Seguinte ${ic('chevron-right', 18)}` : 'Ver resultado'}</button>`);
      prox.onclick = () => { i++; if (i < lista.length) { mostrarQ(); window.scrollTo(0, 0); } else fimQ(); };
      f.append(prox); fb.append(f); f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function fimQ() {
      const k = reg || 'misto';
      P.a3d = (P.a3d && typeof P.a3d.sessoes !== 'number') ? P.a3d : {};
      const s = P.a3d[k] || (P.a3d[k] = { sessoes: 0, melhor: 0 }); s.sessoes++; s.melhor = Math.max(s.melhor, certas); guardar();
      pilha.pop();
      ir(() => {
        const pct = Math.round(100 * certas / lista.length), cor = pct >= 75 ? 'var(--certo)' : pct >= 50 ? 'var(--ouro)' : 'var(--errado)';
        $app.append(el(`<section class="cartao resultado"><h1>Quiz 3D${reg ? ' · ' + esc(A3.REGIOES[reg].nome) : ' misto'}</h1><div class="anel" style="background:conic-gradient(${cor} ${pct * 3.6}deg,var(--linha) 0)"><div class="anel-in">${pct}%</div></div>
          <p><b>${certas}/${lista.length}</b> estruturas localizadas · melhor resultado ${s.melhor}/${lista.length}</p></section>`));
        const r = el(`<button class="btn">${ic('rotate-ccw', 18)} Novo quiz 3D</button>`); r.onclick = () => { pilha.pop(); ir(quiz3d, reg); };
        const a = el(`<button class="btn sec">Voltar ao atlas 3D</button>`); a.onclick = () => { pilha.pop(); render(); };
        $app.append(r, a);
      });
    }
    pararTimer = () => v && v.destruir();
    mostrarQ();
  }

  /* ---------- exportar/importar progresso (para mudar de telemóvel ou de computador) ---------- */
  const PREFIXO = 'MEDDESP1:';
  function codigoProgresso() { return PREFIXO + btoa(unescape(encodeURIComponent(JSON.stringify(P)))); }
  function lerCodigo(txt) {
    let t = String(txt || '').trim().replace(/\s+/g, '');
    if (t.startsWith(PREFIXO)) t = t.slice(PREFIXO.length);
    const o = t.startsWith('{') ? JSON.parse(t) : JSON.parse(decodeURIComponent(escape(atob(t))));
    if (!o || typeof o !== 'object' || typeof o.r !== 'object') throw new Error('formato');
    return o;
  }
  function copiaSeguranca() {
    const n = Object.keys(P.r).length, cod = codigoProgresso();
    const c = el(`<section class="cartao"><h1>Exportar/importar progresso</h1>
      <p class="sub">O progresso fica guardado só neste dispositivo. Para o levar para outro telemóvel ou para o computador, copie o código e guarde-o (por exemplo numa nota ou num e-mail para si); no outro dispositivo, cole-o em “Importar”.</p>
      <h2>Exportar</h2><p class="fonte">${n} questões respondidas · ${Object.keys(P.dia || {}).length} dias de estudo registados</p>
      <textarea id="txtExp" class="copia" readonly rows="5"></textarea>
      <button class="btn" id="btnCopiar">Copiar código</button>
      <h2>Importar</h2><p class="fonte">Substitui o progresso deste dispositivo pelo do código colado.</p>
      <textarea id="txtImp" class="copia" rows="5" placeholder="Cole aqui o código (começa por MEDDESP1:)"></textarea>
      <button class="btn sec" id="btnImportar">Importar progresso</button></section>`);
    const exp = c.querySelector('#txtExp'); exp.value = cod;
    c.querySelector('#btnCopiar').onclick = async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(cod); ok = true; } catch (e) {}
      if (!ok) { try { exp.focus(); exp.select(); ok = document.execCommand('copy'); } catch (e) {} }
      aviso(ok ? 'Código copiado.' : 'Selecione o texto e copie-o manualmente.');
    };
    c.querySelector('#btnImportar').onclick = () => {
      let o; try { o = lerCodigo(c.querySelector('#txtImp').value); } catch (e) { aviso('Código inválido — confirme que o copiou completo.'); return; }
      if (!confirm(`Substituir o progresso atual (${n} questões) pelo importado (${Object.keys(o.r).length} questões)?`)) return;
      P = Object.assign({ r: {}, sessoes: 0, melhor: 0, dia: {}, lembrete: { on: false, h: '07:00' }, taller: {} }, o);
      guardar(); aviso('Progresso importado.'); inicioLimpo();
    };
    $app.append(c);
  }
  window.__progresso = { codigoProgresso, lerCodigo }; // usado pelos testes

  function fontes() {
    $app.append(el(`<section class="cartao"><h1>Fontes e créditos</h1>
      <p>Conteúdo original elaborado para estudo (${Q.length} questões: ${Q.length - (window.QUESTOES_GERADAS || []).length} redigidas uma a uma e ${(window.QUESTOES_GERADAS || []).length} geradas a partir de uma base de conhecimento de ${window.BASE.length} lesões, ${TEC.length} técnicas e ${Object.keys(ECO.IMG).length} imagens).</p>
      <ul class="lista">
        <li>Brukner P, Khan K, et al. <i>Brukner & Khan's Clinical Sports Medicine</i>, 5.ª ed., Vol. 1 e 2.</li>
        <li>Magee DJ. <i>Avaliação Musculoesquelética</i>, 5.ª ed. Manole.</li>
        <li>Iriarte Posse Í, Pedret Carballido C. <i>Ecografía Musculoesquelética. Exploración anatómica y patológica</i>.</li>
        <li>Consensos: PEACE & LOVE (2020); Concussão — Amesterdão 2022; IOC REDs (2023); Doha (2015); Warwick (2016); BAMIC (2014); entorse do tornozelo (2018); ECG do atleta (2017); ESC (2020); ACSM golpe de calor (2023); OMS (2020); NICE NG59.</li>
      </ul>
      <p class="fonte">As imagens ecográficas são esquemas didáticos desenhados por código, não imagens reais de doentes. Ícones: Lucide (licença ISC). Gráficos 3D: three.js r158 (licença MIT). Ossos e músculos do Atlas 3D derivados de BodyParts3D, © 2008 Life Science Integrated Database Center, licença CC BY-SA 2.1 Japão (recortados e simplificados); ligamentos, meniscos, lábruns, nervos e TFCC são esquemas desenhados por código. Valores de Sn/Sp aproximados. Ferramenta educativa — não substitui o juízo clínico.</p>
    </section>`));
  }

  try { if (window.desktop && !(CAP && CAP.LocalNotifications)) window.desktop.setLembrete(P.lembrete); } catch (e) {}
  ir(inicio);
})();
