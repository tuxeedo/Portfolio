(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('#mobile-menu');
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.desktop-nav .nav-link')];
  const heroVideo = document.querySelector('.hero-video');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let videoInView = !('IntersectionObserver' in window);
  const updateHeroVideo = () => {
    if (!heroVideo) return;
    if (reducedMotion.matches || document.hidden || !videoInView) {
      heroVideo.pause();
      return;
    }
    heroVideo.play().catch(() => {});
  };

  if (heroVideo) {
    if ('IntersectionObserver' in window) {
      videoInView = false;
      const videoObserver = new IntersectionObserver(([entry]) => {
        videoInView = entry.isIntersecting;
        updateHeroVideo();
      }, { threshold: 0.1 });
      videoObserver.observe(heroVideo);
    }
    document.addEventListener('visibilitychange', updateHeroVideo);
    reducedMotion.addEventListener?.('change', updateHeroVideo);
    updateHeroVideo();
  }

  const setTheme = (theme) => {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    themeButton?.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    try {
      localStorage.setItem('aaditya-portfolio-theme', theme);
    } catch {}
  };

  try {
    const savedTheme = localStorage.getItem('aaditya-portfolio-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme);
  } catch {}

  themeButton?.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  const closeMenu = () => {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation menu');
    mobileMenu.classList.remove('is-open');
    mobileMenu.inert = true;
  };

  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
    mobileMenu.inert = isOpen;
    mobileMenu.classList.toggle('is-open', !isOpen);
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (!mobileMenu?.classList.contains('is-open')) return;
    if (!mobileMenu.contains(event.target) && !menuButton?.contains(event.target)) closeMenu();
  });

  document.querySelectorAll('.filter-button').forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      document.querySelectorAll('.filter-button').forEach((item) => {
        const selected = item === button;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      document.querySelectorAll('.project-card').forEach((card) => {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    if (!prefersReducedMotion) {
      root.classList.add('motion-ready');
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
      document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
    }

    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { threshold: 0, rootMargin: '-22% 0px -68% 0px' });
    sections.forEach((section) => navObserver.observe(section));
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());
  const asideYear = document.querySelector('#aside-year');
  if (asideYear) asideYear.textContent = `NEPAL · ${new Date().getFullYear()} — ∞`;
})();
