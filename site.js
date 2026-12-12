(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-nav');

  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (navigation.classList.contains('is-open') &&
          !navigation.contains(event.target) &&
          !menuButton.contains(event.target)) closeMenu();
    });
  }


  // Use the partner's published logo when available; retain a clean wordmark fallback if it is unavailable.
  document.querySelectorAll('.partner-logo').forEach((logo) => {
    const showFallback = () => {
      const wrap = logo.closest('.partner-logo-wrap');
      if (wrap) wrap.classList.add('logo-unavailable');
    };
    logo.addEventListener('error', showFallback, { once: true });
    if (logo.complete && logo.naturalWidth === 0) showFallback();
  });

  document.querySelectorAll('[data-current-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  // Preserve the original homepage intro: 3 seconds visible, then a 600 ms fade.
  const splash = document.getElementById('splash-screen');
  if (splash) {
    window.setTimeout(() => {
      splash.style.opacity = '0';
      document.body.classList.remove('site-locked');
      window.setTimeout(() => splash.remove(), 650);
    }, 3000);
  } else {
    document.body.classList.remove('site-locked');
  }
})();
