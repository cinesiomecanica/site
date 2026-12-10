/* ============ Motor das aulas da Cinesiomecânica ============
   Cada aula define, antes de carregar este arquivo: META, F (fontes), PASSOS e ILL (ilustrações).
   O modelo 3D é o próprio atlas, aberto num quadro e comandado por window.__cm.
   Os textos dos desvios e as listas de músculos vêm do dados.json do atlas. */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CORES = { enc: 'var(--enc)', alo: 'var(--alo)', ten: 'var(--ten)' };
const ROT = { enc: 'Encurtados', alo: 'Alongados ou enfraquecidos', ten: 'Tensionados' };
const CHAVE = 'cm-aula-' + META.id;

const fontes = (...k) => `<div class="fontes">Fontes: ${k.map(x => F[x]).join(' · ')}</div>`;
const cot = (ico, t, rot = 'No dia a dia') => `<div class="cot-box"><div class="ico">${ico}</div><p><small>${rot}</small>${t}</p></div>`;
const exemplo = (ico, t) => cot(ico, t, 'Exemplo');
const quiz = (q, ops, certa, exp) => `<div class="quiz" data-certa="${certa}"><div class="q"><small>Teste rápido</small>${q}</div>${ops.map((o, i) => `<button type="button" data-i="${i}">${o}</button>`).join('')}<div class="exp">${exp}</div></div>`;
/* botões que trocam a cena do palco: [rótulo, cena]. Cena de desvio preenche o bloco #blocoD. */
const cenas = (lista, bloco = 'mini') => `<div class="seg cenas" data-bloco="${bloco}">${lista.map(([r, c], i) => `<button type="button" class="${i ? '' : 'on'}" data-cena='${JSON.stringify(c)}'>${r}</button>`).join('')}</div>`;

let DADOS = null, cm = null, win = null, passo = 0, ficha = 0, cenaAtual = null;
const desvio = id => DADOS.posturas.lista.find(d => d.id === id);
const nomePt = b => { const E = DADOS.e, n = Object.keys(E).find(k => E[k].b === b && E[k].c === 'musculos'); return n ? E[n].n : b; };
const legenda = d => `<div class="leg">${['enc', 'alo', 'ten'].filter(g => d[g].length).map(g => `<div style="--c:${CORES[g]}"><b>${ROT[g]}</b>${d[g].map(b => esc(nomePt(b))).join(' · ')}</div>`).join('')}</div>`;
const controle = () => `<div class="ctl"><div class="ctl-t"><span>Grau do desvio</span><output id="kOut">0%</output></div>
  <input id="kS" type="range" min="0" max="100" value="0" aria-label="Grau do desvio">
  <div class="seg"><button type="button" data-k="0">Alinhado</button><button type="button" data-k="1">Desvio</button></div>
  <div id="leit"></div></div>`;
function blocoDesvio(id) {
  const d = desvio(id);
  return `<h2>${esc(d.nome)}</h2><p>${esc(d.desc)}</p>${controle()}
    <div class="destaque ciano"><b>O que o fio de prumo mostra:</b> ${esc(d.prumo)}</div>
    <h2>Músculos coloridos no modelo</h2>${legenda(d)}
    <h2>De onde costuma vir</h2><p>${esc(d.causas)}</p>`;
}
function blocoMini(id) {
  const d = desvio(id);
  return `<div class="mini"><h2>${esc(d.nome)}</h2><p>${esc(d.desc)}</p>${controle()}
    <p><b>Como aparece na avaliação:</b> ${esc(d.prumo)}</p><p><b>Como confirmar:</b> ${esc(d.avaliar)}</p></div>`;
}

