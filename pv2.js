// Phase 2 preview behaviour: hero spotlight, reveals, jump bar, hire popover.
// No framework, no network calls. Runs only inside the local preview copy.
(function () {
  var doc = document;
  var root = doc.querySelector('.ib-root');

  /* ---------- preview badge ---------- */
  function badge() {
    var a = doc.createElement('div');
    a.className = 'pv2-badge';
    a.innerHTML = '<i></i>Private preview, not published';
    doc.body.appendChild(a);
  }

  /* ---------- reveal on scroll ---------- */
  function reveals() {
    var items = [].slice.call(doc.querySelectorAll('.ib-rev'));
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-on'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
      items.forEach(function (el) { io.observe(el); });
    }
    [].forEach.call(doc.querySelectorAll('.ib-card img'), function (img) {
      if (img.complete && img.naturalWidth) { img.classList.add('is-ok'); return; }
      img.addEventListener('load', function () { img.classList.add('is-ok'); });
      img.addEventListener('error', function () { img.classList.add('is-ok'); });
    });
  }

  /* ---------- hero spotlight ---------- */
  function hero() {
    var h = doc.querySelector('.ib-hero');
    if (!h) return;
    var veil = h.querySelector('.ib-veil');
    var spot = h.querySelector('.ib-spot');
    var hint = h.querySelector('.ib-hero-hint');
    if (!veil || !spot) return;
    function off() {
      spot.style.transform = 'translate3d(-999px,-999px,0)';
      if (hint) hint.style.opacity = '';
    }
    h.addEventListener('pointermove', function (e) {
      var r = h.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      var rad = (spot.offsetWidth || 320) / 2;
      spot.style.transform = 'translate3d(' + (x - rad) + 'px,' + (y - rad) + 'px,0)';
      veil.style.setProperty('--sx', x + 'px');
      veil.style.setProperty('--sy', y + 'px');
      veil.style.setProperty('--sr', rad + 'px');
      if (hint) hint.style.opacity = '0';
    }, { passive: true });
    h.addEventListener('pointerleave', off);
    off();
  }

  /* ---------- hire popover ---------- */
  function hire() {
    var wrap = doc.querySelector('.ib-hire');
    if (!wrap) return;
    var btn = wrap.querySelector('.ib-pill');
    if (!btn) return;
    var pop = null;
    function close() {
      if (pop) { pop.remove(); pop = null; btn.setAttribute('aria-expanded', 'false'); }
    }
    function open() {
      if (pop) return;
      pop = doc.createElement('div');
      pop.className = 'ib-hire-pop';
      pop.innerHTML =
        '<a href="mailto:ibrahimelgohary25@gmail.com"><b>Email</b><small>ibrahimelgohary25@gmail.com</small></a>' +
        '<a href="https://wa.me/201018247083" target="_blank" rel="noopener noreferrer"><b>WhatsApp</b><small>+20 101 824 7083</small></a>';
      wrap.appendChild(pop);
      btn.setAttribute('aria-expanded', 'true');
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); pop ? close() : open(); });
    doc.addEventListener('click', close);
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------- client jump bar ---------- */
  function jump() {
    var bar = doc.querySelector('.pv2-jump');
    if (!bar) return;
    var links = [].slice.call(bar.querySelectorAll('a'));
    var secs = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    function offset() { return bar.getBoundingClientRect().height + 96; }
    var ticking = false;
    function setActive() {
      ticking = false;
      var y = window.scrollY + offset() + 12;
      var idx = 0;
      secs.forEach(function (s, i) {
        if (s && s.getBoundingClientRect().top + window.scrollY <= y) idx = i;
      });
      links.forEach(function (a, i) { a.classList.toggle('is-active', i === idx); });
      var a = links[idx];
      if (a && bar.scrollWidth > bar.clientWidth + 4) {
        var r = a.getBoundingClientRect(), br = bar.getBoundingClientRect();
        if (r.left < br.left + 10 || r.right > br.right - 10) {
          bar.scrollLeft += (r.left - br.left) - (br.width - r.width) / 2;
        }
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(setActive); }
    }, { passive: true });
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = doc.getElementById(a.getAttribute('href').slice(1));
        if (!t) return;
        e.preventDefault();
        var top = t.getBoundingClientRect().top + window.scrollY - offset() + 8;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
        a.focus({ preventScroll: true });
      });
    });
    window.__pv2SetActive = setActive;
    setActive();
  }


  /* ---------- unknown-route guard (live app renders a blank body) ---------- */
  var KNOWN = { '': 'index.html', 'work': 'index.html', 'gulf': 'gulf.html', 'egypt': 'egypt.html',
                'identities': 'identities.html', 'partners': 'partners.html',
                'about': 'about.html', 'contact': 'contact.html' };
  function routeGuard() {
    var h = location.hash || '';
    if (h.indexOf('#/') !== 0) return;
    var r = h.slice(2).split(/[?\/]/)[0].replace(/\.html$/, '').toLowerCase();
    if (Object.prototype.hasOwnProperty.call(KNOWN, r)) {
      location.replace(KNOWN[r] + h.slice(2 + r.length));
      return;
    }
    location.replace('not-found.html');
  }

  /* ---------- capture mode + deep links ---------- */
  function scrollTarget() {
    var q = new URLSearchParams(location.search);
    var s = q.get('s');
    if (q.has('still') || s) {
      doc.documentElement.classList.add('pv2-capture');
      [].forEach.call(doc.querySelectorAll('img[loading="lazy"]'), function (i) { i.loading = 'eager'; });
    }
    var id = s || (location.hash ? location.hash.slice(1) : '');
    if (!id) return;
    var el = doc.getElementById(id);
    if (!el) return;
    var jumpBar = doc.querySelector('.pv2-jump');
    var off = (jumpBar ? jumpBar.getBoundingClientRect().height : 0) + (q.has('exact') ? 0 : 96);
    var top = el.getBoundingClientRect().top + window.scrollY - off;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    if (window.__pv2SetActive) window.__pv2SetActive();
  }

  function boot() {
    routeGuard();
    reveals();
    hero();
    hire();
    jump();
    // let images settle before the capture scroll
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { scrollTarget(); setTimeout(scrollTarget, 250); });
    });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
