/* ─────────────────────────────────────────────────────────────────────────────
   PAINEL DA LOJA FADA FIT · telas e formulários
   Produtos (com fotos, recorte e cores na mesma tela), Categorias, Cores do site
   (editor-de-cores.html dentro do painel) e Dados da loja.
   Grava nos mesmos arquivos e no mesmo formato que o Pages CMS (veja .pages.yml).
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
'use strict';
const GH = window.FadaGH, { norm, b64Bytes } = window.FadaUtil;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const semAcento = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const slug = t => semAcento(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const listaDe = (j, k) => Array.isArray(j) ? j : ((j && j[k]) || []);
const listaEm = (d, k) => Array.isArray(d) ? d : (d[k] || (d[k] = []));
const hexOk = v => { v = String(v || '').trim(); if (/^#?[0-9a-f]{3}$/i.test(v)) v = v.replace(/^#?(.)(.)(.)$/, '#$1$1$2$2$3$3'); if (v && !v.startsWith('#')) v = '#' + v; return /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : ''; };
/* "144,90", "1.250,00" ou "144.90" → número */
const lerNumero = v => { v = String(v).trim().replace(/^R\$\s*/i, ''); if (/,/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(v) ? parseFloat(v) : NaN; };
const precoBR = v => { const n = parseFloat(v); return isNaN(n) ? '' : n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };

const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'Único'];
const ARQ = { p: 'data/produtos.json', c: 'data/categorias.json', l: 'data/loja.json' };
const ZMAX = 6;                  /* Zoom máximo (igual ao do site) */
const FORMATO = { p: 4 / 5, c: 3 / 4 }; /* Quadro do site: produto 4:5, categoria 3:4 */

/* ───────────── Enquadramento ↔ recorte (mesma conta do site, função enq do fada-fit.html) ───────────── */
const num = (v, d, a, b) => { const x = parseFloat(v); return isNaN(x) ? d : Math.min(b, Math.max(a, x)); };
const visivel = (W, H, A) => ({ vw: Math.min(1, A * H / W), vh: Math.min(1, W / (A * H)) });
function rectDeEnq(e, W, H, A) { e = e || {}; const px = num(e.horizontal, 50, 0, 100) / 100, py = num(e.vertical, 50, 0, 100) / 100, z = num(e.zoom, 1, 1, ZMAX), { vw, vh } = visivel(W, H, A), w = vw / z, h = vh / z; return { x: px * (1 - w), y: py * (1 - h), w, h }; }
function enqDeRect(r, W, H, A) {
  const { vw } = visivel(W, H, A), z = Math.min(ZMAX, Math.max(1, vw / r.w)), pos = (o, t) => t < .9995 ? Math.min(100, Math.max(0, o / (1 - t) * 100)) : 50;
  return { horizontal: Math.round(pos(r.x, r.w) * 10) / 10, vertical: Math.round(pos(r.y, r.h) * 10) / 10, zoom: Math.round(z * 1000) / 1000 };
}
const enqCss = e => { e = e || {}; const h = num(e.horizontal, 50, 0, 100), v = num(e.vertical, 50, 0, 100), z = num(e.zoom, 1, 1, ZMAX); return 'object-position:' + h + '% ' + v + '%' + (z > 1 ? ';transform:scale(' + z + ');transform-origin:' + h + '% ' + v + '%' : ''); };
const enqLimpo = e => ({ horizontal: num(e && e.horizontal, 50, 0, 100), vertical: num(e && e.vertical, 50, 0, 100), zoom: num(e && e.zoom, 1, 1, ZMAX) });

/* ───────────── Fotos ───────────── */
const BLOB = {};   /* caminho → endereço local da foto escolhida nesta visita (aparece antes de o site publicar) */
const NOVAS = {};  /* caminho → { base64 } fotos novas que ainda não foram salvas */
const srcDe = f => BLOB[norm(f)] || norm(f).split('/').map(encodeURIComponent).join('/');
/* Foto que o GitHub Pages ainda não publicou: busca direto no repositório */
document.addEventListener('error', e => { const im = e.target; if (im.tagName === 'IMG' && im.dataset.foto && !im.dataset.raw) { im.dataset.raw = '1'; im.src = GH.raw(im.dataset.foto); } }, true);
const imgTag = (f, e, alt) => '<img src="' + esc(srcDe(f)) + '" data-foto="' + esc(norm(f)) + '" alt="' + esc(alt || '') + '" loading="lazy" style="' + enqCss(e) + '">';

/* Prepara a foto escolhida: fotos muito grandes são reduzidas (lado maior 2000 px) para o site
   carregar rápido no celular. A qualidade continua ótima para a loja. */
const LADO_MAX = 2000;
async function prepararFoto(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Use uma foto em JPG, PNG ou WEBP.');
  if (file.size > 30 * 1024 * 1024) throw new Error('A foto tem mais de 30 MB. Escolha uma foto menor.');
  let blob = file, ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  try {
    const url = URL.createObjectURL(file);
    const im = await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
    const lado = Math.max(im.naturalWidth, im.naturalHeight);
    if (lado > LADO_MAX || file.size > 1.5 * 1024 * 1024) {
      const k = Math.min(1, LADO_MAX / lado), cv = document.createElement('canvas');
      cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
      const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, 0, cv.width, cv.height);
      const b = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', .86));
      if (b && b.size < file.size) { blob = b; ext = 'jpg'; }
    }
    URL.revokeObjectURL(url);
  } catch (e) { /* se não der para reduzir, envia a foto como está */ }
  return { url: URL.createObjectURL(blob), base64: b64Bytes(new Uint8Array(await blob.arrayBuffer())), ext, nome: file.name };
}
/* Nome do arquivo novo dentro de imagens/ */
function nomeArquivo(prep, sugestao) {
  let base = slug(prep.nome.replace(/\.[^.]+$/, ''));
  if (!base || /^(img|image|imagem|foto|photo|dsc|whatsapp|screenshot|captura|pxl|mvimg|[0-9-]+$)/.test(base)) base = slug(sugestao) || 'foto';
  const usados = new Set(Object.keys(BLOB));
  PROD.forEach(p => lugaresProduto(p).forEach(l => usados.add(norm(l.obj.foto))));
  CATS.forEach(c => usados.add(norm(c.foto)));
  for (let n = 1; ; n++) { const c = 'imagens/' + base + (n > 1 ? '-' + n : '') + '.' + prep.ext; if (!usados.has(c)) return c; }
}
/* Antes de gravar: se já existir um arquivo com esse nome no repositório, troca o nome da foto nova */
async function garantirNomesLivres(obj) {
  for (const f of fotosDe(obj).filter(f => NOVAS[f])) {
    if (!(await GH.existe(f))) continue;
    const m = /^(.*?)(?:-(\d+))?\.(\w+)$/.exec(f); let novo;
    for (let n = (+m[2] || 1) + 1; ; n++) { novo = m[1] + '-' + n + '.' + m[3]; if (!NOVAS[novo] && !(await GH.existe(novo))) break; }
    NOVAS[novo] = NOVAS[f]; BLOB[novo] = BLOB[f]; delete NOVAS[f];
    trocarFoto(obj, f, novo);
  }
}
function fotosDe(o, out) { out = out || []; if (Array.isArray(o)) o.forEach(x => fotosDe(x, out)); else if (o && typeof o === 'object') { if (typeof o.foto === 'string' && norm(o.foto)) out.push(norm(o.foto)); Object.values(o).forEach(v => { if (v && typeof v === 'object') fotosDe(v, out); }); } return [...new Set(out)]; }
function trocarFoto(o, de, para) { if (Array.isArray(o)) o.forEach(x => trocarFoto(x, de, para)); else if (o && typeof o === 'object') { if (norm(o.foto) === de) o.foto = para; Object.values(o).forEach(v => { if (v && typeof v === 'object') trocarFoto(v, de, para); }); } }

