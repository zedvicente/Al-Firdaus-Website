document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const siteHeader = document.querySelector('.site-header');
  if (!toggle || !nav || !siteHeader) return;

  if (!nav.id) nav.id = 'main-navigation';
  toggle.setAttribute('aria-controls', nav.id);

  const sidebarHeading = document.createElement('div');
  sidebarHeading.className = 'sidebar-heading';

  const sidebarLogo = document.querySelector('.brand').cloneNode(true);
  const sidebarToggle = document.createElement('button');
  sidebarToggle.type = 'button';
  sidebarToggle.className = sidebarLogo.className;
  sidebarToggle.classList.add('sidebar-brand');
  sidebarToggle.setAttribute('aria-label', 'Toggle sidebar');
  sidebarToggle.title = 'Toggle sidebar (Ctrl+Shift+S)';
  sidebarToggle.replaceChildren(...Array.from(sidebarLogo.childNodes, (child) => child.cloneNode(true)));
  sidebarHeading.append(sidebarToggle);
  nav.prepend(sidebarHeading);

  let isOpen = false;
  const persistenceKey = 'alFirdaus.sidebarOpen';

  const isSidebarLayout = () => window.matchMedia('(max-width: 960px)').matches;

  const icons = {
    home: 'M3 10.5 12 3l9 7.5M5.5 9.5V20h13V9.5M9 20v-6h6v6',
    about: 'M12 8h.01M11 12h1v4h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
    projects: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    contact: 'M4 5h16v12H9l-5 4V5Z',
    donate: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z'
  };

  nav.querySelectorAll(':scope > a').forEach((link) => {
    const label = link.textContent.trim();
    const iconName = label.toLowerCase();
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('nav-icon');
    path.setAttribute('d', icons[iconName] || icons.home);
    svg.append(path);

    const text = document.createElement('span');
    text.className = 'nav-label';
    text.textContent = label;

    link.setAttribute('aria-label', label);
    link.title = label;
    link.replaceChildren(svg, text);
  });

  const setNavigationOpen = (open, restoreFocus, persist = true) => {
    isOpen = open;
    nav.classList.toggle('open', open);
    siteHeader.classList.toggle('sidebar-active', open);
    document.body.classList.toggle('sidebar-open', open);
    if (persist) {
      if (open) sessionStorage.setItem(persistenceKey, 'true');
      else sessionStorage.removeItem(persistenceKey);
    }
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.setAttribute('aria-hidden', String(!open && isSidebarLayout()));
    nav.inert = !open && isSidebarLayout();

    if (open) {
      nav.querySelector(':scope > a')?.focus({ preventScroll: true });
    } else {
      if (restoreFocus) toggle.focus();
    }
  };

  toggle.addEventListener('click', () => {
    setNavigationOpen(!isOpen, false);
  });

  sidebarToggle.addEventListener('click', () => {
    setNavigationOpen(false, true);
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      setNavigationOpen(!isOpen, isOpen);
    }
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (isOpen) sessionStorage.setItem(persistenceKey, 'true');
    });
  });

  document.addEventListener('pointerdown', (event) => {
    if (isOpen && !nav.contains(event.target) && !toggle.contains(event.target)) {
      setNavigationOpen(false, false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setNavigationOpen(false, true);
    }
  });

  window.addEventListener('resize', () => {
    if (!isSidebarLayout() && isOpen) setNavigationOpen(false, false);
    if (!isSidebarLayout()) {
      nav.setAttribute('aria-hidden', 'false');
      nav.inert = false;
    } else if (!isOpen) {
      nav.setAttribute('aria-hidden', 'true');
      nav.inert = true;
    }
  });

  nav.setAttribute('aria-hidden', String(isSidebarLayout()));
  nav.inert = isSidebarLayout();
  if (sessionStorage.getItem(persistenceKey) === 'true') {
    setNavigationOpen(true, false, false);
  }
  document.documentElement.classList.remove('sidebar-preload');
});