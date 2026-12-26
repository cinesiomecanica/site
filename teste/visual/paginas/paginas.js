/* Cinesiomecânica · visual Vidro e Marfim em Aulas, Lesões e Músculo do dia.
   Usa a mesma escolha do app ('cm-visual-app'). Em "atual" nada é trocado. Carregar no <head>, antes dos estilos da página. */
(function () {
  var CH = 'cm-visual-app', H = document.documentElement, nomes = { atual: 'Atual', vidro: 'Vidro', marfim: 'Marfim' }, v = null;
  try { v = localStorage.getItem(CH); } catch (e) {} if (!nomes[v]) v = 'atual';
  if (v !== 'atual') H.dataset.visual = v;
  var claro = v === 'marfim', mc = document.querySelector('meta[name=theme-color]'); if (mc && v !== 'atual') mc.content = claro ? '#ece7e1' : '#040a16';

  /* neutros das figuras das aulas; as cores que significam algo mantêm o matiz e, no Marfim, escurecem até ficar legíveis no fundo claro */
  var MAPA = {
    vidro: { '#090d18': '#071630', '#10141f': '#071630', '#0d1326': '#0a1f3f', '#10202e': '#0d2a4a', '#141b31': '#103056', '#1a2340': '#143a66', '#182142': '#123258', '#263153': '#2a5588', '#7480a0': '#9db8d4', '#aeb7cf': '#c3d8ee', '#cfd6ea': '#d9e8f7', '#f2f4fa': '#eef6ff',
      '#e9e2d2': '#d6e8fa', '#cfc7b4': '#b6cde4', '#b9b3a6': '#a4bdd6', '#2a2110': '#33291a', '#33200f': '#3a2a1c', '#2a1a10': '#33241c', '#221a3a': '#262250', '#0f2e33': '#0c3a4a' },
    marfim: { '#090d18': '#f6f2ec', '#10141f': '#f6f2ec', '#0d1326': '#f1ebe3', '#10202e': '#e8eeee', '#141b31': '#fffdfa', '#1a2340': '#e9e1d7', '#182142': '#fffdfa', '#263153': '#cbbdae', '#7480a0': '#6a5d55', '#aeb7cf': '#473c36', '#cfd6ea': '#3a302a', '#f2f4fa': '#1d1714',
      '#e9e2d2': '#a3927a', '#cfc7b4': '#94836b', '#b9b3a6': '#857660', '#12382c': '#dcecdf', '#3a1620': '#f6dcdb', '#2a2110': '#f3e6cd', '#33200f': '#f6e3d2', '#2a1a10': '#f6e6dc', '#221a3a': '#e8e1f3', '#0f2e33': '#d9ebec',
      '#ffb938': '#835500', '#ff8a3d': '#9c4600', '#ff8a45': '#a04a00', '#ff6b1a': '#a84600', '#ff9a5c': '#a04a00', '#ffb37f': '#a04a00' }
  };
  function lin(c) { return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
  function gam(c) { c = Math.min(1, Math.max(0, c)); return c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055; }
  function rgbDe(h) { return [1, 3, 5].map(function (i) { return lin(parseInt(h.substr(i, 2), 16) / 255); }); }
  function lum(r) { return .2126 * r[0] + .7152 * r[1] + .0722 * r[2]; }
  function lab(r) { var l = Math.cbrt(.4122214708 * r[0] + .5363325363 * r[1] + .0514459 * r[2]), m = Math.cbrt(.2119034982 * r[0] + .6806995451 * r[1] + .1073969566 * r[2]), s = Math.cbrt(.0883024619 * r[0] + .2817188376 * r[1] + .6299787005 * r[2]);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; }
  function deLab(o) { var l = Math.pow(o[0] + .3963377774 * o[1] + .2158037573 * o[2], 3), m = Math.pow(o[0] - .1055613458 * o[1] - .0638541728 * o[2], 3), s = Math.pow(o[0] - .0894841775 * o[1] - 1.291485548 * o[2], 3);
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; }
  // mesma cor, escurecida até 5,7:1 no fundo claro
  function escurece(h) { var o = lab(rgbDe(h)), f = lum(rgbDe('#ece5dc')), r = rgbDe(h), n = 0; while (n++ < 70 && (f + .05) / (lum(r = deLab(o).map(function (x) { return Math.min(1, Math.max(0, x)); })) + .05) < 5.7) o[0] -= .012;
    return '#' + r.map(function (x) { return ('0' + Math.round(gam(x) * 255).toString(16)).slice(-2); }).join(''); }
  var memo = {};
  function cor(h) { h = h.toLowerCase(); return memo[h] || (memo[h] = (MAPA[v] || {})[h] || (claro ? escurece(h) : h)); }
  var HEX = /#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?(?![0-9a-zA-Z_])/g;
  function cores(s) { return s.replace(HEX, function (t, h, a) { return cor('#' + h) + (a || ''); }); }
  function texto(t, tipo) {
    if (v === 'atual') return t;
    if (tipo === 'aula') return cores(t).replace(/Bricolage Grotesque|Instrument Sans/g, 'Geist');
    // lesões: o texto cita as estruturas pelo nome da cor ("o LCM aparece em verde-água"), então o modelo 3D fica com as cores originais; só as letras, as setas e o osso se ajustam ao fundo
    t = t.replace(/style="[^"]*"/g, function (s) { s = s.replace(/var\(--ac\)/g, '#2fd3c6').replace(/var\(--or\)/g, '#ff6b1a'); return claro ? cores(s) : s; });
    t = t.replace(/osso:"#e9e2d2"/g, 'osso:"' + (claro ? '#e2d9c8' : '#dbe8f6') + '"');
    if (claro) t = t.replace(/(\],-?\.?\d*\.?\d+,)"(#[0-9a-fA-F]{6})"/g, function (m, a, h) { return a + '"' + cor(h) + '"'; }).replace(/LineBasicMaterial\(\{color:"(#[0-9a-fA-F]{6})"/g, function (m, h) { return 'LineBasicMaterial({color:"' + escurece(h) + '"'; });
    return t;
  }
  /* leitura garantida: texto de figura ou com cor própria que ficar abaixo de 4,5:1 sobre o que está atrás dele escurece ou clareia só o necessário, sem mudar o matiz mais do que precisa */
  var px, visto = new WeakSet();
  function rgba(c) { px = px || document.createElement('canvas').getContext('2d', { willReadFrequently: true }); px.clearRect(0, 0, 1, 1); px.fillStyle = '#000'; px.fillStyle = c; px.fillRect(0, 0, 1, 1); var d = px.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; }
  function sobre(b, f, o) { return [0, 1, 2].map(function (i) { return f[i] * o + b[i] * (1 - o); }); }
  function L255(c) { return lum(c.map(function (x) { return lin(x / 255); })); }
  function contraste(a, b) { a = L255(a); b = L255(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }
  function dentro(s, x, y) { try { var m = s.getScreenCTM(); if (!m || !s.isPointInFill) return false; return s.isPointInFill(new DOMPoint(x, y).matrixTransform(m.inverse())); } catch (e) { return false; } }
  function fundo(e, svg) {
    var pilha = [], x = e, bg = rgba(getComputedStyle(H).backgroundColor).slice(0, 3);
    while (x && x.nodeType === 1) { var s = getComputedStyle(x), b = rgba(s.backgroundColor); if (b[3] > 0) pilha.push(b); if (s.backgroundImage !== 'none') { var m = s.backgroundImage.match(/(?:rgba?|color)\([^)]*\)/g); if (m) pilha.push(rgba(m[Math.floor(m.length / 2)])); } x = x.parentElement; }
    pilha.reverse().forEach(function (b) { bg = sobre(bg, b, b[3]); });
    if (svg) { var r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; svg.querySelectorAll('rect,circle,ellipse,path,polygon').forEach(function (s) {
      if (!(s.compareDocumentPosition(e) & 4)) return; var c = getComputedStyle(s); if (c.fill === 'none' || /url/.test(c.fill) || !dentro(s, cx, cy)) return; var o = +c.opacity * +c.fillOpacity, g = s.parentElement; while (g && g !== svg) { o *= +getComputedStyle(g).opacity; g = g.parentElement; } var b = rgba(c.fill); bg = sobre(bg, b, b[3] * o); }); }
    return bg;
  }
  function legivel(raiz) {
    raiz.querySelectorAll('svg text, svg tspan, [style*="color"]').forEach(function (e) {
      var svg = e.ownerSVGElement, prop = svg ? 'fill' : 'color', r; if (!svg && visto.has(e)) return; if (![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })) return;
      if (svg) e.style.removeProperty('fill'); r = e.getBoundingClientRect(); if (r.width < 2) return; if (!svg) visto.add(e);
      var bg = fundo(e, svg), c = rgba(getComputedStyle(e)[prop]).slice(0, 3); if (contraste(c, bg) >= 4.5) return;
      var polo = contraste([20, 14, 10], bg) > contraste([255, 252, 248], bg) ? [20, 14, 10] : [255, 252, 248], k = 0, n = c; while (k < 1 && contraste(n, bg) < 4.7) { k += .05; n = sobre(c, polo, k); }
      e.style[prop] = 'rgb(' + n.map(Math.round).join(',') + ')'; });
  }
  function vigia() { ['ill', 'texto', 'corpo'].forEach(function (id) { var el = document.getElementById(id), t = 0; if (!el || el._vigia) return; el._vigia = 1; var faz = function () { t = 0; try { legivel(el); } catch (e) { console.warn('leitura', e); } };
      new MutationObserver(function () { if (!t) t = setTimeout(faz, 40); }).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['fill', 'class'] }); faz(); }); }
  if (v !== 'atual') { document.addEventListener('DOMContentLoaded', vigia); var nv = 0, iv = setInterval(function () { vigia(); if (nv++ > 40) clearInterval(iv); }, 500); }

  // botão de meio círculo, igual ao do app
  function botao(onde) {
    if (!onde || document.getElementById('bVisual')) return;
    var b = document.createElement('button'), m = document.createElement('div'); b.type = 'button'; b.id = 'bVisual'; b.title = 'Visual do app'; b.setAttribute('aria-label', 'Visual do app'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>';
    m.id = 'visualBox'; m.hidden = true; m.innerHTML = '<b>Visual do app</b><div class="vs">' + Object.keys(nomes).map(function (k) { return '<button type="button" data-n="' + k + '" aria-pressed="' + (k === v) + '"><i class="' + k + '"></i>' + nomes[k] + '</button>'; }).join('') + '</div><p>Muda só a aparência. Vale para o app todo neste aparelho.</p>';
    b.onclick = function () { m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); };
    m.onclick = function (e) { var x = e.target.closest('[data-n]'); if (!x || x.dataset.n === v) return; try { localStorage.setItem(CH, x.dataset.n); } catch (_) {} location.reload(); };
    var fecha = function () { m.hidden = true; b.setAttribute('aria-expanded', 'false'); };
    addEventListener('pointerdown', function (e) { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target)) fecha(); }, true); addEventListener('keydown', function (e) { if (e.key === 'Escape') fecha(); });
    onde.appendChild(b); document.body.appendChild(m);
  }
  window.__PAG = { nome: v, texto: texto, cor: cor, botao: botao, legivel: legivel };
})();