/* Lugares onde um produto tem foto: principal, foto de cada cor e "mais fotos" de cada cor */
function lugaresProduto(p) {
  const out = [{ path: [], rot: 'Foto da vitrine', obj: p }];
  (Array.isArray(p.cores) ? p.cores : []).forEach((c, i) => {
    if (!c) return;
    out.push({ path: ['cores', i], rot: 'Cor ' + (c.nome || i + 1), obj: c });
    (Array.isArray(c.galeria) ? c.galeria : []).forEach((g, j) => { if (g) out.push({ path: ['cores', i, 'galeria', j], rot: 'Cor ' + (c.nome || i + 1) + ' · Foto ' + (j + 2), obj: g }); });
  });
  return out;
}

/* ───────────── Dados ───────────── */
let PROD = [], CATS = [], LOJA = {};
async function lerArq(f) {
  if (GH.token) { try { return await GH.lerJSON(f); } catch (e) { if (e.status === 401) toast(GH.mensagemErro(e), true); } }
  const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f + ': ' + r.status); return r.json();
}
async function carregar() {
  const [p, c, l] = await Promise.all([lerArq(ARQ.p), lerArq(ARQ.c), lerArq(ARQ.l)]);
  PROD = listaDe(p, 'produtos').filter(x => x && x.id);
  CATS = listaDe(c, 'categorias').filter(x => x && x.id);
  LOJA = l || {};
}

/* ───────────── Navegação ───────────── */
let VISTA = 'produtos', ED = null, CATED = null, LOJAED = null, HASH = location.hash, pularHash = false, salvando = false;
const sujo = () => (ED && JSON.stringify(ED.p) !== ED.inicial) || (CATED && JSON.stringify(CATED.d) !== CATED.inicial) || (LOJAED && JSON.stringify(LOJAED.d) !== LOJAED.inicial);
function descartarRascunhos() { ED = null; CATED = null; LOJAED = null; }
function rota() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('produto/')) { abrirProduto(h.slice(8)); mostrar('produtos'); }
  else if (['categorias', 'aparencia', 'loja'].includes(h)) { ED = null; mostrar(h); }
  else { ED = null; mostrar('produtos'); }
}
addEventListener('hashchange', () => {
  if (pularHash) { pularHash = false; return; }
  if (sujo() && !confirmar('Você tem alterações que não foram salvas. Para sair sem salvar,', 'repita.')) { pularHash = true; location.hash = HASH; return; }
  descartarRascunhos(); HASH = location.hash; rota(); scrollTo(0, 0);
});
addEventListener('beforeunload', e => { if (sujo()) { e.preventDefault(); e.returnValue = ''; } });
const ir = h => { if (location.hash === h) rota(); else location.hash = h; };

function mostrar(v) {
  VISTA = v;
  $$('.nav [data-vista]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.vista === v)));
  $$('.vista').forEach(s => { s.hidden = s.id !== 'v-' + v; });
  if (v === 'produtos') ED ? desenharEditor() : desenharLista();
  else if (v === 'categorias') desenharCategorias();
  else if (v === 'aparencia') abrirAparencia();
  else if (v === 'loja') desenharLoja();
}
$('.nav').addEventListener('click', e => { const b = e.target.closest('[data-vista]'); if (b) ir('#' + b.dataset.vista); });

/* ───────────── Conexão ───────────── */
function desenharConexao() {
  $('#conexao').innerHTML = (GH.token
    ? '<span><i class="bola on"></i>' + (salvando ? '<b>Salvando…</b>' : 'Conectado') + '</span><button class="b" data-a="sair">Desconectar</button>'
    : '<span><i class="bola"></i>Não conectado</span><button class="b p" data-a="conectar">Conectar para salvar</button>') +
    '<span class="links-topo"><a href="fada-fit.html" target="_blank" rel="noopener">Abrir o site</a><a href="https://app.pagescms.org" target="_blank" rel="noopener">Pages CMS</a></span>';
}
let depoisDeConectar = null;
function abrirConectar(motivo, depois) {
  depoisDeConectar = depois || null;
  $('#g-link').href = GH.linkNovoToken(); $('#g-repo').textContent = GH.REPO.repo;
  $('#g-motivo').textContent = (motivo ? motivo + ' ' : '') + 'O painel precisa de uma chave de acesso do GitHub (token). Você cria uma vez e ela fica guardada só neste aparelho.';
  $('#g-erro').hidden = true; $('#g-token').value = ''; $('#conectar').hidden = false; setTimeout(() => $('#g-token').focus(), 30);
}
$('#g-cancel').onclick = () => { $('#conectar').hidden = true; depoisDeConectar = null; };
$('#g-ok').onclick = async () => {
  const t = $('#g-token').value.trim(), err = $('#g-erro'), b = $('#g-ok');
  if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(t)) { err.textContent = 'Esse código não parece uma chave do GitHub. Ela começa com github_pat_.'; err.hidden = false; return; }
  b.disabled = true; b.textContent = 'Conferindo…';
  try {
    await GH.testar(t); GH.salvarToken(t, $('#g-lembrar').checked);
    $('#conectar').hidden = true; toast('Conectado. Agora o painel salva direto no site.');
    avisarAparencia();
    if (!sujo()) { await carregar(); rota(); } else desenharConexao();
    const d = depoisDeConectar; depoisDeConectar = null; if (d) d();
  } catch (e) { err.textContent = e.status === 401 ? 'O GitHub não aceitou essa chave. Confira se copiou o código inteiro.' : GH.mensagemErro(e); err.hidden = false; }
  finally { b.disabled = false; b.textContent = 'Conectar'; }
};
function setSalvando(v) { salvando = v; desenharConexao(); $$('[data-a^="salvar"],[data-a="excluir"]').forEach(b => { b.disabled = v; }); const s = $('[data-a^="salvar"]'); if (s) s.textContent = v ? 'Salvando…' : 'Salvar'; }

/* ───────────── Lista de produtos ───────────── */
let BUSCA = '';
function desenharLista() {
  desenharConexao();
  const q = semAcento(BUSCA.trim().toLowerCase());
  const lista = PROD.filter(p => !q || semAcento(String(p.nome || p.id).toLowerCase()).includes(q));
  $('#v-produtos').innerHTML = '<div class="barra"><input class="busca" id="busca" type="search" placeholder="Buscar produto pelo nome" aria-label="Buscar produto pelo nome" value="' + esc(BUSCA) + '"><button class="b p" data-a="novo">+ Novo produto</button></div>' +
    (lista.map(p => {
      const c0 = (p.cores || [])[0] || {}, f = norm(p.foto) || norm(c0.foto), e = norm(p.foto) ? p.enquadramento : c0.enquadramento;
      const n = lugaresProduto(p).filter(l => norm(l.obj.foto)).length;
      return '<button class="linha" data-a="abrir" data-id="' + esc(p.id) + '"><span class="mini">' + (f ? imgTag(f, e, p.nome) : '') + '</span><span class="info"><b>' + esc(p.nome || p.id) + (p.ativo === false ? '<span class="etq">Escondido no site</span>' : '') + '</b><small>' + (precoBR(p.preco) ? esc(precoBR(p.preco)) + ' · ' : '') + (n === 1 ? '1 foto' : n + ' fotos') + '</small><span class="dots">' + (p.cores || []).map(c => '<i style="background:' + esc(hexOk(c && c.hex) || '#ddd') + '" title="' + esc(c && c.nome) + '"></i>').join('') + '</span></span><span class="seta" aria-hidden="true">›</span></button>';
    }).join('') || '<p class="vazio-lista">' + (q ? 'Nenhum produto com esse nome.' : 'Nenhum produto cadastrado ainda. Toque em + Novo produto.') + '</p>') +
    '<p class="rodape">Depois de salvar, o site atualiza em 1 a 3 minutos. Os produtos também podem ser editados no Pages CMS.</p>';
  const b = $('#busca'); b.oninput = () => { BUSCA = b.value; const pos = b.selectionStart; desenharLista(); const nb = $('#busca'); nb.focus(); try { nb.setSelectionRange(pos, pos); } catch (x) {} };
}

