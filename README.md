# Fada Fit · site e catálogo

Site institucional e catálogo de atacado da Fada Fit, publicado pelo GitHub Pages.
Os produtos, as categorias e os dados da loja ficam em arquivos simples na pasta `data/`
e são editados por um painel visual, o **Pages CMS**, sem precisar programar.

## Onde fica cada coisa

| Pasta ou arquivo        | O que é                                              |
|-------------------------|------------------------------------------------------|
| `data/produtos.json`    | Lista de produtos (nome, preço, cores, tamanhos…)    |
| `data/categorias.json`  | Lista de categorias (Tops, Shorts…)                  |
| `data/loja.json`        | WhatsApp, Instagram, pedido mínimo, aviso do topo    |
| `data/aparencia.json`   | Cores do site (fundo, cabeçalho, textos, botões)     |
| `imagens/`              | Fotos enviadas pelo painel                           |
| `editor-de-imagens.html` | Editor para enquadrar e recortar as fotos (veja "Enquadrar e recortar as fotos") |
| `editor-de-cores.html`  | Editor de cores com prévia ao vivo                   |
| `.pages.yml`            | Configuração dos formulários do painel (não precisa mexer no dia a dia) |

## Como entrar no painel

1. Acesse **https://app.pagescms.org** e clique em **Sign in with GitHub**.
2. Na primeira vez, autorize o Pages CMS a acessar o repositório `fada-fit`.
3. Escolha o repositório **fada-fit** e a branch **main**.
4. No menu da esquerda aparecem: **Produtos**, **Categorias**, **Aparência do site**, **Dados da loja** e **Media** (fotos).

Toda alteração salva no painel é gravada no GitHub e o site é atualizado sozinho
em **1 a 3 minutos**. Se não aparecer, recarregue a página do site (no celular, feche e abra a aba).

## Cadastrar um produto

1. Abra **Produtos** e clique em **Add an entry** (adicionar) no fim da lista.
2. Preencha:
   - **Nome do produto**: como aparece no site.
   - **Código do produto**: o endereço da página, em minúsculas e com hífen. Ex.: `legging-cintura-alta`.
     Cada produto precisa de um código diferente.
   - **Mostrar no site**: deixe marcado. Desmarque para esconder sem apagar.
   - **Selo "Mais vendido"**: vem desmarcado. Marque só se quiser o selo na foto e o produto
     na seção "Mais vendidos" da página inicial.
   - **Categoria (opcional)**: pode deixar vazio. O site descobre sozinho pelo nome do produto
     (veja "Categoria automática" abaixo). Só escolha se o nome não tiver o tipo da peça.
   - **Preço**: só o número, com ponto nos centavos. Ex.: `144.90`. O site mostra "R$ 144,90".
   - **Selo "Promoção"** e **Preço antigo**: veja "Promoção" abaixo.
   - **Descrição**: texto livre.
   - **Foto principal**: opcional. Sem ela, o site usa a foto da primeira cor.
   - **Tamanhos da grade**: marque todos os tamanhos que o modelo tem (ex.: P, M, G, GG).
   - **Cores**: clique em **Add an entry** para cada cor. Para cada uma:
     - nome (ex.: Rosé);
     - código da cor no formato `#RRGGBB` (ex.: `#E8A0B4`);
     - a foto do produto naquela cor;
     - **Mais fotos desta cor (opcional)**: costas, detalhes etc. Aparecem como miniaturas
       embaixo da foto, e a cliente toca para trocar;
     - **Tamanhos esgotados nesta cor**: marque os tamanhos que acabaram **só nesta cor**.
       Deixe vazio se a cor tem todos os tamanhos.
     - **Grade diferente só para esta cor (opcional)**: quase sempre fica vazio. Só use se a cor
       é fabricada em menos tamanhos que o modelo (ex.: a cor Cinza só existe em P e M).

     No site, **todas as fotos da peça aparecem sempre** (foto principal, fotos das cores e
     "mais fotos"), como miniaturas embaixo da foto grande, qualquer que seja a cor escolhida.
     Tocar na bolinha da cor **não troca a foto**: só escolhe a cor que vai para o pedido e mostra
     os tamanhos daquela cor (os esgotados aparecem riscados e não podem ser escolhidos).
