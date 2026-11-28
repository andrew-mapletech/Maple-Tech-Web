/* Refurbished PC catalogue: renders data/inventory.json, with filters. */
(function () {
  var d = document, grid = d.getElementById('products');
  if (!grid) return;
  var fAvail = d.getElementById('f-avail'), fCpu = d.getElementById('f-cpu'), fPrice = d.getElementById('f-price'), count = d.getElementById('count');
  var items = [];
  var LABEL = { available: 'Available', reserved: 'Reserved', sold: 'Sold' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return typeof n === 'number' ? 'CA$' + n.toLocaleString('en-CA') : 'Contact for price'; }
  function cpuFamily(p) { return String(p || '').trim(); }

  function spec(k, v) { return v ? '<dt>' + k + '</dt><dd>' + esc(v) + '</dd>' : ''; }
  function card(p) {
    var st = LABEL[p.status] ? p.status : 'available';
    var photo = (p.photos && p.photos[0])
      ? '<img src="' + esc(p.photos[0]) + '" alt="' + esc(p.name) + '" loading="lazy" width="800" height="600">'
      : '<svg class="ph" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="10" width="48" height="32" rx="3"/><path d="M24 54h16M32 42v12"/></svg>';
    var href = 'contact.html?category=pc&pc=' + encodeURIComponent(p.name) + '#request';
    var cta = st === 'sold' ? '<span class="btn btn-outline" aria-disabled="true" style="opacity:.5;pointer-events:none">Sold</span>'
      : '<a class="btn btn-primary" href="' + href + '">Inquire about this PC</a>';
    return '<article class="product reveal in"><div class="product-photo">' + photo + '<span class="badge ' + st + '">' + LABEL[st] + '</span></div>' +
      '<div class="product-body"><div class="product-top"><h3>' + esc(p.name) + '</h3><span class="price">' + money(p.price) + '</span></div>' +
      '<dl class="specs">' + spec('Processor', p.processor) + spec('RAM', p.ram) + spec('Storage', p.storage) + spec('Graphics', p.graphics) +
      spec('Operating system', p.os) + spec('Condition', p.condition) + spec('Warranty', p.warranty) + '</dl>' +
      (p.notes ? '<p style="font-size:.9rem;color:var(--muted)">' + esc(p.notes) + '</p>' : '') + cta + '</div></article>';
  }

  function render() {
    var a = fAvail.value, c = fCpu.value, max = parseFloat(fPrice.value);
    var list = items.filter(function (p) {
      if (a !== 'all' && (p.status || 'available') !== a) return false;
      if (c && cpuFamily(p.processor) !== c) return false;
      if (max && typeof p.price === 'number' && p.price > max) return false;
      return true;
    });
    if (!items.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>No computers listed right now</h3><p>Our refurbished stock is limited and changes often. Send us what you need and we will let you know when a suitable computer is ready.</p><a class="btn btn-primary" href="contact.html?category=pc#request">Ask about upcoming stock</a></div>';
      count.textContent = ''; return;
    }
    count.textContent = list.length + (list.length === 1 ? ' computer' : ' computers');
    grid.innerHTML = list.length ? list.map(card).join('') : '<div class="empty" style="grid-column:1/-1"><h3>Nothing matches those filters</h3><p>Try widening the price or processor filter.</p></div>';
  }

  fetch('data/inventory.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
    items = (j.computers || []);
    var cpus = []; items.forEach(function (p) { var c = cpuFamily(p.processor); if (c && cpus.indexOf(c) < 0) cpus.push(c); });
    cpus.sort().forEach(function (c) { var o = d.createElement('option'); o.value = c; o.textContent = c; fCpu.appendChild(o); });
    render();
  }).catch(function () {
    grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>The catalogue could not be loaded</h3><p>Please refresh, or email inquiry@mapletechitstudio.tech to ask about available computers.</p></div>';
  });
  [fAvail, fCpu, fPrice].forEach(function (el) { el.addEventListener('change', render); });
})();