/* ---------- glossário: marca os termos no texto, abre a explicação e lista o vocabulário do passo ---------- */
const G_RE = Object.keys(GLOSS).filter(k => !(GLOSS[k].so && !GLOSS[k].so.includes(META.id)) && !(META.semTermos || []).includes(k)).map(k => [k, new RegExp('(?<![\\p{L}\\p{N}])(?:' + ((META.padroes || {})[k] || GLOSS[k].p) + ')(?![\\p{L}\\p{N}])', 'iu')]);
const G_FORA = 'h1,button,a,.termo,.fontes,.tag,th,summary,.msg,.vocab,svg,output,small,label,input';
function marcarTermos(raiz, semLista) {
  const vistos = new Set(), nos = [], w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode; if (n.nodeValue.trim().length > 2 && !n.parentElement.closest(G_FORA)) nos.push(n); }
  for (let no of nos) {
    for (let guarda = 0; guarda < 40; guarda++) {
      const s = no.nodeValue; let melhor = null;
      for (const [k, re] of G_RE) { if (vistos.has(k)) continue; const m = re.exec(s); if (m && (!melhor || m.index < melhor.i || (m.index === melhor.i && m[0].length > melhor.t.length))) melhor = { k, i: m.index, t: m[0] }; }
      if (!melhor) break;
      vistos.add(melhor.k);
      const depois = no.splitText(melhor.i), resto = depois.splitText(melhor.t.length), sp = document.createElement('span');
      sp.className = 'termo'; sp.dataset.g = melhor.k; sp.tabIndex = 0; sp.setAttribute('role', 'button'); sp.textContent = melhor.t;
      depois.replaceWith(sp); no = resto;
    }
  }
  if (semLista || !vistos.size) return;
  const ks = [...vistos].sort((a, c) => GLOSS[a].t.localeCompare(GLOSS[c].t, 'pt'));
  const box = document.createElement('details'); box.className = 'vocab';
  box.innerHTML = `<summary>Vocabulário deste passo <i>${ks.length} ${ks.length > 1 ? 'termos' : 'termo'}</i></summary><dl>${ks.map(k => `<dt>${esc(GLOSS[k].t)}</dt><dd>${esc(GLOSS[k].d)}${GLOSS[k].ex ? `<em>${esc(GLOSS[k].ex)}</em>` : ''}</dd>`).join('')}</dl>`;
  const f = raiz.querySelector('.fontes'); if (f) f.before(box); else raiz.appendChild(box);
}
const cartaoTermo = k => { const g = GLOSS[k]; return `<small>${esc(GRUPOS[g.g])}</small><b>${esc(g.t)}</b><p>${esc(g.d)}</p>${g.ex ? `<p class="ex"><i>Na prática:</i> ${esc(g.ex)}</p>` : ''}${g.de ? `<p class="de">${esc(g.de)}</p>` : ''}`; };
function abrirTermo(el) {
  const pop = $('gPop'); pop.innerHTML = cartaoTermo(el.dataset.g) + '<button type="button" class="x" aria-label="Fechar">✕</button>'; pop.classList.add('on');
  document.querySelectorAll('.termo.on').forEach(x => x.classList.remove('on')); el.classList.add('on');
  if (innerWidth <= 900) { pop.style.left = '10px'; pop.style.right = '10px'; pop.style.top = 'auto'; pop.style.bottom = '74px'; pop.style.width = 'auto'; return; }
  const r = el.getBoundingClientRect(), L = 360; pop.style.width = L + 'px'; pop.style.right = 'auto'; pop.style.bottom = 'auto';
  pop.style.left = Math.max(12, Math.min(innerWidth - L - 12, r.left + r.width / 2 - L / 2)) + 'px';
  const h = pop.offsetHeight; pop.style.top = (r.bottom + h + 14 < innerHeight ? r.bottom + 8 : Math.max(12, r.top - h - 8)) + 'px';
}
function fecharTermo() { const p = $('gPop'); if (p) p.classList.remove('on'); document.querySelectorAll('.termo.on').forEach(x => x.classList.remove('on')); }
function abrirGlossario(filtro) {
  const g = $('gTudo'), q = (filtro || '').toLowerCase();
  const itens = Object.keys(GLOSS).filter(k => !q || (GLOSS[k].t + ' ' + GLOSS[k].d).toLowerCase().includes(q));
  $('gLista').innerHTML = Object.keys(GRUPOS).map(gr => { const ks = itens.filter(k => GLOSS[k].g === gr).sort((a, c) => GLOSS[a].t.localeCompare(GLOSS[c].t, 'pt')); return ks.length ? `<h3>${GRUPOS[gr]}</h3><dl>${ks.map(k => `<dt>${esc(GLOSS[k].t)}</dt><dd>${esc(GLOSS[k].d)}${GLOSS[k].ex ? `<em>${esc(GLOSS[k].ex)}</em>` : ''}</dd>`).join('')}</dl>` : ''; }).join('') || '<p>Nenhum termo encontrado.</p>';
  g.classList.add('on');
}
document.addEventListener('click', e => {
  const t = e.target.closest('.termo'); if (t) { e.stopPropagation(); if (t.classList.contains('on')) fecharTermo(); else abrirTermo(t); return; }
  if (e.target.closest('#bGloss')) { fecharTermo(); $('gBusca').value = ''; abrirGlossario(''); $('gBusca').focus(); return; }
  if (e.target.closest('#gFechar') || e.target.id === 'gTudo') { $('gTudo').classList.remove('on'); return; }
  if (!e.target.closest('#gPop') || e.target.closest('#gPop .x')) fecharTermo();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { fecharTermo(); $('gTudo').classList.remove('on'); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('termo')) { e.preventDefault(); abrirTermo(e.target); }
});
document.body.insertAdjacentHTML('beforeend', `<div id="gPop" role="dialog" aria-label="Explicação do termo"></div>
  <div id="gTudo" role="dialog" aria-label="Glossário"><div class="gCx"><div class="gTopo"><b>Glossário</b><input id="gBusca" type="search" placeholder="Buscar termo…" aria-label="Buscar termo"><button type="button" id="gFechar" aria-label="Fechar">✕</button></div><div id="gLista"></div></div></div>`);