3. Clique em **Save** (salvar), no topo.

### Exemplo de tamanhos por cor

Legging com grade P, M, G, GG:

| Cor   | Tamanhos esgotados nesta cor | Grade diferente | O que aparece no site          |
|-------|------------------------------|-----------------|--------------------------------|
| Rosé  | P, GG                        | (vazio)         | P ~~riscado~~, M, G, GG ~~riscado~~ |
| Preto | (vazio)                      | (vazio)         | P, M, G, GG                    |
| Cinza | (vazio)                      | M, G            | só M e G                       |

**Quando um tamanho volta ao estoque:** abra o produto, abra a cor e desmarque o tamanho em
**Tamanhos esgotados nesta cor**. Salve.

**Editar:** abra o produto na lista, mude o que quiser e salve.
**Apagar:** na lista de produtos, use o menu do item (ícone de três pontos ou lixeira) e salve.
Para só esconder por um tempo, prefira desmarcar **Mostrar no site**.
**Ordem:** os produtos aparecem no site na mesma ordem da lista. Arraste para reordenar.

### Conjuntos (peças que combinam)

Peças que formam conjunto (ex.: Top Gringa + Short Gringa) continuam sendo **produtos separados**,
cada um com seu preço, cores e tamanhos. Para o site juntar as peças:

1. Abra cada peça do conjunto e preencha **Nome do conjunto** com o **mesmo nome** em todas.
   Ex.: `Gringa` no Top Gringa e no Short Gringa. Acentos e maiúsculas não importam.
2. Salve. Pronto.

O que muda no site:

- **Página do produto:** aparece o quadro **"Complete o conjunto"** com a outra peça, a foto,
  a cor e o tamanho dela. A outra peça já vem incluída, na mesma cor e no mesmo tamanho
  que a cliente escolher (ela pode trocar ou tocar em "remover"). O botão vira
  **"Adicionar o conjunto ao carrinho"** e coloca as duas peças no carrinho de uma vez.
- **Carrinho:** se a cliente tem só uma peça do conjunto, o carrinho sugere a outra, com um botão
  que já adiciona na mesma cor, tamanho e quantidade.
- **Vitrine:** cada peça mostra "Faz conjunto com…" embaixo do preço.
- **Página inicial:** a seção **"monte o seu conjunto"** mostra cada conjunto com o preço total.
  Ela some sozinha se nenhum produto tiver nome de conjunto.

**Desconto no conjunto (opcional):** em **Preço desta peça no conjunto**, coloque o preço da peça
quando levada junto (ex.: `50` em vez de `55`). O site mostra o total do conjunto com o valor cheio
riscado. Deixe vazio para não dar desconto.

Para tirar uma peça do conjunto, apague o **Nome do conjunto** dela.

### Promoção

1. Marque **Selo "Promoção"**.
2. Em **Preço antigo, sem desconto**, coloque o valor de antes. Ex.: `169.90`.
3. Em **Preço**, coloque o valor novo, com desconto. Ex.: `140`.

O site mostra o selo "Promoção" na foto e o preço assim: ~~R$ 169,90~~ **R$ 140,00**.
Para encerrar, desmarque **Selo "Promoção"** (pode deixar o preço antigo guardado) e volte o preço.

### Categoria automática

Se a **Categoria** do produto ficar vazia, o site lê o nome do produto e procura as
**palavras** cadastradas em cada categoria (em **Categorias**). Exemplos com as palavras atuais:

| Nome do produto      | Vai para     |
|----------------------|--------------|
| Macacão Platinê      | Macaquinhos  |
| Top Nadador Rosé     | Tops         |
| Legging Flare        | Leggings     |
| Short Saia Cintura   | Shorts       |

