(() => {
  const grid = document.getElementById('portfolio-categories');
  if (!grid) return;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function renderCategories(products) {
    const categories = new Map();
    products.forEach((product) => {
      const name = String(product.category || '').trim();
      if (!name) return;
      const key = product.categorySlug || slugify(name);
      if (!categories.has(key)) categories.set(key, name);
    });

    const fragment = document.createDocumentFragment();
    [...categories.entries()].sort((a, b) => a[1].localeCompare(b[1])).forEach(([key, name], index) => {
      const card = el('a', 'category-card portfolio-category-card');
      card.href = `products.html?category=${encodeURIComponent(key)}`;
      card.append(
        el('span', 'category-index', String(index + 1).padStart(2, '0')),
        el('span', 'category-illustration category-illustration-capsule'),
        el('span', 'category-name', name),
        el('span', 'category-description', 'Explore products currently listed in this category.'),
        el('span', 'category-arrow', '↗')
      );
      fragment.append(card);
    });

    const all = el('a', 'category-card category-card-all portfolio-all-card');
    all.href = 'products.html';
    all.append(
      el('span', 'category-index', String(categories.size + 1).padStart(2, '0')),
      el('span', 'category-illustration category-illustration-device'),
      el('span', 'category-name', 'Complete product portfolio'),
      el('span', 'category-description', 'Browse all products currently represented through our dealership and distribution network.'),
      el('span', 'category-arrow', '↗')
    );
    fragment.append(all);
    grid.replaceChildren(fragment);
  }

  async function load() {
    try {
      const response = await fetch('products.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Could not load product data (${response.status}).`);
      const products = await response.json();
      if (!Array.isArray(products) || !products.length || products.some((product) => !product || typeof product.category !== 'string' || typeof product.categorySlug !== 'string')) {
        throw new Error('The product data does not contain valid category information.');
      }
      renderCategories(products);
    } catch (error) {
      console.error('Mass Corporation portfolio categories:', error);
      const message = el('p', 'portfolio-loading', 'Product categories are temporarily unavailable. Please visit the full product catalogue or contact Mass Corporation.');
      grid.replaceChildren(message);
    }
  }

  load();
})();
