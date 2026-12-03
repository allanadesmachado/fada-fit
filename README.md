# Fada Fit

Site institucional e catálogo da Fada Fit, publicado pelo GitHub Pages.

## Onde ficam os dados

O site lê tudo da pasta `data/`:

- `data/loja.json`: WhatsApp (só números, com 55 e DDD), Instagram (sem @), lema, pedido mínimo, aviso do topo e se mostra preço.
- `data/categorias.json`: lista de categorias (`id` usado no link, `nome` e `foto` opcional).
- `data/produtos.json`: lista de produtos. O `preco` é um número (ex.: `144.9`) e aparece na tela como `R$ 144,90`. O campo `categoria` deve ser o `id` de uma categoria. Use `"ativo": false` para esconder um produto sem apagá-lo.

As fotos ficam na pasta `imagens/` e são indicadas como `imagens/arquivo.jpg`.

Para testar no computador, rode um servidor local (ex.: `python3 -m http.server`) e abra `http://localhost:8000/fada-fit.html`. Abrir o arquivo direto (file://) não carrega os JSON.