Acentos e maiúsculas não importam. Se o nome não tiver nenhuma palavra conhecida, escolha a
categoria manualmente ou acrescente a palavra na categoria certa.

> Dica para o código da cor: pesquise "seletor de cores" no Google, escolha a cor e copie o código que começa com `#`.

## Carrinho e pedido pelo WhatsApp

Na página do produto a cliente escolhe cor, tamanho e quantidade e toca em **Adicionar ao carrinho**.
O botão **Carrinho**, no topo, mostra quantas peças ela já escolheu.

No carrinho ela vê:

- a lista das peças, com cor, tamanho, quantidade (dá para mudar ou remover) e preço;
- o aviso **"Você precisa de X peças para comprar no atacado... faltam Y"**, com uma barra de
  progresso. O X é o **Pedido mínimo** de **Dados da loja**;
- sugestões: a peça que falta para completar um conjunto e, enquanto não chegar ao mínimo,
  outras peças (as com selo Mais vendido aparecem primeiro);
- o botão **Finalizar pedido no WhatsApp**, que só libera ao chegar no mínimo e abre o WhatsApp
  da loja com a lista pronta (quantidade, peça, cor, tamanho, preço e total). Antes do mínimo,
  há um link para enviar a lista mesmo assim e tirar dúvidas.

O carrinho fica guardado no navegador da própria cliente (no celular ou computador dela) e não
precisa de cadastro. A loja não vê carrinhos: o pedido chega só quando ela envia pelo WhatsApp.
Não há nada para configurar no painel.

## Fotos

- Envie as fotos pelo próprio campo de imagem (botão de upload) ou pela seção **Media**.
  Elas ficam guardadas na pasta `imagens/`.
- Use fotos verticais (formato 4:5, por exemplo 1200 × 1500 px), em **JPG** ou **WebP**,
  com no máximo **500 KB** cada. Fotos pesadas deixam o site lento no celular.
  O site gratuito https://squoosh.app reduz o tamanho sem perder qualidade.
- Dê nomes simples aos arquivos, sem acentos nem espaços. Ex.: `legging-rose-frente.jpg`.
- Apagar um produto **não** apaga as fotos dele. Para liberar espaço, apague-as em **Media**.

### Enquadrar e recortar as fotos (Editor de imagens)

O recorte das fotos é feito num editor visual, arrastando a foto direto na tela:

**`https://allanadesmachado.github.io/fada-fit/editor-de-imagens.html`**
(é o endereço do site trocando `fada-fit.html` por `editor-de-imagens.html`; o link também
aparece embaixo de cada campo de foto no painel)

**Primeira vez neste aparelho: conectar ao GitHub** (uma vez só)

1. No editor, toque em **Conectar para salvar** e depois em **Criar token no GitHub**.
   O nome, a validade (1 ano) e a permissão já vêm preenchidos.
2. Em **Repository access**, escolha **Only select repositories** e marque **fada-fit**.
3. Confira se está **Contents: Read and write** e clique em **Generate token**.
4. Copie o código (começa com `github_pat_`), cole no editor e toque em **Conectar**.

O token fica guardado só no navegador deste aparelho e só é usado para falar com o GitHub.
Não compartilhe esse código. Em aparelho de outra pessoa, desmarque **Lembrar neste aparelho**.
Quando o token vencer (depois de 1 ano), o editor avisa: é só desconectar e criar outro.

**Enquadrar uma foto**

1. Abra o editor. Aparecem todos os produtos, cada um com todas as suas fotos
   (principal, de cada cor e as "mais fotos"). A aba **Categorias** tem as fotos das categorias.
2. Toque na foto (ou em **Enquadrar**). Abre o editor em tela cheia:
   - **Arraste a foto** com o dedo ou o mouse para escolher o que aparece dentro da moldura;
   - **Puxe os cantos da moldura** para recortar mais perto. Ao soltar, a moldura volta ao
     tamanho cheio e mostra o recorte ampliado;
   - **Zoom**: botões **−** e **+**, rodinha do mouse ou pinça com dois dedos no celular;
   - ao lado (no celular, embaixo) aparece a **prévia do card da loja**, da miniatura da página
     do produto e do carrinho, mudando na hora.
