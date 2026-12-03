(async () => {
  try {
    const response = await fetch('./fada-fit.html', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Não foi possível carregar fada-fit.html (${response.status})`);
    let html = await response.text();
    const scriptTag = '<script src="./js/site.js"><\\/script>';
    html = html.replace(/<script>[\s\S]*?<\/script>/i, scriptTag);
    document.open();
    document.write(html);
    document.close();
  } catch (error) {
    console.error(error);
    document.body.innerHTML = '<main style="font:16px sans-serif;padding:2rem"><h1>Fada Fit</h1><p>Não foi possível carregar o site. Atualize a página ou tente novamente.</p></main>';
  }
})();
