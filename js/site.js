/* Maple Tech IT Studio — shared behaviour: nav, reveal, service request form */
(function () {
  var d = document, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  d.documentElement.classList.add('js');

  /* header + mobile menu */
  var header = $('.site-header'), btn = $('.menu-btn'), links = $('#nav-links');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (btn) {
    btn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
    $$('a', links).forEach(function (a) { a.addEventListener('click', function () { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }); });
  }

  /* reveal on scroll */
  var items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* service request form */
  var form = $('#request-form');
  if (!form) return;
  var status = $('#form-status');
  var params = new URLSearchParams(location.search);
  if (params.get('category')) { var cat = $('#category'); if (cat) cat.value = params.get('category'); }
  if (params.get('pc')) { var det = $('#details'); if (det && !det.value) det.value = 'I am interested in this computer: ' + params.get('pc') + '\n\n'; }

  function setErr(input, msg) {
    var err = $('#' + input.id + '-err');
    if (err) err.textContent = msg || '';
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    return !msg;
  }
  function validate() {
    var ok = true, n = $('#name'), e = $('#email'), p = $('#phone'), c = $('#category'), t = $('#details');
    ok = setErr(n, n.value.trim().length < 2 ? 'Please enter your full name.' : '') && ok;
    ok = setErr(e, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.value.trim()) ? 'Please enter a valid email address.' : '') && ok;
    ok = setErr(p, p.value && !/^[0-9+()\-.\s]{7,20}$/.test(p.value.trim()) ? 'Please enter a valid phone number, or leave it blank.' : '') && ok;
    ok = setErr(c, !c.value ? 'Please choose a service category.' : '') && ok;
    ok = setErr(t, t.value.trim().length < 10 ? 'Please tell us a little more (at least 10 characters).' : '') && ok;
    return ok;
  }
  $$('input,select,textarea', form).forEach(function (el) { el.addEventListener('blur', function () { if (el.id !== 'when' && el.id !== 'website') validate(); }); });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    status.className = 'form-status'; status.textContent = '';
    if (!validate()) { var bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
    // Resend isn't set up yet: open the visitor's email app with the request prefilled.
    // (To use the server form again, restore the fetch(form.action, ...) call to php/request.php.)
    if ($('#website').value) return;
    var cats = { pc: 'Refurbished PC inquiry', repair: 'Computer repair', upgrade: 'Hardware upgrade', 'home-it': 'Home IT support', other: 'Other' };
    var v = function (id) { return $('#' + id).value.trim(); };
    var body = 'Name: ' + v('name') + '\nEmail: ' + v('email') + '\nPhone: ' + (v('phone') || '-') +
      '\nCategory: ' + (cats[v('category')] || v('category')) + '\nPreferred time: ' + (v('when') || '-') +
      '\n\n' + v('details');
    window.location.href = 'mailto:inquiry@mapletechitstudio.tech?subject=' +
      encodeURIComponent('Service request: ' + (cats[v('category')] || v('category'))) + '&body=' + encodeURIComponent(body);
    status.className = 'form-status ok';
    status.textContent = 'Your email app should open with your request ready to send. If it does not, please email inquiry@mapletechitstudio.tech directly.';
  });
})();