3. **Confirmar** salva no site. **Cancelar** fecha sem mudar nada. **Redefinir** volta a foto
   para o centro, sem zoom.
4. Em 1 a 3 minutos o site mostra o novo enquadramento.

Cada foto tem o seu enquadramento. Quando a mesma foto é usada em dois lugares do produto
(ex.: foto principal e foto da cor), a opção **Usar este enquadramento em todos os lugares deste
produto que usam esta mesma foto** (já marcada) aplica o mesmo recorte em todos eles.

**Foto nova direto no editor:** **Trocar foto** (ou **Enviar foto** onde ainda não tem) e
**+ Adicionar foto · Cor …** abrem a foto escolhida no editor de recorte. Ao confirmar, a foto é
enviada para a pasta `imagens/` e o recorte é salvo junto. Fotos enviadas pelo painel também
podem ser enquadradas depois no editor.

**O arquivo original da foto nunca é alterado.** O editor guarda só o recorte (posição e zoom)
no produto, e o site aplica esse recorte ao mostrar a foto. Dá para refazer quantas vezes quiser.

O formato da moldura é o mesmo do site: 4:5 para produtos e 3:4 para categorias.
Sem conexão com o GitHub, o editor guarda os enquadramentos neste aparelho e mostra o aviso
"alterações ainda não foram salvas no site" até você conectar.

> **Foto das cores no cabide:** quando uma cor ainda não tem foto no corpo, deixe a foto do
> cabide **inteira**, com todas as cores à mostra (toque em **Redefinir**). Não aproxime só na
> peça daquela cor.

> **Por que o recorte não fica dentro do painel?** O Pages CMS não permite colocar um editor de
> imagem nem prévia dentro do formulário. Por isso o recorte fica no Editor de imagens, e os
> números do recorte ficam escondidos no painel (campo "enquadramento"), sem precisar mexer.

## Categorias

Em **Categorias** você muda o nome, a foto e as **palavras** de cada categoria. As palavras
são o que o site procura no nome do produto para colocá-lo na categoria sozinho
(ex.: Leggings tem `legging`, `calca`, `flare`). Escreva no singular e sem acento.

Para **criar uma categoria nova**, o passo 1 já basta para os produtos entrarem nela pelo nome.
O passo 2 é opcional: só serve para ela aparecer também na lista de escolha manual dos produtos.

1. Em **Categorias**, adicione o nome (ex.: Conjuntos), o código (ex.: `conjuntos`) e as
   palavras (ex.: `conjunto`, `kit`). Salve.
2. No GitHub, abra o arquivo `.pages.yml`, clique no lápis (editar) e, na parte `categoria`
   dos produtos, acrescente uma linha igual às outras:

   ```yaml
            - { value: conjuntos, label: Conjuntos }
   ```

   Mantenha os mesmos espaços do início das linhas vizinhas e clique em **Commit changes**.

Para **apagar uma categoria**, primeiro mude a categoria dos produtos dela, depois remova-a
dos dois lugares acima.

## Aparência do site (cores)

### Editor de cores com prévia ao vivo

Para escolher as cores **vendo o site mudar na hora**, abra o editor de cores:

**`https://allanadesmachado.github.io/fada-fit/editor-de-cores.html`**
(é o endereço do site trocando `fada-fit.html` por `editor-de-cores.html`)

- À esquerda (no celular, embaixo) ficam as 7 cores. Toque no quadradinho para abrir o seletor
  de cores ou digite o código `#RRGGBB`. A prévia do site muda na hora.
- Em cima da prévia, troque a página (**Início, Produto, Categoria, Carrinho**) e, no computador,
  o tamanho da tela (**Celular** ou **Computador**). Também dá para navegar clicando no próprio site.
