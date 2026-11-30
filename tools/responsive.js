(function () {
  if (window.__rspInit) return; window.__rspInit = 1;
  var mq = matchMedia('(max-width: 767px)');
  var mqNav = matchMedia('(max-width: 639px)');
  var ICON_MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function curPill() { return document.querySelector('[data-nav-pill]'); }
  function setOpen(open) {
    var pill = curPill(); if (!pill) return;
    var btn = pill.querySelector('#rsp-menu-btn');
    if (open) pill.setAttribute('data-rsp-open', ''); else pill.removeAttribute('data-rsp-open');
    if (btn) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      btn.innerHTML = open ? ICON_CLOSE : ICON_MENU;
    }
  }
  function ensureBtn() {
    var pill = curPill(); if (!pill) return false;
    var nav = pill.querySelector('nav'); if (!nav) return false;
    if (pill.querySelector('#rsp-menu-btn')) return true;
    if (!nav.id) nav.id = 'rsp-nav';
    var btn = document.createElement('button');
    btn.id = 'rsp-menu-btn'; btn.type = 'button';
    btn.setAttribute('aria-label', 'Menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', nav.id);
    btn.innerHTML = ICON_MENU;
    pill.insertBefore(btn, nav);
    return true;
  }
  document.addEventListener('click', function (e) {
    var pill = curPill(); if (!pill) return;
    if (e.target.closest && e.target.closest('#rsp-menu-btn')) { setOpen(!pill.hasAttribute('data-rsp-open')); return; }
    if (!pill.contains(e.target) || (e.target.closest && e.target.closest('nav a'))) setOpen(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  mqNav.addEventListener('change', function () { if (!mqNav.matches) setOpen(false); });
  new MutationObserver(function () { ensureBtn(); }).observe(document.documentElement, { childList: true, subtree: true });

  // Tap targets at least 44px tall on small screens
  var tapped = [];
  function tapFix() {
    tapped.forEach(function (el) { el.style.minHeight = el.__rspMh; el.style.display = el.__rspD; el.style.alignItems = el.__rspAi; });
    tapped = [];
    if (!mq.matches) return;
    var els = document.querySelectorAll('a, button');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('p, li, dd, blockquote')) continue; // links inside running text
      if (el.closest('header')) continue; // keep the menu bar its original height
      var r = el.getBoundingClientRect();
      if (!r.width || r.height >= 44) continue;
      var cs = getComputedStyle(el);
      if (cs.display === 'none') continue;
      el.__rspMh = el.style.minHeight; el.__rspD = el.style.display; el.__rspAi = el.style.alignItems;
      el.style.minHeight = '44px';
      if (cs.display === 'inline') el.style.display = 'inline-flex';
      if (/flex/.test(el.style.display || cs.display)) el.style.alignItems = 'center';
      tapped.push(el);
    }
  }

  // Body text never below 16px
  var bumped = [];
  function textFix() {
    var els = document.querySelectorAll('main *, article *, section *, footer *');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('nav, header [data-nav-pill]')) continue;
      var own = '';
      for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) own += n.textContent;
      own = own.trim();
      if (own.length < 40) continue;
      var cs = getComputedStyle(el);
      if (cs.textTransform === 'uppercase') continue;
      if (parseFloat(cs.fontSize) < 16) { el.style.fontSize = '16px'; bumped.push(el); }
    }
  }

  var tries = 0;
  (function poll() {
    var pill = document.querySelector('[data-nav-pill]');
    if (pill && pill.querySelector('nav a')) { ensureBtn(); [300, 1500, 4000].forEach(function (ms) { setTimeout(function () { textFix(); tapFix(); }, ms); }); return; }
    if (++tries < 300) setTimeout(poll, 50);
  })();
  mq.addEventListener('change', tapFix);

  // Dissolve between pages: fade the current page out, then navigate (new page fades in via CSS)
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', function (e) {
    if (reduceMotion || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.hasAttribute('data-back')) { document.documentElement.classList.add('rsp-leaving'); return; } // site's own back-navigation
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (_) { return; }
    if (u.origin !== location.origin || !/(\.html|\/)$/.test(u.pathname)) return;
    if (u.pathname === location.pathname) return; // same-page #anchors scroll as before
    e.preventDefault();
    document.documentElement.classList.add('rsp-leaving');
    setTimeout(function () { location.href = u.href; }, 260);
  });
  addEventListener('pageshow', function () { document.documentElement.classList.remove('rsp-leaving'); });

  // Faster page switches: fetch the menu pages in the background once this page is idle,
  // and fetch any other page as soon as a visitor starts pressing its link.
  var fetched = {};
  function prefetch(href) {
    try {
      var u = new URL(href, location.href);
      if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname) || u.pathname === location.pathname) return;
      if (fetched[u.pathname]) return; fetched[u.pathname] = 1;
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.pathname; document.head.appendChild(l);
    } catch (e) {}
  }
  var idle = window.requestIdleCallback || function (fn) { setTimeout(fn, 2500); };
  setTimeout(function () { idle(function () { prefetch('index.html'); prefetch('about.html'); }); }, 3000);
  ['pointerdown', 'touchstart', 'mouseover'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a) prefetch(a.getAttribute('href'));
    }, { passive: true });
  });
})();