/* ───────────── Editor de produto ───────────── */
const novaCor = () => ({ nome: '', hex: '', foto: '', galeria: [], tamanhos: [], esgotados: [] });
const novoProduto = () => ({ id: '', nome: '', categoria: '', preco: null, promocao: false, precoAntigo: null, conjunto: '', precoConjunto: null, descricao: '', destaque: false, ativo: true, foto: '', cores: [novaCor()], tamanhos: [] });
function abrirProduto(id) {
  if (ED && ((id === 'novo' && !ED.orig) || ED.orig === id)) return;
  if (id === 'novo') { const p = novoProduto(); ED = { orig: null, base: null, p, inicial: JSON.stringify(p), idManual: false }; return; }
  const p = PROD.find(x => x.id === id);
  if (!p) { toast('Não encontrei esse produto. Ele pode ter sido apagado.', true); ED = null; history.replaceState(null, '', '#produtos'); HASH = location.hash; return; }
  ED = { orig: p.id, base: clone(p), p: clone(p), inicial: JSON.stringify(p), idManual: true };
}
const caminho = k => k.split('.').map(x => /^\d+$/.test(x) ? +x : x);
const pegar = (o, path) => path.reduce((a, k) => a == null ? a : a[k], o);
function por(o, path, v) { const ult = path[path.length - 1]; const pai = pegar(o, path.slice(0, -1)); if (pai) pai[ult] = v; }

const campo = (c, rot, html, ajuda, cls) => '<div class="cp' + (cls ? ' ' + cls : '') + '"><label for="f-' + esc(c) + '">' + rot + '</label>' + html + (ajuda ? '<small>' + ajuda + '</small>' : '') + '</div>';
const inTexto = (c, v, extra) => '<input class="in" id="f-' + esc(c) + '" data-c="' + esc(c) + '" value="' + esc(v == null ? '' : v) + '"' + (extra || '') + '>';
const inPreco = (c, v) => '<div class="din"><span>R$</span><input class="in" id="f-' + esc(c) + '" data-c="' + esc(c) + '" data-t="num" inputmode="decimal" placeholder="0,00" value="' + esc(v == null || v === '' ? '' : String(v).replace('.', ',')) + '"></div>';
const chave = (c, v, rot, ajuda) => '<label class="chave"><input type="checkbox" data-c="' + esc(c) + '" data-t="bool"' + (v ? ' checked' : '') + '><i></i><span><b>' + rot + '</b>' + (ajuda ? '<small>' + ajuda + '</small>' : '') + '</span></label>';
const chips = (c, valores, opcoes, cls) => '<div class="chips' + (cls ? ' ' + cls : '') + '" data-grupo="' + esc(c) + '">' + opcoes.map(t => '<label><input type="checkbox" data-c="' + esc(c) + '" data-t="lista" value="' + esc(t) + '"' + ((valores || []).includes(t) ? ' checked' : '') + '><span>' + esc(t) + '</span></label>').join('') + '</div>';

function slotFoto(k, obj, rot, tipo) {
  const f = norm(obj && obj.foto);
  return '<div class="foto"><div class="slot-ph' + (tipo === 'c' ? ' c34' : '') + '" role="button" tabindex="0" data-drop data-a="' + (f ? 'crop' : 'trocar') + '" data-k="' + esc(k) + '" aria-label="' + (f ? 'Recortar ' : 'Enviar ') + esc(rot) + '">' +
    (f ? imgTag(f, obj.enquadramento, rot) + (NOVAS[f] ? '<span class="pend-tag">Nova</span>' : '') : '<span class="vazio">Toque ou arraste<br>uma foto</span>') + '</div>' +
    '<b>' + esc(rot) + '</b><div class="slot-b">' +
    (f ? '<button class="b" data-a="crop" data-k="' + esc(k) + '">Recortar</button><button class="b" data-a="trocar" data-k="' + esc(k) + '">Trocar</button><button class="x" data-a="tirar" data-k="' + esc(k) + '" aria-label="Remover ' + esc(rot) + '" title="Remover foto">×</button>'
       : '<button class="b" data-a="trocar" data-k="' + esc(k) + '">Enviar foto</button>') + '</div></div>';
}

function desenharEditor() {
  desenharConexao();
  const p = ED.p, novo = !ED.orig;
  const cats = CATS.map(c => '<option value="' + esc(c.id) + '"' + (p.categoria === c.id ? ' selected' : '') + '>' + esc(c.nome || c.id) + '</option>').join('');
  const cores = (p.cores || []).map((c, i) => {
    const grade = (c.tamanhos && c.tamanhos.length) ? c.tamanhos : (p.tamanhos || []);
    const hx = hexOk(c.hex);
    return '<div class="cor" data-cor="' + i + '"><div class="cor-h"><span class="bolinha" style="background:' + esc(hx || '#fff') + '"></span><b>' + esc(c.nome || 'Cor ' + (i + 1)) + '</b>' +
      (i > 0 ? '<button class="b" data-a="corsobe" data-i="' + i + '" aria-label="Mover para cima" title="Mover para cima">↑</button>' : '') +
      (i < p.cores.length - 1 ? '<button class="b" data-a="cordesce" data-i="' + i + '" aria-label="Mover para baixo" title="Mover para baixo">↓</button>' : '') +
      (p.cores.length > 1 ? '<button class="b perigo" data-a="cortira" data-i="' + i + '">Remover cor</button>' : '') + '</div>' +
      '<div class="campos">' +
        campo('cores.' + i + '.nome', 'Nome da cor', inTexto('cores.' + i + '.nome', c.nome, ' placeholder="Ex.: Rosé" autocomplete="off"')) +
        '<div class="cp"><label for="f-cores.' + i + '.hex">Cor da bolinha</label><div class="hexrow"><label class="amostra" style="background:' + esc(hx || '#fff') + '" title="Tocar para escolher a cor"><input type="color" data-c="cores.' + i + '.hex" data-t="cor" value="' + esc((hx || '#CCCCCC').toLowerCase()) + '" aria-label="Escolher a cor"></label>' +
          '<input class="in" id="f-cores.' + i + '.hex" data-c="cores.' + i + '.hex" data-t="hex" maxlength="7" spellcheck="false" autocomplete="off" placeholder="#RRGGBB" value="' + esc(c.hex || '') + '"></div><small>Toque no quadrado para escolher, ou cole o código.</small></div>' +
      '</div>' +
      '<p class="sub">Fotos desta cor</p><div class="fotos">' +
        slotFoto('p.cores.' + i, c, 'Foto da cor', 'p') +
        (c.galeria || []).map((g, j) => slotFoto('p.cores.' + i + '.galeria.' + j, g, 'Foto ' + (j + 2), 'p')).join('') +
        '<div class="foto"><button class="novo-ph" data-drop data-a="addgal" data-i="' + i + '"><span>+</span>Adicionar fotos<br><small>Costas, detalhes…</small></button></div>' +
      '</div>' +
      '<p class="sub">Tamanhos esgotados nesta cor</p>' + (grade.length ? chips('cores.' + i + '.esgotados', c.esgotados, grade, 'esg') + '<small style="display:block;color:var(--muted);font-size:12px;margin-top:6px">Marque o que acabou. Aparece riscado no site quando a cliente escolhe esta cor.</small>' : '<small style="color:var(--muted)">Escolha antes os tamanhos da grade.</small>') +
      '<details class="av"' + ((c.tamanhos || []).length ? ' open' : '') + '><summary>Esta cor tem menos tamanhos que o modelo?</summary>' + chips('cores.' + i + '.tamanhos', c.tamanhos, TAMANHOS) + '<small style="display:block;color:var(--muted);font-size:12px;margin-top:6px">Quase sempre fica vazio. Vazio = usa os tamanhos da grade do produto.</small></details>' +
      '</div>';
  }).join('');

  $('#v-produtos').innerHTML =
    '<button class="voltar" data-a="voltar">← Todos os produtos</button>' +
    '<h1 class="titulo-ed" id="titulo-ed">' + esc(p.nome || 'Novo produto') + '</h1>' +
    '<div class="bloco"><h2>Informações</h2><div class="campos">' +
      campo('nome', 'Nome do produto', inTexto('nome', p.nome, ' placeholder="Ex.: Legging Cintura Alta Rosé" autocomplete="off"'), '', 'inteiro') +
      campo('descricao', 'Descrição', '<textarea class="in" id="f-descricao" data-c="descricao">' + esc(p.descricao || '') + '</textarea>', '', 'inteiro') +
      campo('categoria', 'Categoria', '<select class="in" id="f-categoria" data-c="categoria"><option value="">Automática (pelo nome do produto)</option>' + cats + '</select>', 'Automática: "Legging…" vai para Leggings, "Top…" para Tops.') +
      campo('conjunto', 'Nome do conjunto (opcional)', inTexto('conjunto', p.conjunto, ' placeholder="Ex.: Gringa" autocomplete="off"'), 'Escreva o mesmo nome em todas as peças do conjunto.') +
      '<div class="cp">' + chave('ativo', p.ativo !== false, 'Mostrar no site', 'Desligue para esconder sem apagar.') + '</div>' +
      '<div class="cp">' + chave('destaque', !!p.destaque, 'Selo "Mais vendido"', 'Mostra o selo e coloca em Mais vendidos.') + '</div>' +
    '</div></div>' +
    '<div class="bloco"><h2>Preço</h2><div class="campos">' +
      campo('preco', 'Preço de atacado por peça', inPreco('preco', p.preco), 'Vazio = não mostra preço.') +
      campo('precoConjunto', 'Preço desta peça no conjunto (opcional)', inPreco('precoConjunto', p.precoConjunto), 'Só se quiser desconto para quem leva o conjunto.') +
      '<div class="cp">' + chave('promocao', !!p.promocao, 'Selo "Promoção"', 'Mostra o selo e o preço antigo riscado.') + '</div>' +
      '<div id="box-antigo"' + (p.promocao ? '' : ' hidden') + '>' + campo('precoAntigo', 'Preço antigo, sem desconto', inPreco('precoAntigo', p.precoAntigo), 'Aparece riscado ao lado do preço atual.') + '</div>' +
    '</div></div>' +
    '<div class="bloco"><h2>Tamanhos da grade</h2><p class="ajuda">Todos os tamanhos que o modelo tem. O que estiver esgotado você marca em cada cor.</p>' + chips('tamanhos', p.tamanhos, TAMANHOS) + '</div>' +
    '<div class="bloco"><h2>Foto da vitrine</h2><p class="ajuda">Aparece no card da loja. Se ficar vazia, o site usa a foto da primeira cor. Todas as fotos do produto aparecem na página dele, qualquer que seja a cor escolhida.</p><div class="fotos">' + slotFoto('p', p, 'Foto da vitrine', 'p') + '</div></div>' +
    '<div class="bloco"><h2>Cores e fotos</h2>' + cores + '<button class="b" data-a="addcor">+ Adicionar cor</button></div>' +
    '<div class="bloco"><details class="av" style="border:0;margin:0;padding:0"><summary>Opções avançadas</summary>' +
      campo('id', 'Código do produto (endereço da página)', inTexto('id', p.id, ' autocomplete="off" spellcheck="false"'), novo ? 'Criado sozinho a partir do nome. Só letras minúsculas, números e hífen.' : 'Não mude depois de divulgar o link do produto.') +
    '</details></div>' +
    '<div class="salvar"><p id="st"></p><div class="bs">' + (novo ? '' : '<button class="b perigo" data-a="excluir">Excluir</button>') + '<button class="b p" data-a="salvar">Salvar</button></div></div>';
  atualizarStatus();
}
function atualizarStatus() {
  const st = $('#st'); if (!st) return;
  const s = sujo(), nNovas = ED ? fotosDe(ED.p).filter(f => NOVAS[f]).length : CATED ? fotosDe(CATED.d).filter(f => NOVAS[f]).length : 0;
  st.textContent = s ? (nNovas ? 'Alterações e ' + (nNovas === 1 ? '1 foto nova' : nNovas + ' fotos novas') + ' ainda não salvas' : 'Alterações ainda não salvas') : (ED && !ED.orig ? 'Preencha e toque em Salvar' : 'Tudo salvo');
}