- **Começar de uma paleta**: aplica um conjunto pronto de cores para você ajustar depois.
- **Original** deixa o campo vazio (volta à cor da marca).
- Se um texto ficar ilegível, aparece um aviso dizendo que o site vai usá-lo em preto ou branco.
- O editor **não salva nada no site**. Quando gostar do resultado:
  1. Toque em **Copiar** ao lado de cada cor (ou em **Copiar todas as cores**).
  2. Abra o painel, entre em **Aparência do site** e cole cada código no campo de mesmo nome.
     Onde o editor disser "vazio", apague o campo.
  3. Clique em **Save**. Em 1 a 3 minutos o site muda.
- As escolhas ficam guardadas no seu navegador: se fechar a aba, o editor abre de onde parou.
  **Voltar às cores que estão no site** desfaz tudo e mostra as cores salvas no painel.
- O editor não aparece no menu do site nem no Google.

> **Por que a prévia não fica dentro do painel?** O Pages CMS (versão hospedada em
> app.pagescms.org) não permite colocar uma prévia do site dentro do formulário, nem tem um
> campo próprio de seletor de cores: isso só é possível instalando o Pages CMS num servidor
> próprio, com programação. Por isso a prévia fica nesta página separada do site.

### Campos no painel

No painel, abra **Aparência do site** para trocar as cores do site. Cada campo recebe um
código de cor no formato `#RRGGBB` (ex.: `#F8ECEB`).

| Campo                       | O que muda                                                    | Cor original |
|-----------------------------|---------------------------------------------------------------|--------------|
| Cor de fundo do site        | Fundo das páginas                                             | `#FFFFFF` (branco) |
| Cor de fundo do cabeçalho   | Faixa com o nome da loja, o menu e o carrinho                 | `#FFFFFF` (branco) |
| Cor do texto do cabeçalho   | Nome da loja, menu e carrinho                                 | `#111111` (preto) |
| Cor dos textos              | Textos em geral: descrições, preços, rodapé                   | `#111111` (preto) |
| Cor dos títulos             | Títulos grandes e nomes dos produtos                          | igual aos textos |
| Cor de destaque             | Faixa de aviso no topo, botão do WhatsApp, palavras em itálico | `#C9A3A0` (rosé) |
| Cor dos botões              | Botões principais e a faixa "Fale com a gente"                | `#111111` (preto) |

- **Deixe o campo vazio** para voltar à cor original da marca.
- Os tons de apoio (textos secundários, linhas e fundos clarinhos) se ajustam sozinhos
  às cores escolhidas.
- **Proteção contra texto ilegível:** se uma cor de texto quase sumir sobre o fundo
  (ex.: texto branco em fundo branco), o site troca sozinho por preto ou branco. O texto
  dentro dos botões e da faixa de aviso também fica preto ou branco automaticamente.
- Para achar o código de uma cor, pesquise "seletor de cores" no Google, escolha a cor e
  copie o código que começa com `#`.
- Depois de salvar, espere 1 ou 2 minutos e atualize o site. Confira no celular também.

## Dados da loja

Em **Dados da loja**:

- **WhatsApp**: só números, com `55` e o DDD. Ex.: `5551999999999`. Todos os botões do site usam esse número.
- **Usuário do Instagram**: só o nome, sem `@`. Ex.: `fadafit_oficial`.
- **Pedido mínimo**: número de peças exibido no site e na mensagem do WhatsApp.
- **Aviso da faixa no topo**: o texto da faixa fina no alto da página.
- **Mostrar preços no site**: desmarque para esconder todos os preços.

## Se algo der errado

- **O site ficou em branco ou sem produtos:** provavelmente algum campo foi salvo de um jeito
  que o site não entende. No GitHub, abra a aba **Commits**, veja a última alteração e,
  se precisar, peça ajuda para desfazê-la. Nada se perde: o GitHub guarda todas as versões.
- **O painel não mostra o repositório:** em https://github.com/settings/installations,
  confira se o app Pages CMS tem acesso ao repositório `fada-fit`.