$('gBusca').addEventListener('input', e => abrirGlossario(e.target.value));
$('cont').insertAdjacentHTML('beforebegin', '<button type="button" id="bGloss" title="Glossário">Aa <span>Glossário</span></button>');
$('texto').addEventListener('scroll', fecharTermo, { passive: true });

/* ---------- quadro do atlas ---------- */
const fr = $('atlas'), palco = $('palco');
function ajustarQuadro() {   // o atlas enquadra o corpo numa "área livre"; o quadro é dimensionado para essa área coincidir com o palco
  const w = palco.clientWidth, h = palco.clientHeight;
  if (w + 430 >= 900) { fr.style.width = (w + 430) + 'px'; fr.style.height = (h + 128) + 'px'; fr.style.top = '-64px'; }
  else { fr.style.width = w + 'px'; fr.style.height = (2 * (h + 206)) + 'px'; fr.style.top = '-140px'; }
}
function esperarAtlas() {
  return new Promise((ok, erro) => { const t0 = Date.now(); const id = setInterval(() => {
    try { const w = fr.contentWindow; if (w && w.__cm && w.__cm.POSE) { clearInterval(id); ok(w); } } catch (e) { clearInterval(id); erro(e); }
    if (Date.now() - t0 > 180000) { clearInterval(id); erro(new Error('tempo esgotado')); } }, 250); });
}
function limparInterface(w) {
  const st = w.document.createElement('style');
  st.textContent = 'header.top,#camadas,#ferr,#movbar,#dica,#painel,#tabbar,.cred,#versao,#sug,#toast,#carga,#zoomBox,#aulaBar,#laser{display:none!important}';
  w.document.head.appendChild(st);
}
function lerLeitura() {
  if (!cm) return; const L = cm.POSE.S.leit; if (!L) return;
  const linhas = [...(L.lat || []), ...(L.post || []), ...(L.par || [])];
  const el = $('leit'); if (el) el.innerHTML = linhas.length ? `<table class="leit">${linhas.map(r => `<tr><td>${r.n}</td><td style="color:${r.c}">${r.t}</td></tr>`).join('')}</table>` : '';
  const q = $('qVal'); if (q && L.q && L.q.d) q.textContent = Math.round(L.q.d.a) + '°';
  const dv = $('difVal'); if (dv) { const r = linhas.find(x => /crista/i.test(x.n)); dv.textContent = r ? r.t : 'niveladas'; }
}
/* Escoliose: a ficha do atlas descreve a curva torácica convexa à DIREITA. Em versões do atlas em que a pose curva
   para a esquerda, a aula aplica a pose espelhada. O lado é medido na hora (leitura de T7 no fio de prumo), então
   funciona tanto com o atlas antigo quanto com o corrigido. */