/* Digitação e escolhas nos formulários (produto, categorias e loja) */
function alvoForm() { return VISTA === 'produtos' ? ED && ED.p : VISTA === 'categorias' ? CATED && CATED.d : VISTA === 'loja' ? LOJAED && LOJAED.d : null; }
function aoMudar(e) {
  const t = e.target, c = t.dataset && t.dataset.c, raiz = alvoForm(); if (!c || !raiz) return;
  const path = caminho(c), tipo = t.dataset.t;
  let redesenhar = false;
  if (tipo === 'bool') por(raiz, path, t.checked);
  else if (tipo === 'lista') { por(raiz, path, $$('[data-c="' + c + '"]:checked').map(x => x.value)); redesenhar = /tamanhos$/.test(c) && VISTA === 'produtos'; }
  else if (tipo === 'num') { const v = t.value.trim(), x = lerNumero(v); por(raiz, path, v === '' ? null : isNaN(x) ? v : x); t.classList.toggle('erro', v !== '' && isNaN(x)); }
  else if (tipo === 'cor') { const h = t.value.toUpperCase(); por(raiz, path, h); const box = t.closest('.cor'); const tx = box && box.querySelector('[data-t="hex"]'); if (tx) { tx.value = h; tx.classList.remove('erro'); } pintarCor(box, h); }
  else if (tipo === 'hex') { const h = hexOk(t.value); por(raiz, path, h || t.value.trim()); t.classList.toggle('erro', !!t.value.trim() && !h); if (h) { const box = t.closest('.cor'); const ci = box && box.querySelector('[data-t="cor"]'); if (ci) ci.value = h.toLowerCase(); pintarCor(box, h); } }
  else if (tipo === 'palavras') por(raiz, path, t.value.split(',').map(x => x.trim()).filter(Boolean));
  else por(raiz, path, t.value);

  if (VISTA === 'produtos') {
    if (c === 'nome') { $('#titulo-ed').textContent = t.value.trim() || 'Novo produto'; if (!ED.idManual) { ED.p.id = slug(t.value); const i = $('[data-c="id"]'); if (i) i.value = ED.p.id; } }
    if (c === 'id') { ED.idManual = true; }
    if (c === 'promocao') $('#box-antigo').hidden = !t.checked;
    if (/^cores\.\d+\.nome$/.test(c)) { const b = t.closest('.cor').querySelector('.cor-h b'); b.textContent = t.value.trim() || 'Cor ' + (path[1] + 1); }
    if (redesenhar) desenharEditor();
  }
  atualizarStatus();
}
function pintarCor(box, h) { if (!box) return; const a = box.querySelector('.amostra'), b = box.querySelector('.bolinha'); if (a) a.style.background = h; if (b) b.style.background = h; }
document.addEventListener('input', e => { if (e.target.closest('.vista') && e.target.type !== 'checkbox' && e.target.tagName !== 'SELECT') aoMudar(e); });
document.addEventListener('change', e => { if (e.target.closest('.vista') && (e.target.type === 'checkbox' || e.target.tagName === 'SELECT')) aoMudar(e); });

