/* Displays the cards and ETB cases listed in cards-data.js.
   Runs on cards.html and cases.html (full list, detail window) and on the
   homepage (a short preview that hides itself when nothing is for sale). */
(function () {
  var CARDS = window.CVC_CARDS || [];
  var EMAIL = 'cardvaultcustoms@gmail.com';
  var DM = 'https://ig.me/m/cardvaultcustoms';
  var ORDER = { available: 0, hold: 1, sold: 2 };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function money(n) {
    return '$' + Number(n).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function isCase(c) { return c.type === 'case'; }
  function gradeText(c) {
    if (isCase(c)) return 'Acrylic case';
    return c.type === 'slab' ? [c.grader, c.grade].filter(Boolean).join(' ') : (c.condition || 'Raw');
  }
  // Nothing here gets the custom-order free shipping offer, so the cost is
  // spelled out next to the price. A card with no amount set is quoted by message.
  function shippingText(c) {
    var ask = '<a href="' + DM + '" target="_blank" rel="noopener">message us for a quote</a>';
    return Number(c.shipping) > 0
      ? '+ ' + money(c.shipping) + ' CAD tracked shipping within Canada. Anywhere else, ' + ask + '.'
      : 'Shipping is extra: ' + ask + '.';
  }
  // Available first, then on hold, then sold; otherwise keep the file's order.
  function sorted(list) {
    return list.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) {
      return (ORDER[a.c.status] - ORDER[b.c.status]) || (a.i - b.i);
    }).map(function (x) { return x.c; });
  }

  function tile(c, base) {
    var p = (c.photos || [])[0];
    var flag = c.status === 'sold' ? (isCase(c) ? 'Sold out' : 'Sold') : (c.status === 'hold' ? 'On hold' : '');
    return '<a class="rc-card' + (c.status === 'sold' ? ' is-sold' : '') + '" href="' + base + '#' + esc(c.id) + '">' +
      '<div class="rc-photo">' +
        (p ? '<img src="' + esc(p.src) + '" loading="lazy" alt="' + esc([c.name, c.number].filter(Boolean).join(' ') + ', ' + gradeText(c)) + '">' : '<span class="rc-nophoto">Photo coming soon</span>') +
        (flag ? '<span class="rc-flag">' + flag + '</span>' : '') +
      '</div>' +
      '<div class="rc-body">' +
        '<span class="rc-grade">' + esc(gradeText(c)) + '</span>' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<p>' + esc(isCase(c) ? (c.fits ? 'Fits ' + c.fits : '') : [c.set, c.number].filter(Boolean).join(' · ')) + '</p>' +
        '<div class="rc-price">' + (c.status === 'sold' ? (isCase(c) ? 'Sold out' : 'Sold') : money(c.price) + ' <span>CAD + shipping</span>') + '</div>' +
      '</div></a>';
  }

  /* ---------- homepage previews ---------- */
  // Each section stays hidden until it has something available.
  function preview(boxId, sectionId, page, wanted) {
    var box = $(boxId);
    if (!box) return;
    var live = CARDS.filter(function (c) { return c.status === 'available' && wanted(c); }).slice(0, 3);
    if (!live.length) return;
    box.innerHTML = live.map(function (c) { return tile(c, page); }).join('');
    $(sectionId).hidden = false;
  }
  preview('cardsPreview', 'cards-for-sale', 'cards.html', function (c) { return !isCase(c); });
  preview('casesPreview', 'cases-for-sale', 'cases.html', isCase);

  /* ---------- full page ---------- */
  var grid = $('cardsGrid');
  if (!grid) return;

  // cases.html lists only cases, cards.html only cards.
  var casePage = grid.getAttribute('data-scope') === 'case';
  CARDS = CARDS.filter(function (c) { return isCase(c) === casePage; });

  var dialog = $('cardDialog');
  var filter = 'all';

  function render() {
    var list = sorted(CARDS.filter(function (c) { return filter === 'all' || c.type === filter; }));
    grid.innerHTML = list.length
      ? list.map(function (c) { return tile(c, ''); }).join('')
      : '<div class="rc-empty"><b>Nothing listed here right now.</b><br>' + (casePage ? 'More cases are on the way. ' : 'New cards are added as we get them. ') +
        '<a href="https://www.instagram.com/cardvaultcustoms" target="_blank" rel="noopener">Follow us on Instagram</a> to see them first.</div>';
  }

  document.querySelectorAll('.rc-filter').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-filter');
      document.querySelectorAll('.rc-filter').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      render();
    });
  });

  function buyArea(c) {
    if (c.status === 'sold' && isCase(c)) return '<p class="rc-small">Sold out right now. <a href="' + DM + '" target="_blank" rel="noopener">Message us</a> and we\'ll tell you when more come in.</p>';
    if (c.status === 'sold') return '<p class="rc-small">This card has sold.</p>';
    if (c.status === 'hold') return '<p class="rc-small">On hold for another buyer. <a href="' + DM + '" target="_blank" rel="noopener">Message us</a> and we\'ll tell you if it frees up.</p>';

    var subject = [c.name, c.number].filter(Boolean).join(' ') + ' (' + gradeText(c) + ')';
    var mail = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Question about ' + subject);
    if (/^https:\/\//.test(c.payLink || '')) {
      var ship = Number(c.shipping) || 0;
      return '<a class="rc-buy" href="' + esc(c.payLink) + '">Buy now, ' + money(c.price + ship) + ' CAD</a>' +
        '<p class="rc-small">' + (ship ? 'Total includes ' + money(ship) + ' shipping within Canada. ' : '') + 'Secure checkout by Stripe. Outside Canada or have a question? <a href="' + DM + '" target="_blank" rel="noopener">Message us</a> or <a href="' + esc(mail) + '">email us</a>.</p>';
    }
    return '<a class="rc-buy" href="' + DM + '" target="_blank" rel="noopener">Message us to buy</a>' +
      '<p class="rc-small">Or <a href="' + esc(mail) + '">email us</a> and we\'ll send you a secure payment link.</p>';
  }

  function openCard(c) {
    var photos = c.photos || [];
    var rows = (isCase(c) ? [
      ['Fits', c.fits], ['Inside size', c.size], ['Thickness', c.thickness], ['Lid', c.lid], ['Colour', c.colour],
      ['Included', c.included || 'Case only, no ETB']
    ] : [
      ['Set', c.set], ['Card number', c.number], ['Rarity', c.rarity], ['Year', c.year], ['Language', c.language],
      ['Grade', c.type === 'slab' ? [c.grader, c.grade, c.gradeLabel].filter(Boolean).join(' ') : ''],
      ['Cert number', c.cert],
      ['Condition', c.type === 'raw' ? [c.condition, '(ungraded, our opinion)'].filter(Boolean).join(' ') : '']
    ]).filter(function (r) { return r[1]; });

    $('cardDetail').innerHTML =
      '<div class="rc-gallery">' +
        (photos.length ? '<img id="rcMain" src="' + esc(photos[0].src) + '" alt="' + esc(c.name) + '"><p class="rc-small" id="rcCaption">' + esc(photos[0].caption) + '</p>' : '') +
        (photos.length > 1 ? '<div class="rc-thumbs">' + photos.map(function (p, i) {
          return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="Photo ' + (i + 1) + ': ' + esc(p.caption) + '"><img src="' + esc(p.src) + '" alt=""></button>';
        }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="rc-info">' +
        '<span class="rc-grade">' + (isCase(c) ? 'Acrylic case' : (c.type === 'slab' ? 'Graded slab' : 'Raw card')) + '</span>' +
        '<h2 id="cardDialogTitle">' + esc(c.name) + '</h2>' +
        '<div class="rc-price">' + money(c.price) + ' <span>CAD</span></div>' +
        (c.status === 'sold' ? '' : '<p class="rc-ship">' + shippingText(c) + '</p>') +
        '<dl>' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' +
        (c.notes ? '<p class="rc-notes">' + esc(c.notes) + '</p>' : '') +
        buyArea(c) +
      '</div>';

    $('cardDetail').querySelectorAll('.rc-thumbs button').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = photos[Number(b.getAttribute('data-i'))];
        $('rcMain').src = p.src;
        $('rcCaption').textContent = p.caption || '';
        $('cardDetail').querySelectorAll('.rc-thumbs button').forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
      });
    });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  // The address bar decides which card is open, so every card has its own link.
  function sync() {
    var id = decodeURIComponent(location.hash.slice(1));
    var c = CARDS.filter(function (x) { return x.id === id; })[0];
    if (c) openCard(c);
    else if (dialog.open) dialog.close();
  }
  dialog.addEventListener('close', function () {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  $('cardDialogClose').addEventListener('click', function () { dialog.close(); });
  window.addEventListener('hashchange', sync);

  render();
  sync();
})();
