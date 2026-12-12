(() => {
  const grid = document.getElementById('product-grid');
  const searchInput = document.getElementById('catalog-search');
  const categoryFilters = document.getElementById('category-filters');
  const categoryFilterGroup = document.getElementById('category-filter-group');
  const formFilters = document.getElementById('form-filters');
  const formFilterGroup = document.getElementById('form-filter-group');
  const resultsCount = document.getElementById('results-count');
  const dialog = document.getElementById('product-dialog');
  const dialogContent = document.getElementById('product-dialog-content');
  const dialogClose = document.getElementById('product-dialog-close');

  if (!grid || !searchInput || !categoryFilters || !formFilters || !resultsCount || !dialog || !dialogContent) return;

  let products = [];
  let activeCategory = 'all';
  let activeForm = 'all';
  let activeSearch = '';
  let activeProductId = null;
  let lastOpener = null;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  const normalize = (value) => String(value ?? '').toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
  const slugify = (value) => normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const FORM_LABELS = { tablet: 'Tablets', capsule: 'Capsules', syrup: 'Syrups', drops: 'Drops' };
  const FORM_ORDER = ['tablet', 'capsule', 'syrup', 'drops'];

  function dosageFormKeys(product) {
    const source = [product.form || '', ...(Array.isArray(product.presentations) ? product.presentations.map((item) => item?.name || '') : [])].join(' ');
    const text = normalize(source);
    const keys = [];
    if (/\btablets?\b/.test(text)) keys.push('tablet');
    if (/\bcapsules?\b/.test(text)) keys.push('capsule');
    if (/\bsyrups?\b/.test(text)) keys.push('syrup');
    if (/\bdrops?\b/.test(text)) keys.push('drops');
    if (!keys.length && text) keys.push(slugify(text));
    return [...new Set(keys)];
  }

  function dosageFormLabel(key) {
    return FORM_LABELS[key] || key.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
  }
  const productGallery = (product) => Array.isArray(product.gallery) ? product.gallery.filter((item) => item && typeof item.src === 'string') : [];
  const cardImageSource = (product) => productGallery(product)[0]?.src || product.image || '';

  function groupBy(values, labelFn, slugFn) {
    const map = new Map();
    values.forEach((item) => {
      const label = String(labelFn(item) || 'Other').trim();
      const key = String(slugFn(item) || slugify(label) || 'other').trim();
      if (!map.has(key)) map.set(key, { key, label, count: 0 });
      map.get(key).count += 1;
    });
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
  }

  function createFilterButton({ label, count, key, attr, active }) {
    const button = el('button', `filter-button${active ? ' is-active' : ''}`);
    button.type = 'button';
    button.dataset[attr] = key;
    button.setAttribute('aria-pressed', String(active));
    button.append(document.createTextNode(label));
    const countNode = el('span', 'filter-count', String(count));
    button.append(countNode);
    return button;
  }

  function buildFilters() {
    const categories = groupBy(products, (product) => product.category || 'Other', (product) => product.categorySlug);
    categoryFilters.replaceChildren();

    if (categories.length <= 1) {
      if (categoryFilterGroup) categoryFilterGroup.hidden = true;
    } else {
      if (categoryFilterGroup) categoryFilterGroup.hidden = false;
      categoryFilters.append(createFilterButton({
        label: 'All categories', count: products.length, key: 'all', attr: 'category', active: activeCategory === 'all'
      }));
      categories.forEach((item) => categoryFilters.append(createFilterButton({
        label: item.label, count: item.count, key: item.key, attr: 'category', active: activeCategory === item.key
      })));
    }

    // Build dosage-form filters from the forms actually present in the product records.
    const formCounts = new Map();
    products.forEach((product) => dosageFormKeys(product).forEach((key) => {
      formCounts.set(key, (formCounts.get(key) || 0) + 1);
    }));
    const forms = [...formCounts.entries()].sort((a, b) => {
      const ai = FORM_ORDER.indexOf(a[0]);
      const bi = FORM_ORDER.indexOf(b[0]);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      return dosageFormLabel(a[0]).localeCompare(dosageFormLabel(b[0]));
    });
    formFilters.replaceChildren();
    if (forms.length <= 1) {
      if (formFilterGroup) formFilterGroup.hidden = true;
      activeForm = 'all';
      return;
    }
    if (formFilterGroup) formFilterGroup.hidden = false;
    formFilters.append(createFilterButton({
      label: 'All forms', count: products.length, key: 'all', attr: 'form', active: activeForm === 'all'
    }));
    forms.forEach(([key, count]) => formFilters.append(createFilterButton({
      label: dosageFormLabel(key), count, key, attr: 'form', active: activeForm === key
    })));
  }

  function updateFilters() {
    categoryFilters.querySelectorAll('[data-category]').forEach((button) => {
      const active = button.dataset.category === activeCategory;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    formFilters.querySelectorAll('[data-form]').forEach((button) => {
      const active = button.dataset.form === activeForm;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function visibleProducts() {
    return products.filter((product) => {
      const categoryMatch = activeCategory === 'all' || (product.categorySlug || slugify(product.category)) === activeCategory;
      const formMatch = activeForm === 'all' || dosageFormKeys(product).includes(activeForm);
      const composition = Array.isArray(product.composition)
        ? product.composition.map((item) => `${item.name || ''} ${item.amount || ''}`).join(' ')
        : '';
      const presentations = Array.isArray(product.presentations)
        ? product.presentations.map((presentation) => [
            presentation.name || '',
            ...(Array.isArray(presentation.composition) ? presentation.composition.map((item) => `${item.name || ''} ${item.amount || ''}`) : []),
            ...(Array.isArray(presentation.facts) ? presentation.facts.map((item) => `${item.label || ''} ${item.value || ''}`) : [])
          ].join(' ')).join(' ')
        : '';
      const facts = Array.isArray(product.facts)
        ? product.facts.map((item) => `${item.label || ''} ${item.value || ''}`).join(' ')
        : '';
      const details = Array.isArray(product.detailSections)
        ? product.detailSections.map((section) => `${section.title || ''} ${(section.paragraphs || []).join(' ')}`).join(' ')
        : '';
      const notes = Array.isArray(product.dataNotes)
        ? product.dataNotes.map((note) => `${note.title || ''} ${note.text || ''}`).join(' ')
        : '';
      const searchable = normalize([
        product.name, product.displayName, product.category, product.form, product.partnerName,
        product.intro, product.summary, composition, presentations, facts, details, notes
      ].join(' '));
      return categoryMatch && formMatch && searchable.includes(activeSearch);
    });
  }

  function imageStage(product) {
    const stage = el('div', 'product-image-stage');
    const src = cardImageSource(product);
    if (src) {
      const image = el('img', 'product-packshot');
      image.alt = productGallery(product)[0]?.alt || `${product.displayName || product.name} product image`;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.src = src;
      image.addEventListener('error', () => {
        image.remove();
        stage.classList.add('image-placeholder');
        stage.append(el('div', 'product-image-placeholder-mark', product.name), el('span', 'image-placeholder-note', 'Product artwork unavailable'));
      }, { once: true });
      stage.append(image);
    } else {
      stage.classList.add('image-placeholder');
      stage.setAttribute('role', 'img');
      stage.setAttribute('aria-label', `Product artwork not supplied for ${product.displayName || product.name}`);
      stage.append(el('div', 'product-image-placeholder-mark', product.name), el('span', 'image-placeholder-note', 'Product artwork not supplied'));
    }
    return stage;
  }

  function productCard(product, index) {
    const article = el('article', 'product-card product-card-source-style');
    const openButton = el('button', 'product-card-open');
    openButton.type = 'button';
    openButton.setAttribute('aria-haspopup', 'dialog');
    openButton.setAttribute('aria-label', `View detailed product information for ${product.displayName || product.name}`);

    openButton.append(imageStage(product));
    const content = el('div', 'product-card-content');
    const eyebrow = el('div', 'product-card-eyebrow');
    eyebrow.append(
      el('span', 'product-number', String(index + 1).padStart(2, '0')),
      el('span', 'product-category', [product.category, product.form].filter(Boolean).join(' · '))
    );
    content.append(eyebrow, el('h3', 'product-name', product.displayName || product.name));
    if (product.intro) content.append(el('p', 'product-intro', product.intro));
    if (product.summary) content.append(el('p', 'product-card-summary', product.summary));

    const composition = Array.isArray(product.composition) ? product.composition : [];
    const presentationComposition = Array.isArray(product.presentations)
      ? product.presentations.flatMap((presentation) => Array.isArray(presentation.composition) ? presentation.composition : [])
      : [];
    const previewEntries = composition.length ? composition : presentationComposition;
    const compositionPreview = el('p', 'product-composition-preview');
    if (previewEntries.length) {
      const distinct = [...new Set(previewEntries.map((item) => item.name).filter(Boolean))];
      const preview = distinct.slice(0, 3).join(' · ');
      const more = distinct.length > 3 ? ` + ${distinct.length - 3} more` : '';
      compositionPreview.textContent = `${preview}${more}`;
    } else {
      compositionPreview.textContent = 'Detailed specifications available on confirmation.';
    }
    content.append(compositionPreview);
    const cta = el('div', 'product-card-footer');
    cta.append(el('span', 'product-details-cta', 'View product details'), el('span', 'product-details-arrow', '↗'));
    openButton.append(content, cta);
    openButton.addEventListener('click', () => openProductDetails(product, openButton, true));
    article.append(openButton);
    return article;
  }

  function render() {
    const visible = visibleProducts();
    grid.replaceChildren();
    resultsCount.textContent = `Showing ${visible.length} ${visible.length === 1 ? 'product' : 'products'}`;
    if (!visible.length) {
      const empty = el('div', 'catalog-empty');
      empty.append(el('strong', '', 'No matching products'), el('p', '', 'Try another product name, ingredient, category or dosage form.'));
      grid.append(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    visible.forEach((product, index) => fragment.append(productCard(product, index)));
    grid.append(fragment);
  }

  function appendFacts(parent, facts) {
    if (!Array.isArray(facts) || !facts.length) return;
    const section = el('section', 'product-detail-section');
    section.append(el('h3', 'product-detail-section-title', 'Product information'));
    const grid = el('div', 'product-facts-grid');
    facts.forEach((fact) => {
      if (!fact || !fact.label || !fact.value) return;
      const item = el('div', 'product-fact');
      item.append(el('span', 'product-fact-label', fact.label), el('strong', 'product-fact-value', fact.value));
      grid.append(item);
    });
    section.append(grid);
    parent.append(section);
  }

  function compositionTable(entries, title) {
    const section = el('section', 'product-detail-section');
    section.append(el('h3', 'product-detail-section-title', title || 'Composition'));
    if (!Array.isArray(entries) || !entries.length) {
      section.append(el('p', 'product-detail-empty', 'Ingredient quantities were not stated in the supplied product information.'));
      return section;
    }
    const wrapper = el('div', 'composition-table-wrap');
    const table = el('table', 'composition-table');
    const thead = el('thead');
    const header = el('tr');
    header.append(el('th', '', 'Ingredient'), el('th', '', 'Amount / strength'));
    thead.append(header);
    const tbody = el('tbody');
    entries.forEach((item) => {
      const row = el('tr');
      row.append(el('td', '', item.name || '—'), el('td', 'composition-amount', item.amount || 'Not stated'));
      tbody.append(row);
    });
    table.append(thead, tbody);
    wrapper.append(table);
    section.append(wrapper);
    return section;
  }

  function appendComposition(parent, product) {
    if (Array.isArray(product.presentations) && product.presentations.length) {
      product.presentations.forEach((presentation) => {
        const section = el('section', 'product-detail-section product-presentation-section');
        section.append(el('h3', 'product-detail-section-title', presentation.name || 'Presentation'));
        if (Array.isArray(presentation.facts) && presentation.facts.length) {
          const facts = el('div', 'product-facts-grid product-presentation-facts');
          presentation.facts.forEach((fact) => {
            if (!fact || !fact.label || !fact.value) return;
            const item = el('div', 'product-fact');
            item.append(el('span', 'product-fact-label', fact.label), el('strong', 'product-fact-value', fact.value));
            facts.append(item);
          });
          if (facts.childElementCount) section.append(facts);
        }
        if (Array.isArray(presentation.composition) && presentation.composition.length) {
          section.append(compositionTable(presentation.composition, presentation.compositionTitle || 'Ingredients'));
        }
        parent.append(section);
      });
      return;
    }
    parent.append(compositionTable(product.composition, product.compositionTitle || 'Composition'));
  }

  function appendDetailSections(parent, sections) {
    if (!Array.isArray(sections) || !sections.length) return;
    sections.forEach((item) => {
      if (!item || !item.title) return;
      const section = el('section', 'product-detail-section product-detail-extra');
      section.append(el('h3', 'product-detail-section-title', item.title));
      (Array.isArray(item.paragraphs) ? item.paragraphs : []).forEach((paragraph) => {
        if (paragraph) section.append(el('p', 'product-detail-summary product-detail-extra-copy', paragraph));
      });
      parent.append(section);
    });
  }

  function appendNotes(parent, notes) {
    if (!Array.isArray(notes) || !notes.length) return;
    const section = el('section', 'product-detail-notes');
    notes.forEach((note) => {
      if (!note || !note.text) return;
      const box = el('div', `product-data-note${note.type === 'warning' ? ' is-warning' : ''}`);
      box.append(el('strong', 'product-data-note-title', note.title || 'Product information note'), el('p', '', note.text));
      section.append(box);
    });
    if (section.childElementCount) parent.append(section);
  }

  function renderGallery(product) {
    const section = el('section', 'product-gallery');
    const images = productGallery(product);
    const main = el('div', 'product-gallery-main');
    const caption = el('p', 'product-gallery-caption');
    const thumbs = el('div', 'product-gallery-thumbs');
    let activeIndex = 0;

    if (!images.length) {
      main.classList.add('image-placeholder');
      main.append(el('div', 'product-image-placeholder-mark', product.name), el('span', 'image-placeholder-note', 'Product artwork not supplied'));
      caption.textContent = 'No product image was included with the supplied materials.';
    } else {
      const mainImage = el('img', 'product-gallery-image');
      mainImage.alt = images[0].alt || `${product.displayName || product.name} product image`;
      mainImage.src = images[0].src;
      mainImage.loading = 'eager';
      mainImage.decoding = 'async';
      mainImage.addEventListener('error', () => {
        mainImage.remove();
        main.classList.add('image-placeholder');
        main.append(el('div', 'product-image-placeholder-mark', product.name), el('span', 'image-placeholder-note', 'Product artwork unavailable'));
      }, { once: true });
      main.append(mainImage);
      caption.textContent = images[0].caption || '';

      if (images.length > 1) {
        images.forEach((image, index) => {
          const thumb = el('button', 'product-gallery-thumb');
          thumb.type = 'button';
          thumb.setAttribute('aria-label', `Show image ${index + 1}: ${image.caption || image.alt || product.name}`);
          thumb.setAttribute('aria-pressed', String(index === 0));
          const thumbImage = el('img');
          thumbImage.src = image.src;
          thumbImage.alt = '';
          thumbImage.loading = 'lazy';
          thumb.append(thumbImage);
          thumbs.append(thumb);
          thumb.addEventListener('click', () => {
            activeIndex = index;
            mainImage.src = images[index].src;
            mainImage.alt = images[index].alt || `${product.displayName || product.name} product image`;
            caption.textContent = images[index].caption || '';
            thumbs.querySelectorAll('button').forEach((button, buttonIndex) => {
              const active = buttonIndex === activeIndex;
              button.classList.toggle('is-active', active);
              button.setAttribute('aria-pressed', String(active));
            });
          });
          if (index === 0) thumb.classList.add('is-active');
        });
      }
    }

    section.append(main, caption);
    if (thumbs.childElementCount) section.append(thumbs);
    return section;
  }

  function renderProductDetails(product) {
    dialogContent.replaceChildren();
    const header = el('div', 'product-detail-header');
    const headingMeta = el('div', 'product-detail-meta');
    headingMeta.append(el('span', 'product-detail-category', product.category || 'Product'));
    if (product.form) headingMeta.append(el('span', 'product-detail-form', product.form));
    const title = el('h2', 'product-detail-title', product.displayName || product.name);
    title.id = 'product-dialog-heading';
    header.append(headingMeta, title);
    if (product.intro) header.append(el('p', 'product-detail-intro', product.intro));
    dialogContent.append(header);

    const layout = el('div', 'product-detail-layout');
    const left = el('div', 'product-detail-visual-column');
    left.append(renderGallery(product));
    const sourceBox = el('div', 'product-source-box');
    sourceBox.append(el('span', 'product-source-label', 'Portfolio partner'));
    if (product.partnerName) sourceBox.append(el('strong', 'product-source-partner-name', product.partnerName));
    if (product.sourceUrl && /^https:\/\//i.test(product.sourceUrl)) {
      const sourceLink = el('a', 'product-source-button', product.sourceLabel || `View ${product.partnerName || 'partner'} product listing`);
      sourceLink.href = product.sourceUrl;
      sourceLink.target = '_blank';
      sourceLink.rel = 'noopener noreferrer';
      sourceLink.append(el('span', '', '↗'));
      sourceBox.append(sourceLink);
    }
    left.append(sourceBox);

    const right = el('div', 'product-detail-information');
    if (product.summary) {
      const overview = el('section', 'product-detail-section product-detail-overview');
      overview.append(el('h3', 'product-detail-section-title', 'Overview'), el('p', 'product-detail-summary', product.summary));
      right.append(overview);
    }
    appendFacts(right, product.facts);
    appendComposition(right, product);
    appendDetailSections(right, product.detailSections);
    appendNotes(right, product.dataNotes);
    layout.append(left, right);
    dialogContent.append(layout);

    const footerNote = el('p', 'product-detail-disclaimer');
    footerNote.textContent = 'Product information is transcribed from the supplied product artwork and/or the strategic partner listing for identification and professional reference. Always verify details against the current approved product label and pack insert. No dosage directions, treatment indications or medical advice are provided here.';
    dialogContent.append(footerNote);
  }

  function productFromHash() {
    const match = window.location.hash.match(/^#product=([^&]+)$/);
    if (!match) return null;
    const id = decodeURIComponent(match[1]);
    return products.find((product) => product.id === id) || null;
  }

  function openProductDetails(product, opener = null, updateHash = true) {
    if (!product) return;
    if (activeProductId === product.id && dialog.open) return;
    activeProductId = product.id;
    lastOpener = opener || lastOpener;
    renderProductDetails(product);
    if (!dialog.open) dialog.showModal();
    if (updateHash) {
      const nextHash = `#product=${encodeURIComponent(product.id)}`;
      if (window.location.hash !== nextHash) window.history.pushState({ productId: product.id }, '', nextHash);
    }
  }

  function closeProductDetails() {
    if (dialog.open) dialog.close();
  }

  dialog.addEventListener('close', () => {
    activeProductId = null;
    if (window.location.hash.startsWith('#product=')) {
      // On the hosted site this removes the product deep-link without adding
      // another history entry. Keep the dialog usable in sandboxed preview
      // contexts where the History API may reject URL changes.
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      } catch (error) {
        // The detail dialog is already closed; a restricted preview may keep
        // the hash until navigation. This must not interrupt focus restoration.
      }
    }
    if (lastOpener && lastOpener.isConnected) lastOpener.focus();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeProductDetails();
  });

  dialogClose?.addEventListener('click', closeProductDetails);

  window.addEventListener('hashchange', () => {
    const product = productFromHash();
    if (product) openProductDetails(product, null, false);
    else if (dialog.open) dialog.close();
  });

  searchInput.addEventListener('input', () => {
    activeSearch = normalize(searchInput.value);
    render();
  });

  categoryFilters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    activeCategory = button.dataset.category || 'all';
    updateFilters();
    render();
  });

  formFilters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-form]');
    if (!button) return;
    activeForm = button.dataset.form || 'all';
    updateFilters();
    render();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  async function loadProducts() {
    try {
      const response = await fetch('products.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Could not load product data (${response.status}).`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Product data must be an array.');
      const valid = data.filter((item) =>
        item && typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.displayName === 'string' &&
        typeof item.category === 'string' &&
        typeof item.categorySlug === 'string' &&
        typeof item.form === 'string' &&
        typeof item.formSlug === 'string' &&
        (!item.sourceUrl || (typeof item.sourceUrl === 'string' && /^https:\/\//i.test(item.sourceUrl))) &&
        (!item.partnerName || typeof item.partnerName === 'string')
      );
      if (!valid.length) throw new Error('No valid product entries were found.');
      if (valid.length !== data.length) throw new Error('One or more product entries have an invalid or incomplete structure.');
      products = valid;
      buildFilters();

      const params = new URLSearchParams(window.location.search);
      const categoryParam = params.get('category') || params.get('cat');
      if (categoryParam && groupBy(products, (product) => product.category, (product) => product.categorySlug).some((item) => item.key === slugify(categoryParam))) {
        activeCategory = slugify(categoryParam);
      }
      const formParam = params.get('form');
      const normalisedFormParam = formParam ? slugify(formParam).replace(/s$/, '') : '';
      if (formParam && [...new Set(products.flatMap(dosageFormKeys))].some((key) => key === normalisedFormParam || key === slugify(formParam))) {
        activeForm = [...new Set(products.flatMap(dosageFormKeys))].find((key) => key === normalisedFormParam || key === slugify(formParam)) || 'all';
      }
      updateFilters();
      render();
      const deepLinkedProduct = productFromHash();
      if (deepLinkedProduct) openProductDetails(deepLinkedProduct, null, false);
    } catch (error) {
      console.error('Mass Corporation catalogue error:', error);
      resultsCount.textContent = 'Product portfolio unavailable';
      const message = el('div', 'catalog-empty');
      message.append(el('strong', '', 'We could not load the product portfolio.'), el('p', '', 'Please refresh the page or contact Mass Corporation for current product information.'));
      grid.replaceChildren(message);
    }
  }

  loadProducts();
})();