const ESPELHO = {};
function medirLado(id) {
  if (id !== 'escoliose' || ESPELHO[id]) return;
  try { cm.POSE.parar(); cm.POSE.aplicar(1, false);
    const r = (cm.POSE.S.leit.post || []).find(x => x.n === 'T7');
    ESPELHO[id] = r && /esquerda/.test(r.t) ? -1 : 1; cm.POSE.aplicar(0, false);
  } catch (e) { ESPELHO[id] = 1; }
}
const sinalCena = () => (cenaAtual && cenaAtual.t === 'desvio' && ESPELHO[cenaAtual.id]) || 1;
function ligarControle() {
  const s = $('kS'); if (!s || !cm) return; const sg = sinalCena();
  cm.POSE.S.aoMudar = k => { const o = $('kOut'), sl = $('kS'); if (!o || !sl) return; const a = Math.abs(k); o.textContent = Math.round(a * 100) + '%'; if (document.activeElement !== sl) sl.value = Math.round(a * 100); lerLeitura(); };
  s.oninput = () => { cm.POSE.parar(); cm.POSE.aplicar(sg * s.value / 100, false); };
  s.onchange = () => cm.POSE.aplicar(sg * s.value / 100, true);
  s.closest('.ctl').querySelectorAll('[data-k]').forEach(b => b.onclick = () => cm.POSE.animar(sg * +b.dataset.k));
}
/* controles da marcha dentro do texto da aula: #mfS (momento do ciclo), #mfPlay, #mfPause, #fasesSeg (botões das fases).
   A aula que usa a cena de marcha define FASES = [[id, nome, início %, fim %, tipo de apoio, descrição, o que procurar], ...]. */
