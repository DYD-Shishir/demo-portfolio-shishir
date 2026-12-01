/**
 * Navigation state, active section tracking, and accessible mobile drawer.
 */

export function initNavigation() {
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const mobileLinks = Array.from(document.querySelectorAll('[data-mobile-link]'));
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  let isDrawerOpen = false;

  function updateHeaderScrolled() {
    if (!header) return;
    if (window.scrollY > 32) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  function setDrawerOpen(open) {
    if (!drawer || !menuBtn) return;
    isDrawerOpen = open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    drawer.setAttribute('aria-hidden', String(!open));

    if (open) {
      drawer.classList.remove('hidden');
      drawer.classList.add('flex');
      iconOpen?.classList.add('hidden');
      iconClose?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      mobileLinks[0]?.focus();
    } else {
      drawer.classList.add('hidden');
      drawer.classList.remove('flex');
      iconOpen?.classList.remove('hidden');
      iconClose?.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  menuBtn?.addEventListener('click', () => {
    setDrawerOpen(!isDrawerOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      setDrawerOpen(false);
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isDrawerOpen) {
      setDrawerOpen(false);
      menuBtn?.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && isDrawerOpen) {
      setDrawerOpen(false);
    }
  });

  window.addEventListener('scroll', updateHeaderScrolled, { passive: true });
  updateHeaderScrolled();

  // Active section highlight
  const sections = ['home', 'about', 'expertise', 'services', 'work', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('is-active', href === `#${id}`);
          });
        }
      },
      {
        rootMargin: '-38% 0px -48% 0px',
        threshold: 0.01,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }
}
