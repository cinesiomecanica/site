/* Cinesiomecânica · camada de visual
   O app.js não é alterado: esta camada lê /app/app.js, troca só cores, luz e acabamento e abre o resultado.
   Por isso, tudo o que entrar no app oficial (modelo, funções, abas) aparece aqui sozinho.
   "atual" (o padrão) abre o app.js sem nenhuma troca. */
(function () {
  var CH = 'cm-visual-app', H = document.documentElement, q = new URLSearchParams(location.search), nomes = { atual: 'Atual', vidro: 'Vidro', marfim: 'Marfim' };
  var v = q.get('visual'); try { if (!nomes[v]) v = localStorage.getItem(CH); else localStorage.setItem(CH, v); } catch (e) {} if (!nomes[v]) v = 'atual';
  if (v !== 'atual') H.dataset.visual = v;
  var claro = v === 'marfim', mc = document.querySelector('meta[name=theme-color]'); if (mc && v !== 'atual') mc.content = claro ? '#ece7e1' : '#040a16';

  /* ---------- cores ---------- */
  // neutros da interface, cores com papel fixo (agonista, eixo, esforço) e materiais; o resto é ajustado por conta (ver "ajusta")
  var MAPA = {
    vidro: { '#080c18': '#040a16', '#19223f': '#0d2140', '#111830': '#0a1a33', '#2e3a66': '#1e4270', '#222d52': '#0f2747', '#f3f5fb': '#eef6ff', '#c0c8dc': '#c3d8ee', '#939dba': '#9db8d4', '#4a5a94': '#3f78b4', '#243344': '#1e4270', '#0b1224': '#071427',
      '#2a3a5c': '#1e4270', '#7b88a6': '#8fabc8', '#0b1020': '#04101f', '#1a1203': '#1c0f02', '#04211f': '#03182c', '#3fd8cb': '#6ff0cf', '#3b4a5e': '#35577f', '#2b3442': '#2a4a70', '#f7b84b': '#ffb45e', '#ffd58a': '#ffd3a0', '#ff6b8b': '#ff8f86', '#ffd43b': '#ffe08a',
      '#a63a35': '#2f7fc4', '#e4dac6': '#d6ecff', '#d9c27a': '#8fe0ff', '#dccfba': '#7fb4dc', '#d2dcdd': '#9fdcff', '#3a4a7a': '#1b4a80', '#1c2545': '#0f2c50', '#5d5560': '#1f5f9e' },
    marfim: { '#080c18': '#ebe6df', '#19223f': '#f1ebe4', '#111830': '#fbf8f4', '#2e3a66': '#d8cec3', '#222d52': '#fbf8f4', '#f3f5fb': '#1d1714', '#c0c8dc': '#473c36', '#939dba': '#6a5d55', '#4a5a94': '#b3a698', '#243344': '#d8cec3', '#0b1224': '#f6f2ec',
      '#2a3a5c': '#d8cec3', '#7b88a6': '#6a5d55', '#0b1020': '#fffaf4', '#1a1203': '#fffaf4', '#04211f': '#fffaf4', '#1a0b02': '#fffaf4', '#c9d2e3': '#473c36', '#2a3557': '#ded3c7', '#2f3b63': '#d3c6b8', '#33416a': '#c3b4a4', '#5b6a8c': '#a89a8c', '#dbe8f7': '#5c6f86', '#f2f5f7': '#2a211d',
      '#3fd8cb': '#1c6b78', '#f7b84b': '#a3281f', '#ffd58a': '#7d1a13', '#ff6b8b': '#a85a1c', '#ff5d73': '#b8284a', '#ffd43b': '#806200', '#ff9f43': '#a84e08', '#ff8a3d': '#ad4a12', '#ff8a45': '#ad4a12', '#f2c879': '#8c5e12', '#d9a441': '#7a4f0c',
      '#a63a35': '#b8705c', '#e4dac6': '#cfc4b0', '#d9c27a': '#b08d3c', '#dccfba': '#efe8dc', '#d2dcdd': '#e3e6e4', '#3a4a7a': '#cfc6bb', '#1c2545': '#ddd6cc', '#5d5560': '#d3c5b9', '#33415c': '#d3c5b9' }
  };
  // cores que são matéria (osso, luz, gordura, tecido desenhado): ficam como estão
  var FIXAS = '#e9e2d2 #c9bea6 #fff1cf #ffe6ad #a8cdf5 #f3e3a0 #f4c6d0 #bfdcf7 #fbe9b4 #e8c45d #d8ccb2 #b23a48 #d94d5c #ef7482 #c43d4b #e6efff #3d2622 #fff6ea #a8dcff #ffffff #fff #9aa6b5 #1b2430 #3b4a5e #2b3442 #4a5b80 #12324a #2a3a55 #9fdcff #eef5ff #08214a #5a0c08 #3b4f8f #6e4bb5 #7a3f8f #5f86c2 #8fa3c4'.split(' ');
  function lin(c) { return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
  function gam(c) { c = Math.min(1, Math.max(0, c)); return c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055; }
  function hex(rgb) { return '#' + rgb.map(function (x) { return ('0' + Math.round(gam(x) * 255).toString(16)).slice(-2); }).join(''); }
  function rgbDe(h) { return [1, 3, 5].map(function (i) { return lin(parseInt(h.substr(i, 2), 16) / 255); }); }
  function lab(r) { var l = Math.cbrt(.4122214708 * r[0] + .5363325363 * r[1] + .0514459 * r[2]), m = Math.cbrt(.2119034982 * r[0] + .6806995451 * r[1] + .1073969566 * r[2]), s = Math.cbrt(.0883024619 * r[0] + .2817188376 * r[1] + .6299787005 * r[2]);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; }
  function deLab(o) { var l = Math.pow(o[0] + .3963377774 * o[1] + .2158037573 * o[2], 3), m = Math.pow(o[0] - .1055613458 * o[1] - .0638541728 * o[2], 3), s = Math.pow(o[0] - .0894841775 * o[1] - 1.291485548 * o[2], 3);
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; }
  function lum(r) { return .2126 * r[0] + .7152 * r[1] + .0722 * r[2]; }
  // vidro: mesma cor, menos neon. marfim: mesma cor, escurecida até ficar legível no fundo claro (contraste 4,6:1)
  function ajusta(h) { var o = lab(rgbDe(h)); if (!claro) { o[1] *= .84; o[2] *= .84; return hex(deLab(o)); }
    var f = lum(rgbDe('#f1ebe4')), r = rgbDe(h), n = 0; o[1] *= .95; o[2] *= .95; while (n++ < 60 && (f + .05) / (lum(r = deLab(o).map(function (x) { return Math.min(1, Math.max(0, x)); })) + .05) < 4.6) o[0] -= .012; return hex(r); }
  var memo = {};
  function cor(h) { h = h.toLowerCase(); if (memo[h]) return memo[h]; var m = MAPA[v][h]; return memo[h] = m || (FIXAS.indexOf(h) >= 0 ? h : ajusta(h)); }
  function cores(s) { return s.replace(/#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?(?![0-9a-zA-Z_])/g, function (t, h, a) { if (claro && a && /^ffffff$/i.test(h)) return '#5a4636' + a; return cor('#' + h) + (a || ''); }); }

  /* ---------- materiais e luz: [trecho do app oficial, troca] ---------- */
  var gl = function (r, g, b) { return 'vec3(' + [r, g, b].map(function (x) { return x.toFixed(3); }).join(', ') + ')'; };
  function trocas() {
    var fio = claro ? gl(.92, .88, .82) : gl(.40, .62, .82), tend = claro ? gl(.90, .86, .80) : gl(.34, .58, .80);
    // acabamento do músculo: borda acesa e transparência de dentro para fora (vidro) ou cera fosca (marfim); a estrutura escolhida ganha a cor de destaque
    var pele = claro ? '\n{ float nd = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), bd = 1.0 - nd; vec3 q = gl_FragColor.rgb; if (uSelf > 0.5) q = q * sqrt(max(q, 0.0)) * vec3(0.98, 0.17, 0.13); gl_FragColor.rgb = q + vec3(1.0, 0.97, 0.93) * bd * bd * bd * bd * 0.10; }'
      : '\n{ float nd = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), bd = 1.0 - nd; vec3 q = gl_FragColor.rgb; float br = max(q.r, max(q.g, q.b)); float fn = smoothstep(0.10, 0.24, distance(diffuse, vec3(0.0137, 0.1144, 0.3419))) * (1.0 - uFP.x) * step(uSelf, 0.5); q = mix(q, max(vec3(0.0), mix(vec3(dot(q, vec3(0.3, 0.55, 0.15))), q, 1.45)) * 0.92, fn); if (uSelf > 0.5) q = vec3(0.10, 0.75, 1.05) * (0.25 + 1.6 * br); gl_FragColor.rgb = q + mix(vec3(0.16, 0.50, 1.0) * 0.75, diffuse * 0.30, fn) * bd * bd; if (gl_FragColor.a > 0.4) gl_FragColor.a = uSelf > 0.5 ? 0.95 : fn > 0.5 ? 0.97 : max(gl_FragColor.a, mix(gl_FragColor.a, 0.96, bd * bd)); }';
    var L = [
      ['luz', 'renderer.toneMappingExposure = 0.92', 'renderer.toneMappingExposure = ' + (claro ? '1.12' : '1.0')],
      ['qualidade guardada à parte', "'cm-qual'", "'cm-qual-visual'"],   // a escolha automática de qualidade daqui não mexe na do app no ar
      ['piso', 'grid.material.opacity = 0.6', 'grid.material.opacity = ' + (claro ? '0.0' : '0.0')],
      ['sombra do chão', 'ShadowMaterial({ opacity: 0.38 })', 'ShadowMaterial({ opacity: ' + (claro ? '0.16' : '0.34') + ' })'],
      ['músculo', "ossos: '#e4dac6', musculos: '#a63a35', articulacoes: '#d9c27a'", claro ? "ossos: '\\x23e6dfd0', musculos: '\\x23d3c5b9', articulacoes: '\\x23c9b48a'" : "ossos: '\\x23d6ecff', musculos: '\\x231f5f9e', articulacoes: '\\x238fe0ff'"],
      ['mapa de esforço', "[[0, '#33415c'], [0.25, '#ffd43b'], [0.55, '#ff8a3d'], [0.85, '#ff3b5c'], [1, '#ff1744']]", claro ? "[[0, '\\x23d3c5b9'], [0.25, '\\x23dba08a'], [0.55, '\\x23c0523d'], [0.85, '\\x238f1c18'], [1, '\\x236b0a0e']]" : "[[0, '\\x231f5f9e'], [0.25, '\\x238a3a1c'], [0.55, '\\x23ff7a24'], [0.85, '\\x23ffb04a'], [1, '\\x23ffe0a0']]"],
      ['legenda do esforço', 'linear-gradient(90deg,#33415c,#ffd43b,#ff8a3d,#ff3b5c)', claro ? 'linear-gradient(90deg,\\x23d3c5b9,\\x23dba08a,\\x23c0523d,\\x236b0a0e)' : 'linear-gradient(90deg,\\x231f5f9e,\\x238a3a1c,\\x23ff7a24,\\x23ffe0a0)'],
      ['veio da fibra', 'vec3(0.17, 0.075, 0.065) * max(fibv, 0.0)', 'vec3(0.12, 0.11, 0.10) * max(fibv, 0.0)'],
      ['tendão na pena', 'vec3(0.82, 0.70, 0.63), 0.34', fio + ', 0.34'],
      ['contorno da escolha', "const HL = new THREE.Color('#3fd8cb')", "const HL = new THREE.Color('\\x23" + (claro ? 'c23a2c' : '8fe3ff') + "')"],
      ['tendão', 'vec3(0.80, 0.66, 0.58) * (0.92', tend + ' * (0.92'],
      ['acabamento', ")\n      .replace('#include <opaque_fragment>', '#include <opaque_fragment>' + BORDA + APAGA)", ")\n      .replace('#include <opaque_fragment>', '#include <opaque_fragment>' + BORDA + window.__PELE + APAGA)"],
      ['resto do corpo apagado', 'vec3(lum * (0.64 - 0.24 * min(lum, 1.0))) * vec3(0.97, 0.96, 1.07)', claro ? 'vec3(0.74, 0.69, 0.63) * (0.45 + 0.62 * min(lum, 1.0))' : 'vec3(lum * (0.60 - 0.22 * min(lum, 1.0))) * vec3(0.62, 0.92, 1.35)']
    ];
    window.__PELE = pele;
    var bo = "uSb.x);').replace('#include <opaque_fragment>', '#include <opaque_fragment>' + BORDA";
    if (!claro) L.unshift(['brilho do osso', bo, bo + " + '\\n{ float nd = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); gl_FragColor.rgb += vec3(0.20, 0.50, 0.95) * nd * nd * 0.45; }'"]);
    if (claro) L.push(['anilha', 'roughness: 0.6, transparent: true, opacity: 0.22, depthWrite: false', 'roughness: 0.6, transparent: true, opacity: 0.11, depthWrite: false']);
    if (!claro) L.push(
      ['vidro', "if (camada === 'musculos') m.side = THREE.DoubleSide;", "if (camada === 'musculos') { m.side = THREE.DoubleSide; m.transparent = true; m.opacity = 0.62; m.forceSinglePass = true; }"],
      ['vidro ao filtrar', "const tr = !!filtroInsercao && e.b === filtroInsercao; if (m.material.transparent !== tr) { m.material.transparent = tr; m.material.opacity = tr ? 0.33 : 1; m.material.depthWrite = !tr;", "const tr = !!filtroInsercao && e.b === filtroInsercao, op = tr ? 0.33 : 0.62; if (m.material.opacity !== op) { m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = !tr;"]);
    L.push(['área de teste', "t: 'Q ' + Math.round(q) + '°', c: '#ffd43b' }", "t: 'Q ' + Math.round(q) + '°', c: '#ffd43b', q: 1 }"], ['área de teste', "const el = $('rot'); if (!S.rot || el.dataset.de !== 'pose') return;", "const el = $('rot'); if (!S.rot || el.dataset.de !== 'pose') return; { const Q = S.rot.filter(r => r.q); if (Q.length === 2) { const [a, b] = Q.map(r => new V3().copy(r.p).project(cam).x); Q[0].esq = a < b; Q[1].esq = a >= b; } }"], ['área de teste', "aplicarVis(); const alvo = [...isolado].find(n => MESH[n]);", "aplicarVis(); isolado.forEach(n => { if (MESH[n]) MESH[n].material.color.set('\\x23" + (claro ? "a8382e" : "ffa64d") + "'); }); const alvo = [...isolado].find(n => MESH[n]);"], ['área de teste', "location.pathname.startsWith('/teste') ? '/teste/lesoes/' : '/app/lesoes/'", "'/teste/visual/lesoes/'"], ['área de teste', "location.pathname.startsWith('/teste') ? '/teste/musculo/' : '/app/musculo/'", "'/teste/visual/musculo/'"], ['área de teste', "location.pathname.startsWith('/teste') ? '/teste/aulas/' : '/app/aulas/'", "'/teste/visual/aulas/'"]);
    if (!claro) L.push(['marcas de origem e inserção', "color: e.t === 'origem' ? '#f0655a' : '#5c9dff', roughness: 0.5, emissive: e.t === 'origem' ? '#5a0c08' : '#08214a'", 'color: e.t === \'origem\' ? \'\\x23ff2438\' : \'\\x231668ff\', roughness: 0.5, emissive: e.t === \'origem\' ? \'\\x236b0010\' : \'\\x23062a80\'']);
    return L;
  }
  function veste(src) {
    var faltou = []; trocas().forEach(function (t) { if (src.indexOf(t[1]) < 0) return faltou.push(t[0]); src = src.split(t[1]).join(t[2]); });
    if (faltou.length) console.warn('visual: trechos não encontrados no app oficial:', faltou.join(', '));
    window.__VISUAL.faltou = faltou; return cores(src);
  }

  /* ---------- abrir o app ---------- */
  // cores que vêm nos textos do cofre (fichas, posturas, tecidos) recebem a mesma troca
  function conteudo() { if (v === 'atual') return; window.__DADOS = JSON.parse(cores(JSON.stringify(window.__DADOS)));
    var o = window.__conteudo; if (o) window.__conteudo = async function (n) { return JSON.parse(cores(JSON.stringify(await o(n)))); }; }
  async function app() {
    conteudo();
    if (v === 'atual') await import('/app/app.js');
    else {
      var r = await fetch('/app/app.js', { cache: 'no-cache' }); if (!r.ok) throw new Error('app.js ' + r.status);
      var u = URL.createObjectURL(new Blob([veste(await r.text())], { type: 'text/javascript' }));
      try { await import(u); } catch (e) { console.error('visual', v, 'não abriu; voltando ao atual', e); try { localStorage.setItem(CH, 'atual'); } catch (_) {} var w = new URL(location.href); w.searchParams.set('visual', 'atual'); location.replace(w); return new Promise(function () {}); }
      setTimeout(function () { URL.revokeObjectURL(u); }, 4e3);
    }
    if (v !== 'atual') malhaLeve();
    botao(); trilhos(); if (sessionStorage.getItem(MED)) segueMedida(); else volta();
  }

  /* ---------- malha leve enquanto o modelo se mexe ----------
     O modelo completo tem quase 2 milhões de triângulos: de longe, vários caem no mesmo ponto da tela. Enquanto gira, cada estrutura usa uma versão com menos triângulos
     (escolhida pelo tamanho dela na tela); parado ou de perto, é sempre o modelo completo. As versões leves são calculadas aqui, a partir do modelo que estiver no ar. */
  var LOD = { on: false, prontas: 0, total: 0, mapa: new WeakMap() };
  function malhaLeve() { var c = window.__cm, T = c && c.THREE; if (!c || !window.Worker || q.get('lod') === '0') return; var w, fila = [], visto = new WeakSet(), esp = {}, n = 0, ocup = 0;
    try { w = new Worker('/app/visual/lod.js?v=1'); } catch (e) { return; }
    w.onerror = function (e) { console.warn('malha leve indisponível', e.message); LOD.on = false; };
    w.onmessage = function (e) { var o = esp[e.data.id]; delete esp[e.data.id]; ocup--; LOD.prontas++; if (e.data.erro) console.warn('malha leve', e.data.erro);
      var C = o.idx.array.constructor, L = e.data.r.map(function (x) { return x && new T.BufferAttribute(new C(x), 1); }); if (L[0]) LOD.mapa.set(o.idx, { cheia: o.idx, media: L[0], leve: L[1] || L[0], casca: e.data.casca, tri: o.idx.count / 3, raio: o.raio, pos: o.pos }); passo(); };
    function manda(m) { var g = m.geometry, p = g.attributes.position, k = p.count, pos = new Float32Array(k * 3), id = n++; for (var i = 0; i < k; i++) { pos[3 * i] = p.getX(i); pos[3 * i + 1] = p.getY(i); pos[3 * i + 2] = p.getZ(i); }
      if (!g.boundingSphere) g.computeBoundingSphere(); m.updateWorldMatrix(true, false); var x = new Uint32Array(g.index.array); esp[id] = { idx: g.index, pos: p, raio: g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() }; ocup++;
      w.postMessage({ id: id, idx: x, pos: pos, alvo: [[.38, .012], [.14, .04]] }, [x.buffer, pos.buffer]); }
    function passo() { while (ocup < 16 && fila.length) manda(fila.shift()); }
    function procura() { for (var k in c.MESH) { var m = c.MESH[k], g = m && m.geometry; if (!g || !g.index || visto.has(g.index) || g.index.count < 900) continue; visto.add(g.index); fila.push(m); LOD.total++; } passo(); }
    procura(); setInterval(procura, 2500); LOD.on = true;
    var r0 = c.renderer.render.bind(c.renderer), usadas = [], ativo = false;
    // os dois lados do corpo usam a mesma lista de triângulos, com os vértices espelhados: no espelhado, a frente da face fica invertida
    function sentido(p) { var n = p.count, i = [0, n >> 2, n >> 1, (3 * n) >> 2].map(function (k) { return new T.Vector3().fromBufferAttribute(p, k); }); return Math.sign(i[1].sub(i[0]).cross(i[2].sub(i[0])).dot(i[3].sub(i[0]))); }
    function prepara(m, o) { var r = c.MESH[m.name] || m, g = r.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); m.userData.vC = g.boundingSphere.center.clone().applyMatrix4(r.matrixWorld); if (o.casca) casca(m, o.casca * sentido(m.geometry.attributes.position) * sentido(o.pos)); }
    // músculo de malha fechada: enquanto se mexe, a parede de trás (escondida pela da frente) não é pintada. Vale metade do custo no Vidro. Parado, volta a pintar tudo
    function casca(m, lado) { var antes = m.onBeforeRender, depois = m.onAfterRender, est = c.renderer.state; m.onBeforeRender = function (r, s, k, g, mt) { antes.apply(this, arguments); corte = ativo && mt.side === 2 ? lado : 0; };
      m.onAfterRender = function () { if (corte) est.setCullFace(T.CullFaceBack); corte = 0; depois.apply(this, arguments); }; }
    var corte = 0, st = c.renderer.state, gl = c.renderer.getContext(), sm = st.setMaterial; st.setMaterial = function (mt, cw) { sm.call(st, mt, cw); if (corte) { st.enable(gl.CULL_FACE); st.setCullFace(corte < 0 ? T.CullFaceFront : T.CullFaceBack); } };
    c.renderer.render = function (cena, camera) { if (!LOD.on || cena !== c.scene || !c.FIB || c.FIB.leve.value !== 1) return r0(cena, camera);
      var h = c.renderer.domElement.height, f = h / (2 * Math.tan(camera.fov * Math.PI / 360)), i;
      try { cena.traverseVisible(function (m) { var g = m.isMesh && m.geometry, o = g && g.index && LOD.mapa.get(g.index); if (!o) return; if (!m.userData.vC) prepara(m, o); var px = o.raio * f / Math.max(.15, m.userData.vC.distanceTo(camera.position) - o.raio), por = px * px * 1.6 / o.tri;   // pontos da tela por triângulo
        if (por > 26) return; usadas.push(g, o.cheia); g.index = por > 7 ? o.media : o.leve; }); } catch (e) { console.warn('malha leve desligada', e); LOD.on = false; }
      ativo = true; try { r0(cena, camera); } finally { for (i = 0; i < usadas.length; i += 2) usadas[i].index = usadas[i + 1]; usadas.length = 0; ativo = false; } }; }
  /* ---------- trocar de visual sem perder o lugar: mesma aba e mesmo ângulo; a distância é a do enquadramento do app ---------- */
  function troca(n) { if (n === v) return; try { localStorage.setItem(CH, n); guarda(); } catch (e) {} vai(); }
  function guarda() { var c = window.__cm, r = document.querySelector('#regioes .chip.on'), p = document.getElementById('painel').classList.contains('on'); if (!c) return; var d = c.cam.position.clone().sub(c.ctl.target); sessionStorage.setItem('cm-visual-lugar', JSON.stringify({ r: p && r && r.dataset.r, az: Math.atan2(d.x, d.z), el: Math.asin(d.y / d.length()), q: Date.now() })); }
  function vai() { var w = new URL(location.href); w.searchParams.delete('visual'); H.classList.add('v-sai'); setTimeout(function () { location.replace(w); }, 260); }
  function aberto(fn) { var f = document.getElementById('carga'), n = 0, id = setInterval(function () { var pronto = window.__cm && (!f || !f.isConnected || getComputedStyle(f).opacity < .1 || f.style.display === 'none'); if (!pronto && n++ < 240) return; clearInterval(id); fn(window.__cm); }, 250); }
  function volta() { var s; try { s = JSON.parse(sessionStorage.getItem('cm-visual-lugar')); sessionStorage.removeItem('cm-visual-lugar'); } catch (e) {} if (!s || Date.now() - s.q > 6e4) return;
    aberto(function (c) { var pag = { ombro: 1, cotovelo: 1, joelho: 1, movimento: 1, postura: 1, tecidos: 1 }; if (pag[s.r]) c.regiao(s.r);
      setTimeout(function () { var R = c.cam.position.distanceTo(c.ctl.target), k = Math.cos(s.el) * R; c.cam.position.set(c.ctl.target.x + Math.sin(s.az) * k, c.ctl.target.y + Math.sin(s.el) * R, c.ctl.target.z + Math.cos(s.az) * k); c.ctl.update(); dispatchEvent(new Event('resize')); }, pag[s.r] ? 1500 : 60); }); }

  /* ---------- medir a fluidez: abre os três visuais em sequência, sempre com o corpo inteiro na mesma distância, e compara ---------- */
  var MED = 'cm-visual-medir';
  function giro(fim) { var c = window.__cm, y = c.ctl.target.clone(), p0 = c.cam.position.clone(), al = [0, .93, 0], R = 3.3, l = [], livre = [], ant = performance.now(), t0 = 0;
    // primeiro, o teto do navegador (no Modo Pouca Energia do iPhone são 30 por segundo)
    requestAnimationFrame(function teto(t) { livre.push(t - ant); ant = t; if (livre.length < 34) return requestAnimationFrame(teto); livre = livre.slice(4).sort(function (a, b) { return a - b; }); t0 = t; requestAnimationFrame(f); });
    function f(t) { l.push(t - ant); ant = t; var k = (t - t0) / 5000, a = Math.min(1, k) * Math.PI * 2; c.ctl.target.fromArray(al); c.cam.position.set(Math.sin(a) * R, al[1] + .25, Math.cos(a) * R);
      if (k < 1) return requestAnimationFrame(f); c.ctl.target.copy(y); c.cam.position.copy(p0); c.ctl.update(); l = l.slice(3).sort(function (a, b) { return a - b; }); if (l.length < 12) return fim(null);
      var m = l.reduce(function (a, b) { return a + b; }, 0) / l.length; fim({ media: Math.round(1000 / m), pior: Math.round(1000 / l[Math.floor(l.length * .95)]), teto: Math.round(1000 / livre[Math.floor(livre.length / 2)]) }); } }
  function medeTodos() { try { sessionStorage.setItem(MED, JSON.stringify({ volta: v, r: {}, q: Date.now() })); guarda(); } catch (e) { return; } segueMedida(); }
  function segueMedida() { var s; try { s = JSON.parse(sessionStorage.getItem(MED)); } catch (e) {} if (!s) return; if (Date.now() - s.q > 24e4) return sessionStorage.removeItem(MED); var ordem = ['atual', 'vidro', 'marfim'], falta = ordem.filter(function (k) { return !(k in s.r); }), box = document.getElementById('visualBox'), sai = box.querySelector('p');
    var ab = function () { box.hidden = false; box.classList.add('med'); };
    if (!falta.length) { if (v !== s.volta) { localStorage.setItem(CH, s.volta); return vai(); } sessionStorage.removeItem(MED); window.__VISUAL.medidas = s.r; box.hidden = false; var teto = Math.max.apply(0, ordem.map(function (k) { return s.r[k] ? s.r[k].teto : 0; }));
      sai.innerHTML = '<b>Quadros por segundo</b>' + ordem.map(function (k) { var x = s.r[k]; return '<span><i class="' + k + '"></i>' + nomes[k] + '<em>' + (x ? x.media + ' <small>mínimo ' + x.pior + '</small>' : 'não mediu') + '</em></span>'; }).join('') + (teto ? 'Limite deste aparelho agora: ' + teto + '.' + (teto < 40 ? ' O Modo Pouca Energia do iPhone segura em 30.' : '') : ''); return; }
    if (falta.indexOf(v) < 0) { localStorage.setItem(CH, falta[0]); return vai(); }
    ab(); sai.textContent = 'Medindo ' + (ordem.length - falta.length + 1) + ' de 3: ' + nomes[v] + '. Não toque na tela.';
    aberto(function () { var n = 0, id = setInterval(function () { if (n++ < 14 || (LOD.on && LOD.prontas < LOD.total && n < 60)) return; clearInterval(id); giro(function (x) { s.r[v] = x; s.q = Date.now(); sessionStorage.setItem(MED, JSON.stringify(s)); segueMedida(); }); }, 500); }); }

  // trilho dos controles: parte preenchida acompanha o valor, também quando é o app que muda o controle
  function trilhos() { if (v === 'atual') return; setInterval(function () { if (document.hidden || !document.getElementById('painel').classList.contains('on')) return;
      document.querySelectorAll('#pB input[type=range]').forEach(function (i) { var a = +i.min || 0, b = i.max === '' ? 100 : +i.max, k = ((+i.value - a) / (b - a || 1) * 100).toFixed(1); if (i._k !== k) { i._k = k; i.style.setProperty('--v', k + '%'); } }); }, 90); }

  function botao() {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'bVisual'; b.className = 'vbtn'; b.title = 'Visual do app'; b.setAttribute('aria-label', 'Visual do app'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>';
    var m = document.createElement('div'); m.id = 'visualBox'; m.hidden = true;
    m.innerHTML = '<b>Visual do app</b><div class="vs">' + Object.keys(nomes).map(function (k) { return '<button type="button" data-n="' + k + '" aria-pressed="' + (k === v) + '"><i class="' + k + '"></i>' + nomes[k] + '</button>'; }).join('') + '</div>' + (q.has('medir') || sessionStorage.getItem(MED) ? '<button type="button" class="vm">Medir os três neste aparelho</button>' : '') + '<p role="status">Muda só a aparência. A escolha fica salva neste aparelho.</p>';
    var fecha = function () { m.hidden = true; b.setAttribute('aria-expanded', 'false'); };
    b.onclick = function () { m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); };
    m.onclick = function (e) { var x = e.target.closest('button'); if (!x) return; if (x.dataset.n) return troca(x.dataset.n); medeTodos(); };
    addEventListener('pointerdown', function (e) { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target) && e.target.id !== 'c') fecha(); }, true); addEventListener('keydown', function (e) { if (e.key === 'Escape') fecha(); });
    document.body.appendChild(m);
    // no celular o topo já está cheio: o botão fica junto do zoom, para a busca e a conta não perderem espaço
    var lugar = function () { var z = document.getElementById('zoomBox'); if (H.classList.contains('cel') && z) { b.className = ''; z.prepend(b); } else { b.className = 'vbtn'; document.getElementById('bVersao').before(b); } }; lugar(); addEventListener('versao', lugar);
  }
  window.__VISUAL = { nome: v, LOD: LOD, app: app, cor: cor, troca: troca };
})();