/* Validação antes de salvar o produto */
function validar(p) {
  const er = [];
  const foco = (c, m) => er.push({ c, m });
  if (!String(p.nome || '').trim()) foco('nome', 'Escreva o nome do produto.');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || '')) foco('id', 'O código do produto (em Opções avançadas) só pode ter letras minúsculas sem acento, números e hífen.');
  if (!(p.tamanhos || []).length) foco('tamanhos', 'Escolha pelo menos um tamanho da grade.');
  ['preco', 'precoAntigo', 'precoConjunto'].forEach(k => { const v = p[k]; if (typeof v === 'string' && v.trim() && isNaN(lerNumero(v))) foco(k, 'Confira o preço: use só números, com vírgula nos centavos. Ex.: 144,90'); });
  if (!(p.cores || []).length) foco('', 'Adicione pelo menos uma cor.');
  (p.cores || []).forEach((c, i) => {
    if (!String(c.nome || '').trim()) foco('cores.' + i + '.nome', 'Escreva o nome da cor ' + (i + 1) + '.');
    if (!hexOk(c.hex)) foco('cores.' + i + '.hex', 'Escolha a cor da bolinha da cor ' + (c.nome || i + 1) + '.');
  });
  return er;
}
function mostrarErro(er) {
  toast(er.m, true);
  const el = er.c && ($('[data-c="' + er.c + '"][data-t="hex"]') || $('[data-c="' + er.c + '"]'));
  if (el) { const d = el.closest('details'); if (d) d.open = true; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (el.focus) setTimeout(() => el.focus({ preventScroll: true }), 300); el.classList && el.classList.add('erro'); }
}
/* Deixa o produto no mesmo formato que o Pages CMS grava */
function limparFoto(o) { o.foto = norm(o.foto); if (!o.foto) delete o.enquadramento; else if (o.enquadramento) o.enquadramento = enqLimpo(o.enquadramento); }
function limparProduto(d) {
  const s = v => String(v == null ? '' : v).trim();
  const n = v => { if (v === '' || v == null) return null; const x = typeof v === 'number' ? v : lerNumero(v); return isNaN(x) ? null : Math.round(x * 100) / 100; };
  const o = clone(d);
  o.nome = s(d.nome); o.id = s(d.id); o.descricao = s(d.descricao); o.categoria = s(d.categoria);
  o.preco = n(d.preco); o.precoAntigo = n(d.precoAntigo);
  o.promocao = !!d.promocao; o.destaque = !!d.destaque; o.ativo = d.ativo !== false;
  if (s(d.conjunto)) { o.conjunto = s(d.conjunto); o.precoConjunto = n(d.precoConjunto); } else { delete o.conjunto; delete o.precoConjunto; }
  limparFoto(o);
  o.tamanhos = TAMANHOS.filter(t => (d.tamanhos || []).includes(t));
  o.cores = (d.cores || []).map(c => {
    const x = clone(c); x.nome = s(c.nome); x.hex = hexOk(c.hex) || s(c.hex); limparFoto(x);
    x.galeria = (c.galeria || []).filter(g => g && norm(g.foto)).map(g => { const y = clone(g); limparFoto(y); return y; });
    x.tamanhos = TAMANHOS.filter(t => (c.tamanhos || []).includes(t));
    const grade = x.tamanhos.length ? x.tamanhos : o.tamanhos;
    x.esgotados = TAMANHOS.filter(t => (c.esgotados || []).includes(t) && grade.includes(t));
    return x;
  });
  return o;
}

let forcarProximo = false;
async function salvarProduto() {
  if (salvando) return;
  if (!GH.token) { abrirConectar('Para salvar no site, conecte o painel ao GitHub.', salvarProduto); return; }
  if (!ED.idManual && !ED.p.id) ED.p.id = slug(ED.p.nome);
  const er = validar(ED.p); if (er.length) { mostrarErro(er[0]); return; }
  const forcar = forcarProximo; forcarProximo = false;
  setSalvando(true);
  try {
    const p = limparProduto(ED.p), orig = ED.orig, base = ED.base;
    await garantirNomesLivres(p);
    const arquivos = fotosDe(p).filter(f => NOVAS[f]).map(f => ({ caminho: f, base64: NOVAS[f].base64 }));
    const [dados] = await GH.commit({
      arquivos,
      mensagem: (orig ? 'Produto atualizado pelo painel: ' : 'Produto novo pelo painel: ') + p.nome,
      json: [{ caminho: ARQ.p, mudar(d) {
        const l = listaEm(d, 'produtos');
        if (orig) {
          const i = l.findIndex(x => x && x.id === orig);
          if (i < 0) throw new Error('Este produto foi apagado em outro lugar (no Pages CMS?). Recarregue a página.');
          if (!forcar && base && JSON.stringify(l[i]) !== JSON.stringify(base)) throw Object.assign(new Error(''), { conflito: true });
          if (p.id !== orig && l.some(x => x && x.id === p.id)) throw new Error('Já existe outro produto com o código "' + p.id + '". Escolha outro em Opções avançadas.');
          l[i] = p;
        } else {
          const raiz = p.id; let id = raiz, k = 2;
          while (l.some(x => x && x.id === id)) id = raiz + '-' + k++;
          p.id = id; l.push(p);
        }
      } }]
    });
    arquivos.forEach(a => delete NOVAS[a.caminho]);
    PROD = listaDe(dados, 'produtos').filter(x => x && x.id);
    ED = { orig: p.id, base: clone(p), p: clone(p), inicial: JSON.stringify(p), idManual: true };
    history.replaceState(null, '', '#produto/' + encodeURIComponent(p.id)); HASH = location.hash;
    desenharEditor();
    toast('Salvo! O site atualiza em 1 a 3 minutos.');
  } catch (e) {
    if (e.conflito) { forcarProximo = true; toast('Este produto foi alterado em outro lugar (no Pages CMS?) depois que você abriu. Toque em Salvar de novo para gravar a versão que está aqui, ou recarregue a página para ver a outra.', true); }
    else toast(GH.mensagemErro(e), true);
  } finally { setSalvando(false); }
}
async function excluirProduto() {
  if (salvando || !ED || !ED.orig) return;
  if (!GH.token) { abrirConectar('Para excluir, conecte o painel ao GitHub.'); return; }
  if (!confirmar('Excluir "' + (ED.base.nome || ED.orig) + '" do site?', 'Toque de novo em Excluir para confirmar.')) return;
  setSalvando(true);
  try {
    const orig = ED.orig, nome = ED.base.nome || orig;
    const [dados] = await GH.commit({ mensagem: 'Produto excluído pelo painel: ' + nome, json: [{ caminho: ARQ.p, mudar(d) { const l = listaEm(d, 'produtos'); const i = l.findIndex(x => x && x.id === orig); if (i >= 0) l.splice(i, 1); } }] });
    PROD = listaDe(dados, 'produtos').filter(x => x && x.id);
    ED = null; history.replaceState(null, '', '#produtos'); HASH = location.hash; mostrar('produtos');
    toast('"' + nome + '" foi excluído. As fotos continuam guardadas na pasta de imagens.');
  } catch (e) { toast(GH.mensagemErro(e), true); } finally { setSalvando(false); }
}

