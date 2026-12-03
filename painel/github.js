/* ─────────────────────────────────────────────────────────────────────────────
   CONEXÃO COM O GITHUB (usada pelo painel.html e pelo editor-de-cores.html)

   O painel grava direto nos arquivos do repositório (data/*.json e imagens/)
   usando a API do GitHub com um token que a dona do site cria e cola no painel.
   O token fica só no navegador do aparelho dela e só é enviado para api.github.com.

   Cada "Salvar" vira UM commit na branch main, com as fotos novas e o JSON juntos.
   Antes de gravar, o painel sempre relê a versão mais nova do arquivo, então não
   apaga o que foi alterado ao mesmo tempo no Pages CMS em outros produtos.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  /* Repositório: descoberto pelo endereço do site no GitHub Pages
     (ex.: allanadesmachado.github.io/fada-fit → allanadesmachado/fada-fit) */
  const REPO = (() => {
    let owner = 'allanadesmachado', repo = 'fada-fit';
    const h = location.hostname;
    if (/\.github\.io$/i.test(h)) {
      owner = h.split('.')[0];
      const seg = location.pathname.split('/').filter(Boolean)[0];
      repo = seg && !/\.html?$/i.test(seg) ? seg : h;
    }
    return { owner, repo, branch: 'main' };
  })();

  /* O token é o mesmo para o painel e para os editores.
     A chave antiga do editor de imagens continua valendo. */
  const CHAVE = 'fadafit-painel-token', CHAVES_ANTIGAS = ['fadafit-editor-imagens-token'];
  function lerToken() {
    try {
      for (const k of [CHAVE].concat(CHAVES_ANTIGAS)) {
        const t = localStorage.getItem(k) || sessionStorage.getItem(k);
        if (t) return t;
      }
    } catch (e) {}
    return '';
  }

  const norm = f => String(f || '').trim().replace(/^\/+/, '');
  const caminhoUrl = f => norm(f).split('/').map(encodeURIComponent).join('/');

  const b64Bytes = bytes => {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const b64Texto = t => b64Bytes(new TextEncoder().encode(t));
  const textoB64 = b => new TextDecoder().decode(Uint8Array.from(atob(String(b).replace(/\s/g, '')), c => c.charCodeAt(0)));

  const GH = {
    REPO,
    token: lerToken(),
    conectado() { return !!this.token; },
    recarregar() { this.token = lerToken(); },
    base() { return '/repos/' + REPO.owner + '/' + REPO.repo; },

    async req(caminho, opt) {
      opt = opt || {};
      const h = { 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
      if (this.token) h.Authorization = 'Bearer ' + this.token;
      if (opt.body) h['Content-Type'] = 'application/json';
      const r = await fetch('https://api.github.com' + caminho, { method: opt.method || 'GET', headers: h, body: opt.body, cache: 'no-store' });
      if (!r.ok && !(opt.ok404 && r.status === 404)) {
        let m = ''; try { m = (await r.json()).message || ''; } catch (e) {}
        const err = new Error(m || ('Erro ' + r.status)); err.status = r.status; throw err;
      }
      return r.status === 404 ? null : r.json();
    },

    /* Lê um arquivo JSON do repositório (versão mais nova, ou de um commit específico) */
    async lerJSON(f, ref) {
      const d = await this.req(this.base() + '/contents/' + caminhoUrl(f) + '?ref=' + encodeURIComponent(ref || REPO.branch));
      return JSON.parse(textoB64(d.content));
    },
    async existe(f) {
      return !!(await this.req(this.base() + '/contents/' + caminhoUrl(f) + '?ref=' + REPO.branch, { ok404: true }));
    },

    /* Confere se o token funciona e pode gravar */
    async testar(token) {
      const antes = this.token; this.token = token;
      try {
        const r = await this.req(this.base());
        if (r && r.permissions && r.permissions.push === false) throw Object.assign(new Error(''), { status: 403 });
      } catch (e) { this.token = antes; throw e; }
    },
    salvarToken(t, lembrar) {
      this.token = t;
      try {
        (lembrar ? localStorage : sessionStorage).setItem(CHAVE, t);
        (lembrar ? sessionStorage : localStorage).removeItem(CHAVE);
        CHAVES_ANTIGAS.forEach(k => { localStorage.removeItem(k); sessionStorage.removeItem(k); });
      } catch (e) {}
    },
    sair() {
      this.token = '';
      try { [CHAVE].concat(CHAVES_ANTIGAS).forEach(k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }); } catch (e) {}
    },

    /* Grava tudo num commit só.
       arquivos: [{ caminho, base64 }]           → fotos novas (enviadas uma vez, reaproveitadas se precisar tentar de novo)
       json:     [{ caminho, mudar(dados) }]     → arquivos JSON; "mudar" recebe a versão MAIS NOVA e altera no lugar
       Se alguém gravou no meio do caminho (ex.: no Pages CMS), relê e tenta de novo. */
    async commit({ arquivos, json, mensagem }) {
      arquivos = arquivos || []; json = json || [];
      const B = this.base();
      const blobs = [];
      for (const a of arquivos) {
        const r = await this.req(B + '/git/blobs', { method: 'POST', body: JSON.stringify({ content: a.base64, encoding: 'base64' }) });
        blobs.push({ path: norm(a.caminho), mode: '100644', type: 'blob', sha: r.sha });
      }
      for (let tentativa = 0; ; tentativa++) {
        const ref = await this.req(B + '/git/ref/heads/' + REPO.branch);
        const pai = ref.object.sha;
        const commitPai = await this.req(B + '/git/commits/' + pai);
        const tree = blobs.slice();
        const resultados = [];
        for (const j of json) {
          const dados = await this.lerJSON(j.caminho, pai);
          j.mudar(dados);
          resultados.push(dados);
          tree.push({ path: norm(j.caminho), mode: '100644', type: 'blob', content: JSON.stringify(dados, null, 2) + '\n' });
        }
        const novaArvore = await this.req(B + '/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: commitPai.tree.sha, tree }) });
        const novo = await this.req(B + '/git/commits', { method: 'POST', body: JSON.stringify({ message: mensagem, tree: novaArvore.sha, parents: [pai] }) });
        try {
          await this.req(B + '/git/refs/heads/' + REPO.branch, { method: 'PATCH', body: JSON.stringify({ sha: novo.sha, force: false }) });
          return resultados;
        } catch (e) {
          if ((e.status === 422 || e.status === 409) && tentativa < 3) continue;
          throw e;
        }
      }
    },

    mensagemErro(e) {
      if (e && e.status === 401) return 'A chave de acesso não é válida ou venceu. Toque em Desconectar e conecte de novo com uma chave nova.';
      if (e && (e.status === 403 || e.status === 404)) return 'A chave de acesso não tem permissão para gravar no repositório ' + REPO.repo + '. Crie uma chave com acesso a ele e Contents: Read and write.';
      if (e && (e.status === 409 || e.status === 422)) return 'O arquivo foi alterado ao mesmo tempo em outro lugar. Tente de novo.';
      if (e && e.message === 'Failed to fetch') return 'Sem conexão com a internet ou com o GitHub. Tente de novo.';
      return (e && e.message) || 'Algo deu errado. Tente de novo.';
    },

    /* Endereço para criar a chave no GitHub com tudo já preenchido */
    linkNovoToken() {
      const u = new URL('https://github.com/settings/personal-access-tokens/new');
      u.searchParams.set('name', 'Painel da loja Fada Fit');
      u.searchParams.set('description', 'Salvar produtos, fotos e cores pelo painel do site');
      u.searchParams.set('target_name', REPO.owner);
      u.searchParams.set('expires_in', '366');
      u.searchParams.set('contents', 'write');
      return u.toString();
    },

    raw(f) { return 'https://raw.githubusercontent.com/' + REPO.owner + '/' + REPO.repo + '/' + REPO.branch + '/' + caminhoUrl(f); }
  };

  window.FadaGH = GH;
  window.FadaUtil = { norm, caminhoUrl, b64Bytes, b64Texto };
})();
