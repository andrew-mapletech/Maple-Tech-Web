/* Maple Tech IT Studio — immersive motion layer. Purely decorative; the site works without it. */
(function () {
  var d = document, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  if (reduce) return;

  /* split hero / page headings into words that rise in */
  $$('.hero h1, .page-hero h1').forEach(function (h) {
    var text = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = text.map(function (w, i) { return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>'; }).join(' ');
  });

  /* stagger siblings, and let section heads / steps / checks animate in */
  $$('.grid-3, .grid-2, .products, .steps, .checks, .svc-list').forEach(function (g) {
    $$('.reveal', g).forEach(function (el, i) { el.style.transitionDelay = (i * 110) + 'ms'; });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    $$('.section-head, .steps li, .checks li').forEach(function (el) { io.observe(el); });
  }

  /* scroll progress bar + parallax */
  var bar = d.createElement('div'); bar.className = 'progress'; d.body.appendChild(bar);
  var art = $('.hero-art'), hero = $('.hero'), ticking = false;
  function frame() {
    var h = d.documentElement.scrollHeight - innerHeight, y = scrollY;
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (art && y < innerHeight * 1.2) art.style.translate = '0 ' + (y * .09) + 'px';
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true }); frame();

  if (!fine) return;

  /* cursor-reactive glow in the hero and dark sections */
  function glow(el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }
  if (hero) glow(hero); $$('.dark').forEach(glow);

  /* 3D tilt + highlight on cards and product tiles */
  $$('.card, .product').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add('tilting');
      c.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 6) + 'deg) rotateY(' + ((x - .5) * 8) + 'deg) translateY(-4px)';
      c.style.setProperty('--gx', (x * 100) + '%'); c.style.setProperty('--gy', (y * 100) + '%');
    });
    c.addEventListener('pointerleave', function () { c.classList.remove('tilting'); c.style.transform = ''; });
  });

  /* magnetic primary buttons */
  $$('.btn-primary, .btn-outline').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
})();
