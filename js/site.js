(async () => {
  const ROOT = './';
  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const readJson = async (path, fallback) => {
    try {
      const response = await fetch(ROOT + path, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`Não foi possível carregar ${path}`, error);
      return fallback;
    }
  };

  const [productsData, categoriesData, settingsData] = await Promise.all([
    readJson('data/products.json', []),
    readJson('data/categories.json', []),
    readJson('data/settings.json', {})
  ]);
  const products = Array.isArray(productsData) ? productsData : [];
  const categories = Array.isArray(categoriesData) ? categoriesData : [];
  const settings = {
    name: 'Fada Fit', whatsapp: '', instagram: '', contact: '',
    tagline: 'você é o seu padrão', minimum_pieces: 10,
    announcement: '', show_prices: true, ...settingsData
  };
  const app = document.querySelector('#app');
  const instagramUrl = () => {
    const value = String(settings.instagram || '').trim();
    if (!value) return '#';
    return /^https?:\/\//i.test(value) ? value : `https://www.instagram.com/${value.replace(/^@/, '')}/`;
  };
  const whatsappUrl = (message) => settings.whatsapp
    ? `https://wa.me/${String(settings.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    : '#';
  const linkWhatsApp = () => document.querySelectorAll('[data-wa]').forEach((link) => {
    link.href = whatsappUrl(link.dataset.wa);
    if (!settings.whatsapp) link.setAttribute('aria-disabled', 'true');
  });
  const productImages = (product) => [product.main_image, ...(product.images || [])]
    .filter((image, index, list) => image && list.indexOf(image) === index);
  const primaryImage = (product) => {
    const colorImage = product.colors?.[0]?.image;
    return product.main_image || colorImage || productImages(product)[0] || '';
  };
  const priceMarkup = (product) => {
    if (!settings.show_prices) return '';
    const price = Number(product.price || 0);
    const promo = Number(product.promotional_price || 0);
    if (promo > 0 && promo < price) {
      return `<div class="price"><del>R$ ${price.toFixed(2).replace('.', ',')}</del> <strong>R$ ${promo.toFixed(2).replace('.', ',')}</strong><small>atacado · por peça</small></div>`;
    }
    return price > 0 ? `<div class="price">R$ ${price.toFixed(2).replace('.', ',')}<small>atacado · por peça</small></div>` : '';
  };
  const photo = (url, label, swatch = '') => `<div class="ph lift" tabindex="0"${swatch ? ` style="background:linear-gradient(135deg,${safe(swatch)}55,var(--blush))"` : ''}>${url ? `<img src="${safe(url)}" alt="${safe(label)}" loading="lazy">` : '[ Foto ]'}</div>`;
  const card = (product) => `<a class="prod" href="#p-${encodeURIComponent(product.id || '')}">${photo(primaryImage(product), product.name || 'Produto', product.colors?.[0]?.hex)}<h3>${safe(product.name || 'Produto')}</h3>${priceMarkup(product)}<div class="dots">${(product.colors || []).map((color) => `<i style="background:${safe(color.hex || '#ddd')}" title="${safe(color.name)}"></i>`).join('')}</div>${product.available === false ? '<small class="availability">Indisponível</small>' : ''}</a>`;
  const finalSection = (message) => `<section class="final"><div class="wrap"><span class="eyebrow">Atendimento</span><h2>Fale com a <em>gente.</em></h2><p>${safe(message)}</p><a class="btn" data-wa="Olá! Vim pelo site da Fada Fit." href="#" target="_blank" rel="noopener">Chamar no WhatsApp</a></div></section>`;

  function home() {
    const featured = products.filter((product) => product.featured && product.available !== false);
    const visibleProducts = products.filter((product) => product.available !== false);
    app.innerHTML = `<div class="hero"><div class="hero-txt"><span class="eyebrow">Moda fitness feminina · atacado</span><h1>Você é o<br><em>seu padrão.</em></h1><hr class="rule"><p>Peças pensadas para o seu ritmo. Compre por atacado a partir de ${safe(settings.minimum_pieces)} peças.</p><div><a class="btn" href="#mais-vendidos">Ver peças</a></div></div><div class="hero-img">${photo('', 'Modelo')}</div></div><div class="strip"><div>Somente atacado</div><div>Mínimo de ${safe(settings.minimum_pieces)} peças</div><div>Pedido pelo WhatsApp</div></div><section id="categorias"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">Navegue</span><h2>Compre por <em>categoria</em></h2></div></div><div class="cats">${categories.length ? categories.map((category) => `<a class="cat" href="#c-${encodeURIComponent(category.id)}">${photo('', category.name)}<span>${safe(category.name)}</span><small>Ver peças</small></a>`).join('') : '<p>Novas categorias em breve.</p>'}</div></div></section><section id="mais-vendidos" style="background:var(--g1)"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">Queridinhas</span><h2>Em <em>destaque</em></h2></div><a class="link" data-wa="Olá! Quero ver o catálogo da Fada Fit." href="#" target="_blank" rel="noopener">Catálogo no WhatsApp</a></div><div class="grid">${(featured.length ? featured : visibleProducts).map(card).join('') || '<p>Estamos preparando nosso catálogo. Volte em breve ou fale com a gente pelo WhatsApp.</p>'}</div></div></section><section class="insta" id="instagram"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">@${safe(String(settings.instagram || '').replace(/^.*\//, '').replace(/\/$/, ''))}</span><h2>Nos acompanhe no <em>Instagram</em></h2></div><a class="link" href="${safe(instagramUrl())}" target="_blank" rel="noopener">Seguir no Instagram</a></div><p>Acompanhe novidades e lançamentos da Fada Fit por lá.</p></div></section>${finalSection(`Pedido mínimo de ${settings.minimum_pieces} peças. Tire dúvidas, veja a grade e faça seu pedido pelo WhatsApp.`)}`;
    document.title = `${settings.name} – ${settings.tagline}`;
  }

  function categoryPage(id) {
    const category = categories.find((item) => item.id === id);
    if (!category) return home();
    const matching = products.filter((product) => product.category === id && product.available !== false);
    app.innerHTML = `<div class="wrap"><div class="crumb"><a href="#inicio">Início</a> / ${safe(category.name)}</div><div class="sec-head"><div><span class="eyebrow">Categoria</span><h1 class="page-h">${safe(category.name)}</h1></div></div><div class="grid" style="padding-bottom:96px">${matching.map(card).join('') || '<p>Não há produtos disponíveis nesta categoria no momento.</p>'}</div></div>${finalSection(`Olá! Quero conhecer os produtos da categoria ${category.name}.`)}`;
    document.title = `${category.name} – ${settings.name}`;
  }

  function productPage(id) {
    const product = products.find((item) => item.id === id);
    if (!product) return home();
    const category = categories.find((item) => item.id === product.category);
    let colorIndex = 0;
    let selectedSize = '';
    const draw = () => {
      const color = product.colors?.[colorIndex] || { name: '', hex: '', image: '' };
      const sizes = product.sizes || [];
      const soldOut = product.sold_out_sizes || [];
      const image = color.image || primaryImage(product);
      app.innerHTML = `<div class="wrap"><div class="crumb"><a href="#inicio">Início</a> / ${category ? `<a href="#c-${encodeURIComponent(category.id)}">${safe(category.name)}</a> / ` : ''}${safe(product.name)}</div><div class="pd"><div>${photo(image, product.name, color.hex)}${productImages(product).length > 1 ? `<div class="gallery">${productImages(product).map((src, index) => `<button type="button" class="thumb" data-image="${safe(src)}" aria-label="Ver foto ${index + 1}"><img src="${safe(src)}" alt="${safe(product.name)} · foto ${index + 1}" loading="lazy"></button>`).join('')}</div>` : ''}</div><div><span class="eyebrow">${safe(category?.name || '')}</span><h1>${safe(product.name)}</h1>${priceMarkup(product)}<p>${safe(product.description || '')}</p>${product.colors?.length ? `<div class="opt"><h4>Cor <span>${safe(color.name)}</span></h4><div class="sw">${product.colors.map((item, index) => `<button type="button" data-color="${index}" class="${index === colorIndex ? 'on' : ''}" style="background:${safe(item.hex || '#ddd')}" aria-label="${safe(item.name)}" title="${safe(item.name)}"></button>`).join('')}</div></div>` : ''}${sizes.length ? `<div class="opt"><h4>Tamanho <span>${safe(selectedSize || 'escolha um')}</span></h4><div class="sz">${sizes.map((size) => `<button type="button" data-size="${safe(size)}" class="${size === selectedSize ? 'on' : ''}" ${soldOut.includes(size) || product.available === false ? 'disabled' : ''}>${safe(size)}</button>`).join('')}</div></div>` : ''}${product.available === false ? '<div class="note">Produto indisponível no momento.</div>' : ''}<div class="note">Venda somente por atacado: pedido mínimo de <b>${safe(settings.minimum_pieces)} peças</b> (podem ser misturadas entre modelos, cores e tamanhos).</div><a class="btn wa" id="pedir" href="#" ${product.available === false ? 'aria-disabled="true"' : 'target="_blank" rel="noopener"'}>${product.available === false ? 'Indisponível' : 'Pedir no WhatsApp'}</a></div></div></div>${finalSection('Olá! Vim pelo site da Fada Fit.')}`;
      const order = document.querySelector('#pedir');
      if (order && product.available !== false) {
        const message = `Olá! Tenho interesse em: ${product.name} — cor ${color.name || 'a combinar'}${selectedSize ? `, tamanho ${selectedSize}` : ''}. Sei que o pedido mínimo é de ${settings.minimum_pieces} peças.`;
        order.href = whatsappUrl(message);
        if (!settings.whatsapp) order.setAttribute('aria-disabled', 'true');
      }
      document.querySelectorAll('[data-color]').forEach((button) => button.addEventListener('click', () => {
        colorIndex = Number(button.dataset.color); draw();
      }));
      document.querySelectorAll('[data-size]').forEach((button) => button.addEventListener('click', () => {
        if (!button.disabled) { selectedSize = button.dataset.size; draw(); }
      }));
      document.querySelectorAll('[data-image]').forEach((button) => button.addEventListener('click', () => {
        const imageElement = app.querySelector('.pd > div:first-child .ph img');
        if (imageElement) imageElement.src = button.dataset.image;
      }));
      linkWhatsApp();
    };
    draw();
    document.title = `${product.name} – ${settings.name}`;
  }

  function route() {
    const hash = decodeURIComponent(location.hash.slice(1));
    document.querySelector('#menu')?.classList.remove('open');
    if (hash.startsWith('p-')) productPage(hash.slice(2));
    else if (hash.startsWith('c-')) categoryPage(hash.slice(2));
    else home();
    linkWhatsApp();
    const anchor = hash && !/^(p-|c-)/.test(hash) ? document.getElementById(hash) : null;
    if (anchor) anchor.scrollIntoView(); else window.scrollTo(0, 0);
  }

  document.querySelector('#aviso').textContent = settings.announcement || '';
  document.querySelector('#f-lema').innerHTML = `<em style="color:var(--rose)">${safe(settings.tagline)}.</em>`;
  document.querySelector('#f-cats').innerHTML = categories.map((category) => `<li><a href="#c-${encodeURIComponent(category.id)}">${safe(category.name)}</a></li>`).join('');
  const instagramLink = document.querySelector('#f-ig');
  instagramLink.href = instagramUrl();
  instagramLink.textContent = settings.instagram ? `Instagram ${settings.instagram.replace(/^.*\//, '').replace(/\/$/, '')}` : 'Instagram';
  document.querySelector('#f-min').textContent = `atacado a partir de ${settings.minimum_pieces} peças`;
  document.querySelector('#burger')?.addEventListener('click', () => document.querySelector('#menu').classList.toggle('open'));
  window.addEventListener('hashchange', route);
  document.addEventListener('click', (event) => {
    const lift = event.target.closest('.lift');
    if (!lift || lift.closest('a')) return;
    document.querySelectorAll('.lift.up').forEach((element) => element.classList.remove('up'));
    lift.classList.add('up');
  });
  route();
})();