function ligarMarcha() {
  if (!cm) return; const P = cm.POSE, FS = typeof FASES !== 'undefined' ? FASES : [];
  const faseEm = t => FS.find(f => t >= f[2] && t < f[3]) || FS[FS.length - 1];
  const txt = t => {
    const f = faseEm(t); if (!f) return;
    const m = $('mfTxt'); if (m) m.innerHTML = `<p><b>${esc(f[1])}</b> · ${f[2]}% a ${f[3]}% · ${esc(f[4])}</p>`;
    const d = $('faseTxt'); if (d) d.innerHTML = `<b>${esc(f[1])}</b> (${f[2]}% a ${f[3]}% do ciclo · ${esc(f[4])}). ${esc(f[5])}<br><b>O que procurar:</b> ${esc(f[6])}`;
    const sg = $('fasesSeg'); if (sg) sg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.f === f[0]));
  };
  const ant = P.S.aoMudar;
  P.S.aoMudar = k => { try { ant && ant(k); } catch (e) {} const t = k * 100, o = $('mfOut'), s = $('mfS'); if (o) o.textContent = Math.round(t) + '%'; if (s && document.activeElement !== s) s.value = t.toFixed(1); txt(t); };
  const s = $('mfS'); if (s) s.oninput = () => { P.pausarLaco(true); P.irFase(s.value / 100); };
  const pl = $('mfPlay'), pa = $('mfPause'); if (pl) pl.onclick = () => P.pausarLaco(false); if (pa) pa.onclick = () => P.pausarLaco(true);
  const sg = $('fasesSeg'); if (sg) sg.onclick = e => { const b = e.target.closest('button'); if (!b) return; const f = FS.find(x => x[0] === b.dataset.f); if (!f) return; P.pausarLaco(true); P.irFase((f[2] + f[3]) / 200); txt((f[2] + f[3]) / 2); };
  txt(P.S.loop ? P.S.loop.fase * 100 : 0);
}
const espera = ms => new Promise(r => setTimeout(r, ms));
/* gira a câmera 180° em torno do eixo vertical do corpo (vista posterior -> vista anterior) */
async function girarParaFrente(eu) {
  const c = cm.cam, t = cm.ctl.target;
  // espera o voo da câmera do atlas terminar: posição parada por alguns quadros seguidos
  await espera(950);
  for (let parado = 0, ant = c.position.clone(), n = 0; parado < 4 && n < 200; n++) { await new Promise(requestAnimationFrame); if (eu !== ficha) return; parado = c.position.distanceTo(ant) < 1e-4 ? parado + 1 : 0; ant.copy(c.position); }
  const p0 = c.position.clone(), a0 = t.clone(), t0 = performance.now();
  (function q() {
    if (eu !== ficha) return;
    const k = Math.min(1, (performance.now() - t0) / 800), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, a = Math.PI * e, co = Math.cos(a), si = Math.sin(a);
    c.position.set(p0.x * co - p0.z * si, p0.y, p0.x * si + p0.z * co); t.set(a0.x * co - a0.z * si, a0.y, a0.x * si + a0.z * co);
    c.lookAt(t); cm.ctl.update(); if (k < 1) requestAnimationFrame(q);
  })();
}
/* aproxima a câmera de uma região (cena.foco), mantendo o ângulo e o deslocamento de enquadramento que o atlas escolheu */
const FOCOS = { pes: { p: [0, 0.07, -0.04], s: 0.32 } };
async function focar(eu, nome) {
  const f = FOCOS[nome]; if (!f || !cm) return; const c = cm.cam, t = cm.ctl.target, T = cm.THREE;
  await espera(950);
  for (let parado = 0, ant = c.position.clone(), n = 0; parado < 4 && n < 200; n++) { await new Promise(requestAnimationFrame); if (eu !== ficha) return; parado = c.position.distanceTo(ant) < 1e-4 ? parado + 1 : 0; ant.copy(c.position); }
  const B = new T.Vector3(0, 0.56, -0.06), F = new T.Vector3(...f.p), p0 = c.position.clone(), a0 = t.clone(), t0 = performance.now();
  const p1 = p0.clone().sub(B).multiplyScalar(f.s).add(F), a1 = a0.clone().sub(B).multiplyScalar(f.s).add(F);
  (function q() {
    if (eu !== ficha) return;
    const k = Math.min(1, (performance.now() - t0) / 800), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    c.position.lerpVectors(p0, p1, e); t.lerpVectors(a0, a1, e); c.lookAt(t); cm.ctl.update(); if (k < 1) requestAnimationFrame(q);
  })();
}
async function cena(c) {
  const eu = ++ficha, ill = $('ill'); cenaAtual = c;
  if (c.t === 'ill') { try { if (cm && cm.POSE.S.loop) cm.POSE.pausarLaco(true); } catch (e) {} ill.classList.add('on'); (ILL[c.id] || ILL_COMUM[c.id])(ill); $('rec').style.display = 'none'; $('dica3d').style.display = 'none'; return; }
  ill.classList.remove('on'); ill.innerHTML = ''; $('rec').style.display = ''; $('dica3d').style.display = '';
  if (!cm) return;
  try {
    if (c.t === 'neutro') cm.listaPostura();
    else if (c.t === 'ferr') { await cm.mostrarFerramenta(c.id); if (eu !== ficha) return; lerLeitura(); setTimeout(lerLeitura, 600); }
    else if (c.t === 'ant') { await cm.mostrarFerramenta('f-post'); if (eu !== ficha) return; cm.POSE.S.fer.clear(); cm.POSE.atualizarFerr(); girarParaFrente(eu); }
    else if (c.t === 'desvio') { await cm.mostrarDesvio(c.id); if (eu !== ficha) return; medirLado(c.id); if (ESPELHO[c.id]) { cm.POSE.parar(); cm.POSE.aplicar(0, false); cm.POSE.animar(ESPELHO[c.id]); } ligarControle(); lerLeitura(); if (c.foco) focar(eu, c.foco); }
    else if (c.t === 'mov') { await cm.mostrarMov(c.id); }
    else if (c.t === 'marcha') {   // marcha do atlas: c.vista = lat | frente | post | alto; c.f = momento do ciclo (0 a 1) em que o modelo para
      await cm.mostrarMarcha(); if (eu !== ficha) return;
      if (c.vista) { const b = win.document.querySelector('#pB [data-vista="' + c.vista + '"]'); if (b) b.click(); }
      if (c.f != null) { cm.POSE.pausarLaco(true); cm.POSE.irFase(c.f); }
      ligarMarcha();
    }
  } catch (e) { console.error(e); }
}