/* ───────────── Fotos nos formulários (produto e categorias) ───────────── */
/* k: "p" (vitrine), "p.cores.0" (foto da cor), "p.cores.0.galeria.1" (mais fotos), "c.2" (categoria) */
function alvoFoto(k) {
  if (k.startsWith('c.')) { const i = +k.slice(2), c = CATED.d[i]; return { obj: c, tipo: 'c', item: c, titulo: c.nome || c.id, rot: 'Foto da categoria', sugestao: 'categoria-' + (c.id || c.nome) }; }
  const path = k === 'p' ? [] : caminho(k.slice(2)), obj = path.length ? pegar(ED.p, path) : ED.p;
  const cor = path[0] === 'cores' ? ED.p.cores[path[1]] : null, gal = path[2] === 'galeria';
  const rot = !path.length ? 'Foto da vitrine' : 'Cor ' + (cor.nome || path[1] + 1) + (gal ? ' · Foto ' + (path[3] + 2) : ' · Foto da cor');
  return { obj, path, tipo: 'p', item: ED.p, titulo: ED.p.nome || 'Novo produto', rot, gal, sugestao: (ED.p.id || slug(ED.p.nome) || 'produto') + (cor ? '-' + (cor.nome || 'cor') : '') + (gal ? '-' + (path[3] + 2) : '') };
}
function redesenharForm() { if (VISTA === 'produtos' && ED) desenharEditor(); else if (VISTA === 'categorias') desenharCategorias(); }
function enquadrar(k) {
  const a = alvoFoto(k), f = norm(a.obj.foto); if (!f) return;
  const iguais = a.tipo === 'p' && lugaresProduto(ED.p).filter(l => norm(l.obj.foto) === f).length > 1;
  abrirCrop({ src: srcDe(f), foto: f, enq: a.obj.enquadramento, tipo: a.tipo, item: a.item, titulo: a.titulo, sub: a.rot, iguais,
    ok: (enq, todos) => {
      a.obj.enquadramento = enq;
      if (todos && iguais) lugaresProduto(ED.p).forEach(l => { if (norm(l.obj.foto) === f) l.obj.enquadramento = { ...enq }; });
      redesenharForm();
    } });
}
/* Escolher arquivo(s) e abrir o recorte de cada foto, uma depois da outra */
let aoEscolher = null;
function escolher(multi, fn) { const i = $('#arquivo'); i.multiple = !!multi; i.value = ''; aoEscolher = fn; i.click(); }
$('#arquivo').addEventListener('change', e => { const fs = [...(e.target.files || [])]; const fn = aoEscolher; aoEscolher = null; if (fs.length && fn) fn(fs); });
async function fotoNova(file, a, sub, aplicar) {
  let prep;
  try { prep = await prepararFoto(file); } catch (err) { toast(err.message, true); return; }
  return new Promise(fim => {
    abrirCrop({ src: prep.url, enq: null, tipo: a.tipo, item: a.item, titulo: a.titulo, sub, iguais: false,
      ok: enq => { const c = nomeArquivo(prep, a.sugestao); BLOB[c] = prep.url; NOVAS[c] = { base64: prep.base64 }; aplicar(c, enq); redesenharForm(); fim(true); },
      cancelar: () => { URL.revokeObjectURL(prep.url); fim(false); } });
  });
}
function trocar(k, files) {
  const go = fs => { const a = alvoFoto(k); fotoNova(fs[0], a, a.rot + ' · Foto nova', (c, enq) => { a.obj.foto = c; a.obj.enquadramento = enq; }); };
  files ? go(files) : escolher(false, go);
}
function adicionarGaleria(i, files) {
  const go = async fs => {
    for (let n = 0; n < fs.length; n++) {
      const cor = ED.p.cores[i]; if (!cor) return;
      if (!Array.isArray(cor.galeria)) cor.galeria = [];
      const j = cor.galeria.length;
      const a = { tipo: 'p', item: ED.p, titulo: ED.p.nome || 'Novo produto', sugestao: (ED.p.id || slug(ED.p.nome) || 'produto') + '-' + (cor.nome || 'cor') + '-' + (j + 2) };
      await fotoNova(fs[n], a, 'Cor ' + (cor.nome || i + 1) + ' · Foto ' + (j + 2) + (fs.length > 1 ? ' (' + (n + 1) + ' de ' + fs.length + ')' : ''), (c, enq) => { cor.galeria.push({ foto: c, enquadramento: enq }); });
    }
  };
  files ? go(files) : escolher(true, go);
}
function tirar(k) {
  const a = alvoFoto(k);
  if (a.gal) { pegar(ED.p, a.path.slice(0, 3)).splice(a.path[3], 1); }
  else { a.obj.foto = ''; delete a.obj.enquadramento; }
  redesenharForm();
}
/* Arrastar e soltar fotos do computador */
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return; e.preventDefault(); d.classList.add('arraste'); });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) d.classList.remove('arraste'); });
document.addEventListener('drop', e => {
  const d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return; e.preventDefault(); d.classList.remove('arraste');
  const fs = [...(e.dataTransfer.files || [])].filter(f => /^image\//.test(f.type)); if (!fs.length) return;
  if (d.dataset.a === 'addgal') adicionarGaleria(+d.dataset.i, fs); else trocar(d.dataset.k, fs);
});

/* ───────────── Botões ───────────── */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a, k = b.dataset.k, i = +b.dataset.i;
  if (a === 'conectar') abrirConectar();
  else if (a === 'sair') { if (confirmar('Desconectar este aparelho do GitHub?', 'Toque de novo para confirmar.')) { GH.sair(); desenharConexao(); avisarAparencia(); toast('Desconectado.'); } }
  else if (a === 'novo') ir('#produto/novo');
  else if (a === 'abrir') ir('#produto/' + encodeURIComponent(b.dataset.id));
  else if (a === 'voltar') ir('#produtos');
  else if (a === 'salvar') salvarProduto();
  else if (a === 'excluir') excluirProduto();
  else if (a === 'salvarcat') salvarCategorias();
  else if (a === 'salvarloja') salvarLoja();
  else if (a === 'crop') enquadrar(k);
  else if (a === 'trocar') trocar(k);
  else if (a === 'tirar') tirar(k);
  else if (a === 'addgal') adicionarGaleria(i);
  else if (a === 'addcor') { ED.p.cores.push(novaCor()); desenharEditor(); const n = $$('.cor'); const ult = n[n.length - 1]; if (ult) { ult.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => ult.querySelector('input').focus({ preventScroll: true }), 300); } }
  else if (a === 'corsobe' || a === 'cordesce') { const c = ED.p.cores, j = a === 'corsobe' ? i - 1 : i + 1; [c[i], c[j]] = [c[j], c[i]]; desenharEditor(); }
  else if (a === 'cortira') { const c = ED.p.cores[i]; const temFoto = fotosDe(c).length; if (temFoto && !confirmar('Remover a cor ' + (c.nome || i + 1) + ' e as fotos dela deste produto?', 'Toque de novo para confirmar.')) return; ED.p.cores.splice(i, 1); desenharEditor(); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.slot-ph[role="button"]')) { e.preventDefault(); e.target.click(); } });

/* ───────────── Categorias ───────────── */
function desenharCategorias() {
  desenharConexao();
  if (!CATED) CATED = { d: clone(CATS), inicial: JSON.stringify(CATS) };
  $('#v-categorias').innerHTML = '<h1 class="titulo-ed" style="margin-top:22px">Categorias</h1>' +
    '<p style="color:var(--muted);margin:-6px 0 16px">Aparecem na página inicial, em "Compre por categoria". O formato da foto no site é 3:4.</p>' +
    CATED.d.map((c, i) => '<div class="bloco"><div class="campos" style="grid-template-columns:150px minmax(0,1fr)"><div class="fotos" style="grid-template-columns:1fr">' + slotFoto('c.' + i, c, 'Foto da categoria', 'c') + '</div><div style="display:grid;gap:14px;align-content:start">' +
      campo('c' + i + 'n', 'Nome da categoria', '<input class="in" id="f-c' + i + 'n" data-c="' + i + '.nome" value="' + esc(c.nome || '') + '">') +
      campo('c' + i + 'p', 'Palavras que identificam a categoria', '<input class="in" id="f-c' + i + 'p" data-c="' + i + '.palavras" data-t="palavras" value="' + esc((c.palavras || []).join(', ')) + '">', 'Separe por vírgula. Se o nome do produto tiver uma destas palavras, ele entra nesta categoria sozinho.') +
    '</div></div></div>').join('') +
    '<p class="rodape">Para criar ou apagar categorias, use o Pages CMS (veja o README).</p>' +
    '<div class="salvar"><p id="st"></p><div class="bs"><button class="b p" data-a="salvarcat">Salvar</button></div></div>';
  atualizarStatus();
}
async function salvarCategorias() {
  if (salvando) return;
  if (!GH.token) { abrirConectar('Para salvar no site, conecte o painel ao GitHub.', salvarCategorias); return; }
  setSalvando(true);
  try {
    const d = clone(CATED.d);
    d.forEach(c => { c.nome = String(c.nome || '').trim(); limparFoto(c); });
    await garantirNomesLivres(d);
    const arquivos = fotosDe(d).filter(f => NOVAS[f]).map(f => ({ caminho: f, base64: NOVAS[f].base64 }));
    const [dados] = await GH.commit({ arquivos, mensagem: 'Categorias atualizadas pelo painel', json: [{ caminho: ARQ.c, mudar(j) {
      const l = listaEm(j, 'categorias');
      d.forEach(c => { const x = l.find(y => y && y.id === c.id); if (!x) return; x.nome = c.nome; x.palavras = c.palavras || []; x.foto = c.foto || ''; if (c.enquadramento) x.enquadramento = c.enquadramento; else delete x.enquadramento; });
    } }] });
    arquivos.forEach(a => delete NOVAS[a.caminho]);
    CATS = listaDe(dados, 'categorias').filter(x => x && x.id); CATED = null; desenharCategorias();
    toast('Salvo! O site atualiza em 1 a 3 minutos.');
  } catch (e) { toast(GH.mensagemErro(e), true); } finally { setSalvando(false); }
}

/* ───────────── Dados da loja ───────────── */
function desenharLoja() {
  desenharConexao();
  if (!LOJAED) LOJAED = { d: clone(LOJA), inicial: JSON.stringify(LOJA) };
  const l = LOJAED.d;
  $('#v-loja').innerHTML = '<h1 class="titulo-ed" style="margin-top:22px">Dados da loja</h1><div class="bloco"><div class="campos">' +
    campo('nome', 'Nome da loja', inTexto('nome', l.nome)) +
    campo('lema', 'Frase da marca', inTexto('lema', l.lema), 'Ex.: Você é o seu padrão') +
    campo('whatsapp', 'WhatsApp', inTexto('whatsapp', l.whatsapp, ' inputmode="numeric" placeholder="5551999999999"'), 'Só números, com 55 (Brasil) e DDD, sem espaços ou traços.') +
    campo('instagram', 'Usuário do Instagram', inTexto('instagram', l.instagram, ' placeholder="fadafit_oficial" autocapitalize="off"'), 'Só o nome de usuário, sem @.') +
    campo('minimoPecas', 'Pedido mínimo (peças)', '<input class="in" id="f-minimoPecas" data-c="minimoPecas" data-t="num" inputmode="numeric" value="' + esc(l.minimoPecas == null ? '' : l.minimoPecas) + '">') +
    campo('aviso', 'Aviso da faixa no topo', inTexto('aviso', l.aviso), '', 'inteiro') +
    '<div class="cp">' + chave('mostrarPreco', l.mostrarPreco !== false, 'Mostrar preços no site') + '</div>' +
    '</div></div><div class="salvar"><p id="st"></p><div class="bs"><button class="b p" data-a="salvarloja">Salvar</button></div></div>';
  atualizarStatus();
}
async function salvarLoja() {
  if (salvando) return;
  if (!GH.token) { abrirConectar('Para salvar no site, conecte o painel ao GitHub.', salvarLoja); return; }
  const d = clone(LOJAED.d);
  ['nome', 'lema', 'aviso'].forEach(k => { d[k] = String(d[k] || '').trim(); });
  d.whatsapp = String(d.whatsapp || '').replace(/\D/g, ''); d.instagram = String(d.instagram || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
  if (!/^55[0-9]{10,11}$/.test(d.whatsapp)) { mostrarErro({ c: 'whatsapp', m: 'Confira o WhatsApp: só números, começando com 55 e o DDD. Ex.: 5551999999999' }); return; }
  if (d.instagram && !/^[A-Za-z0-9._]+$/.test(d.instagram)) { mostrarErro({ c: 'instagram', m: 'Confira o Instagram: só o nome de usuário, sem @ e sem link.' }); return; }
  const m = parseInt(d.minimoPecas, 10); d.minimoPecas = isNaN(m) || m < 1 ? 1 : m;
  setSalvando(true);
  try {
    const [dados] = await GH.commit({ mensagem: 'Dados da loja atualizados pelo painel', json: [{ caminho: ARQ.l, mudar(j) { Object.assign(j, d); } }] });
    LOJA = dados; LOJAED = null; desenharLoja(); toast('Salvo! O site atualiza em 1 a 3 minutos.');
  } catch (e) { toast(GH.mensagemErro(e), true); } finally { setSalvando(false); }
}

/* ───────────── Cores do site (editor-de-cores.html dentro do painel) ───────────── */
function abrirAparencia() {
  desenharConexao();
  const v = $('#v-aparencia');
  if (!v.querySelector('iframe')) v.innerHTML = '<iframe id="ap-frame" title="Editor de cores do site" src="editor-de-cores.html?painel"></iframe>';
}
function avisarAparencia() { const f = $('#ap-frame'); if (f) try { f.contentWindow.postMessage({ tipo: 'fadafit-conexao' }, location.origin); } catch (e) {} }
addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data) return;
  if (e.data.tipo === 'fadafit-conectar') abrirConectar('Para salvar as cores no site, conecte o painel ao GitHub.', avisarAparencia);
});