- **Alteração não aparece no site:** espere alguns minutos e acompanhe em
  **Actions** (no GitHub) a publicação do GitHub Pages.

## Para quem for mexer no código

Formato de um produto em `data/produtos.json` (tamanhos por cor):

```json
{
  "id": "legging-flex-rose", "nome": "Legging Flex", "categoria": "leggings",
  "tamanhos": ["P", "M", "G", "GG"],
  "cores": [
    { "nome": "Rosé",  "hex": "#C9A3A0", "foto": "", "tamanhos": [], "esgotados": ["P", "GG"] },
    { "nome": "Cinza", "hex": "#8A8A8A", "foto": "", "tamanhos": ["M", "G"], "esgotados": [] }
  ],
  "conjunto": "Flex", "precoConjunto": null
}
```

`conjunto`: produtos com o mesmo texto (sem diferenciar acento e maiúscula) formam um conjunto.
`precoConjunto`: preço da peça quando comprada no conjunto; vazio ou maior que `preco` é ignorado.

`tamanhos` vazio (ou ausente) na cor usa a grade do produto. `esgotados` ausente na cor usa o
`esgotados` do produto, se existir (formato antigo, que continua funcionando).

Para testar no computador, rode um servidor local (ex.: `python3 -m http.server`) e abra
`http://localhost:8000/fada-fit.html`. Abrir o arquivo direto (file://) não carrega os JSON.

Cores: `data/aparencia.json` é lido ao abrir o site pela função `aplicarAparencia` e vira
variáveis CSS no `:root` (`--bg`, `--hdr`, `--hdr-ink`, `--ink`, `--head`, `--rose`, `--btn`;
`--on-btn`, `--on-rose`, `--fin` e os tons `--muted`, `--line`, `--g1`… são calculados).
Se o arquivo faltar ou um campo estiver vazio, vale a paleta original definida no CSS.
A última aparência fica guardada no `localStorage` (`fadafit-aparencia`) para evitar piscar.

Editor de cores: `editor-de-cores.html` carrega `fada-fit.html?previa` num iframe. No modo
`?previa` o site ignora `data/aparencia.json` e o `localStorage` e aplica as cores recebidas por
`postMessage` (`{tipo:'fadafit-cores', cores}`, mesma origem), chamando `aplicarAparencia`.
O rascunho do editor fica no `localStorage` (`fadafit-editor-cores`).

Editor de imagens: `editor-de-imagens.html` lê `data/produtos.json` e `data/categorias.json`
(pela API do GitHub quando conectado, para pegar a versão mais nova) e grava pela API de
conteúdo (`PUT /repos/{dono}/{repo}/contents/...`, branch `main`) com um token fine-grained
(Contents: read and write) que a usuária cola na página; o token fica no `localStorage`
(`fadafit-editor-imagens-token`) ou só na sessão, e a página tem CSP limitando conexões a
`api.github.com`. Cada gravação relê o arquivo e aplica só a mudança daquela foto (não
sobrescreve o que foi editado no painel ao mesmo tempo). Alterações feitas sem conexão ficam
em `fadafit-editor-imagens-pendentes`.

O recorte é guardado no campo `enquadramento` de cada foto: `{ "horizontal": 0–100,
"vertical": 0–100, "zoom": 1–6 }` (números). O site aplica `object-fit:cover`,
`object-position: horizontal% vertical%` e `transform: scale(zoom)` com `transform-origin` no
mesmo ponto (função `enq`). O editor converte o retângulo de recorte (x, y, largura, altura em
frações da foto) para esses números: com `vw = min(1, A·H/W)` (A = formato do quadro),
`zoom = vw / largura` e `horizontal = x / (1 − largura) · 100` (idem vertical). Para quadros no
mesmo formato A, o resultado é idêntico ao que se vê no editor. No `.pages.yml` esses campos são
`number` com `hidden: true` (o Pages CMS mantém o valor ao salvar).