/* ---------- navegação ---------- */
function ir(n) {
  passo = Math.max(0, Math.min(PASSOS.length - 1, n));
  const P = PASSOS[passo], tx = $('texto');
  tx.innerHTML = P.html();
  const tg = tx.querySelector('.tag'); if (tg) tg.textContent = tg.textContent.replace(/^Passo \d+/, 'Passo ' + (passo + 1));
  marcarTermos(tx); fecharTermo(); tx.scrollTop = 0;
  $('cont').textContent = `${passo + 1} / ${PASSOS.length}`;
  $('prog').querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i === passo); b.classList.toggle('feito', i < passo); });
  $('ant').disabled = passo === 0; $('prox').textContent = passo === PASSOS.length - 1 ? 'Recomeçar ↺' : 'Continuar →';
  try { localStorage.setItem(CHAVE, String(passo)); } catch (e) {}
  cena(P.cena);
}
$('texto').addEventListener('click', e => {
  const bc = e.target.closest('.cenas button');
  if (bc) {
    const seg = bc.closest('.cenas'), c = JSON.parse(bc.dataset.cena), bl = $('blocoD');
    seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === bc));
    if (bl) { bl.innerHTML = c.t === 'desvio' ? (c.oculto ? `<div class="mini"><p><b>Observe o modelo, gire, mova o controle e só então responda.</b></p>${controle()}</div>` : seg.dataset.bloco === 'cheio' ? blocoDesvio(c.id) : blocoMini(c.id)) : (c.nota ? `<div class="mini"><p>${c.nota}</p></div>` : ''); marcarTermos(bl, true); }
    cena(c); return;
  }
  const b = e.target.closest('.quiz button'); if (!b || b.disabled) return;
  const q = b.closest('.quiz'), certa = +q.dataset.certa, i = +b.dataset.i;
  q.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if (j === certa) x.classList.add('certo'); });
  if (i !== certa) b.classList.add('errado');
  const ex = q.querySelector('.exp'); ex.classList.add('on'); if (i !== certa) ex.insertAdjacentHTML('afterbegin', '<b class="x">Não foi dessa vez.</b> ');
});
$('ant').onclick = () => ir(passo - 1);
$('prox').onclick = () => ir(passo === PASSOS.length - 1 ? 0 : passo + 1);
$('rec').onclick = () => { if (cenaAtual) cena(cenaAtual); };
addEventListener('keydown', e => { if (e.target.matches('input,button,textarea') || $('gTudo').classList.contains('on')) return; if (e.key === 'ArrowRight') ir(passo + 1); if (e.key === 'ArrowLeft') ir(passo - 1); });
let tRes; addEventListener('resize', () => { ajustarQuadro(); clearTimeout(tRes); tRes = setTimeout(() => { if (cenaAtual && cenaAtual.t !== 'ill') cena(cenaAtual); }, 350); });

/* ---------- início ---------- */
(async () => {
  ajustarQuadro();
  document.title = `${META.titulo} · ${META.trilha}`;
  $('aulaT').innerHTML = `<a href="${window.__AULAS ? './' : 'index.html'}">Aulas</a> · ${esc(META.trilha)} · <b>${esc(META.titulo)}</b>`;
  $('prog').innerHTML = PASSOS.map((_, i) => `<button type="button" aria-label="Passo ${i + 1}"></button>`).join('');
  $('prog').onclick = e => { const b = e.target.closest('button'); if (b) ir([...$('prog').children].indexOf(b)); };
  try { DADOS = window.__AULAS ? window.__AULAS.dados : await (await fetch('../dados.json')).json(); }
  catch (e) { $('cTxt').innerHTML = 'Não consegui abrir o dados.json.<br>Abra a aula pelo arquivo <b>Abrir aulas.bat</b>, na pasta Cinesiomecanica.'; $('texto').innerHTML = '<h1>A aula precisa do servidor local</h1><p>Feche esta aba e dê dois cliques em <b>Abrir aulas.bat</b>, na pasta Cinesiomecanica.</p>'; return; }
  let ini = 0; try { ini = +localStorage.getItem(CHAVE) || 0; } catch (e) {}
  ir(ini);
  try {
    win = await esperarAtlas(); limparInterface(win);
    $('cTxt').textContent = 'Preparando os músculos para se moverem…';
    await win.__cm.POSE.pele(p => { $('cBar').style.width = Math.round(p * 100) + '%'; });
    cm = win.__cm; $('carga').classList.add('fora'); cena(cenaAtual || PASSOS[passo].cena);
  } catch (e) { console.error(e); $('cTxt').textContent = 'O modelo 3D não carregou. O texto da aula funciona normalmente; recarregue a página para tentar de novo.'; }
})();