/* ───────────── Avisos e confirmação ───────────── */
let tt = 0;
function toast(m, erro) { const t = $('#toast'); t.textContent = m; t.classList.toggle('erro', !!erro); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), erro ? 8000 : 3800); }
/* Confirmação sem janela do navegador: pede um segundo toque no mesmo botão */
let aConfirmar = null;
function confirmar(msg, dica) { const agora = Date.now(); if (aConfirmar && aConfirmar.msg === msg && agora - aConfirmar.t < 5000) { aConfirmar = null; return true; } aConfirmar = { msg, t: agora }; toast(msg + ' ' + (dica || 'Toque de novo para confirmar.')); return false; }

/* ───────────── Recorte da foto (tela cheia) ───────────── */
const C = { W: 0, H: 0, A: 4 / 5, s: 1, ix: 0, iy: 0, f: { x: 0, y: 0, w: 0, h: 0 }, ptr: new Map(), modo: null, op: null };
const stage = $('#stage'), cimg = $('#c-img'), frame = $('#frame');
function abrirCrop(op) {
  C.op = op; C.A = FORMATO[op.tipo]; C.ptr.clear(); C.modo = null;
  $('#c-titulo').textContent = op.titulo; $('#c-sub').textContent = op.sub;
  $('#c-iguais-l').hidden = !op.iguais; $('#c-iguais').checked = true;
  $('#c-load').hidden = false; cimg.style.visibility = 'hidden'; frame.style.visibility = 'hidden';
  $('#crop').hidden = false; document.body.classList.add('travado');
  cimg.onload = () => {
    C.W = cimg.naturalWidth; C.H = cimg.naturalHeight; cimg.style.width = C.W + 'px'; cimg.style.height = C.H + 'px';
    $('#c-load').hidden = true; cimg.style.visibility = ''; $$('#pv img,#pv-mini img').forEach(im => im.src = cimg.src); frame.style.visibility = '';
    deRect(rectDeEnq(op.enq, C.W, C.H, C.A)); stage.focus({ preventScroll: true });
  };
  cimg.onerror = () => { if (op.foto && !cimg.dataset.raw) { cimg.dataset.raw = '1'; cimg.src = GH.raw(op.foto); } else $('#c-load').textContent = 'Não consegui abrir esta foto.'; };
  delete cimg.dataset.raw; $('#c-load').textContent = 'Carregando foto…'; cimg.src = op.src;
  desenharPrevia(op.enq);
}
function fecharCrop(cancelou) { const op = C.op; $('#crop').hidden = true; document.body.classList.remove('travado'); C.op = null; cimg.removeAttribute('src'); if (cancelou && op && op.cancelar) op.cancelar(); }
function alvoFrame() { const r = stage.getBoundingClientRect(), p = r.width < 520 ? 20 : 36, w = Math.max(40, Math.min(r.width - 2 * p, (r.height - 2 * p) * C.A)); return { x: (r.width - w) / 2, y: (r.height - w / C.A) / 2, w, h: w / C.A }; }
function deRect(rc) { C.f = alvoFrame(); C.s = C.f.w / (rc.w * C.W); C.ix = C.f.x - rc.x * C.W * C.s; C.iy = C.f.y - rc.y * C.H * C.s; prender(); atualizar(); }
const rectAtual = () => ({ x: (C.f.x - C.ix) / (C.W * C.s), y: (C.f.y - C.iy) / (C.H * C.s), w: C.f.w / (C.W * C.s), h: C.f.h / (C.H * C.s) });
const sMin = () => Math.max(C.f.w / C.W, C.f.h / C.H);
function prender() { C.s = Math.max(sMin(), C.s); const f = C.f; C.ix = Math.min(f.x, Math.max(f.x + f.w - C.W * C.s, C.ix)); C.iy = Math.min(f.y, Math.max(f.y + f.h - C.H * C.s, C.iy)); }
function zoomEm(k, px, py) { const mn = sMin(), ns = Math.min(mn * ZMAX, Math.max(mn, C.s * k)); k = ns / C.s; C.ix = px - (px - C.ix) * k; C.iy = py - (py - C.iy) * k; C.s = ns; prender(); atualizar(); }
const zoomCentro = k => zoomEm(k, C.f.x + C.f.w / 2, C.f.y + C.f.h / 2);
let raf = 0;
function atualizar() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    cimg.style.transform = 'translate(' + C.ix + 'px,' + C.iy + 'px) scale(' + C.s + ')';
    Object.assign(frame.style, { left: C.f.x + 'px', top: C.f.y + 'px', width: C.f.w + 'px', height: C.f.h + 'px' });
    const e = enqDeRect(rectAtual(), C.W, C.H, C.A); $('#z-val').textContent = Math.round(e.zoom * 100) + '%';
    const s = enqCss(e); $$('#pv img,#pv-mini img').forEach(im => im.style.cssText = s);
  });
}
/* Ao soltar o canto da moldura, a moldura volta ao tamanho cheio e a foto acompanha */
function reencaixar() {
  const t = alvoFrame(), k = t.w / C.f.w; C.ix = t.x + (C.ix - C.f.x) * k; C.iy = t.y + (C.iy - C.f.y) * k; C.s *= k; C.f = t; prender();
  stage.classList.add('anim'); atualizar(); clearTimeout(reencaixar.t); reencaixar.t = setTimeout(() => stage.classList.remove('anim'), 320);
}
function desenharPrevia(enq) {
  const op = C.op, it = op.item, im = '<img src="' + esc(op.src) + '" alt="" style="' + enqCss(enq) + '">';
  if (op.tipo === 'c') { $('#pv').innerHTML = '<div class="ph c34">' + im + '</div><p class="cat-n">' + esc(it.nome || '') + '</p><span class="cat-s">Ver peças</span>'; $('#pv-mini').innerHTML = ''; return; }
  const promo = it.promocao === true, ant = promo && parseFloat(it.precoAntigo) > parseFloat(it.preco) ? precoBR(it.precoAntigo) : '';
  $('#pv').innerHTML = '<div class="ph">' + ((promo || it.destaque) ? '<div class="selos">' + (promo ? '<span class="selo promo">Promoção</span>' : '') + (it.destaque ? '<span class="selo">Mais vendido</span>' : '') + '</div>' : '') + im + '</div><h3>' + esc(it.nome || 'Novo produto') + '</h3>' + (precoBR(it.preco) ? '<div class="preco">' + (ant ? '<s>' + esc(ant) + '</s>' : '') + esc(precoBR(it.preco)) + '</div>' : '') + '<div class="dots">' + (it.cores || []).map(c => '<i style="background:' + esc(hexOk(c && c.hex) || '#ccc') + '"></i>').join('') + '</div>';
  $('#pv-mini').innerHTML = '<div><span style="width:72px">' + im + '</span><small>Miniatura</small></div><div><span style="width:52px">' + im + '</span><small>Carrinho</small></div>';
}
const ponto = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const pares = () => [...C.ptr.values()];
const dist = () => { const [a, b] = pares(); return Math.hypot(a.x - b.x, a.y - b.y); }, meio = () => { const [a, b] = pares(); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
function iniciarPan() { const [p] = pares(); C.modo = p ? { tipo: 'pan', ult: p } : null; }
stage.addEventListener('pointerdown', e => {
  if (!C.op || (e.pointerType === 'mouse' && e.button !== 0)) return; e.preventDefault(); stage.focus({ preventScroll: true });
  try { stage.setPointerCapture(e.pointerId); } catch (x) {} C.ptr.set(e.pointerId, ponto(e));
  const h = e.target.dataset && e.target.dataset.h;
  if (h && C.ptr.size === 1) C.modo = { tipo: 'canto', h, O: { x: h.includes('w') ? C.f.x + C.f.w : C.f.x, y: h.includes('n') ? C.f.y + C.f.h : C.f.y } };
  else if (C.ptr.size === 2) { if (C.modo && C.modo.tipo === 'canto') reencaixar(); C.modo = { tipo: 'pinca', d: dist(), m: meio() }; }
  else if (C.ptr.size === 1) iniciarPan();
  stage.classList.add('arrastando');
});
stage.addEventListener('pointermove', e => {
  if (!C.ptr.has(e.pointerId) || !C.modo) return; const P = ponto(e); C.ptr.set(e.pointerId, P); const m = C.modo;
  if (m.tipo === 'pan') { C.ix += P.x - m.ult.x; C.iy += P.y - m.ult.y; m.ult = P; prender(); atualizar(); }
  else if (m.tipo === 'pinca' && C.ptr.size >= 2) { const d = dist(), mm = meio(); C.ix += mm.x - m.m.x; C.iy += mm.y - m.m.y; zoomEm(d / m.d, mm.x, mm.y); m.d = d; m.m = mm; }
  else if (m.tipo === 'canto') {
    const r = stage.getBoundingClientRect(), O = m.O, sx = m.h.includes('e') ? 1 : -1, sy = m.h.includes('s') ? 1 : -1, A = C.A;
    const L = Math.max(C.ix, 0), R = Math.min(C.ix + C.W * C.s, r.width), T = Math.max(C.iy, 0), B = Math.min(C.iy + C.H * C.s, r.height);
    const maxW = Math.min(sx > 0 ? R - O.x : O.x - L, (sy > 0 ? B - O.y : O.y - T) * A);
    const minW = Math.min(maxW, Math.max(48, visivel(C.W, C.H, A).vw * C.W * C.s / ZMAX));
    const w = Math.min(maxW, Math.max(minW, Math.max(sx * (P.x - O.x), sy * (P.y - O.y) * A)));
    C.f = { x: sx > 0 ? O.x : O.x - w, y: sy > 0 ? O.y : O.y - w / A, w, h: w / A }; atualizar();
  }
});
function soltar(e) {
  if (!C.ptr.has(e.pointerId)) return; C.ptr.delete(e.pointerId); const m = C.modo;
  if (m && m.tipo === 'canto') { C.modo = null; reencaixar(); } else if (C.ptr.size === 1) iniciarPan(); else if (!C.ptr.size) C.modo = null;
  if (!C.ptr.size) stage.classList.remove('arrastando');
}
stage.addEventListener('pointerup', soltar); stage.addEventListener('pointercancel', soltar);
stage.addEventListener('wheel', e => { if (!C.op) return; e.preventDefault(); const P = ponto(e); zoomEm(Math.exp(-e.deltaY * (e.deltaMode === 1 ? .05 : .0018)), P.x, P.y); }, { passive: false });
stage.addEventListener('keydown', e => {
  if (!C.op) return; const d = e.shiftKey ? 40 : 10, mv = { ArrowLeft: [d, 0], ArrowRight: [-d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }[e.key];
  if (mv) { e.preventDefault(); C.ix += mv[0]; C.iy += mv[1]; prender(); atualizar(); } else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomCentro(1.15); } else if (e.key === '-') { e.preventDefault(); zoomCentro(1 / 1.15); }
});
document.addEventListener('keydown', e => { if (!C.op) return; if (e.key === 'Escape') { e.preventDefault(); fecharCrop(true); } else if (e.key === 'Enter' && (e.target === stage || e.target === document.body)) { e.preventDefault(); $('#c-ok').click(); } });
addEventListener('resize', () => { if (C.op && C.W) deRect(rectAtual()); });
$('#z-mais').onclick = () => zoomCentro(1.2); $('#z-menos').onclick = () => zoomCentro(1 / 1.2);
$('#c-reset').onclick = () => { stage.classList.add('anim'); deRect(rectDeEnq(null, C.W, C.H, C.A)); setTimeout(() => stage.classList.remove('anim'), 320); };
$('#c-cancel').onclick = () => fecharCrop(true); $('#c-x').onclick = () => fecharCrop(true);
$('#c-ok').onclick = () => { if (!C.op || !C.W) return; const enq = enqDeRect(rectAtual(), C.W, C.H, C.A), iguais = !$('#c-iguais-l').hidden && $('#c-iguais').checked, op = C.op; fecharCrop(false); op.ok(enq, iguais); };

/* ───────────── Início ───────────── */
desenharConexao();
carregar().then(rota).catch(e => { console.error(e); $('#v-produtos').innerHTML = '<p class="vazio-lista">Não consegui carregar os produtos. Recarregue a página.</p>'; });
})();
