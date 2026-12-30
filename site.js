// Gourmet Records: album version tabs, the "More ways to listen" window, videos and the contact form.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Explicit / Clean / Instrumental
  $$('[data-editions]').forEach(function (box) {
    var data = JSON.parse(box.getAttribute('data-editions'));
    var tabs = $$('[data-pick]', box), hover = box.hasAttribute('data-hover');
    function pick(n) {
      var e = data[n];
      tabs.forEach(function (t, i) { t.setAttribute('aria-pressed', String(i === n)); });
      $('.strip', box).style.transform = 'translateX(' + e.shift + ')';
      if (e.line) $('[data-line]', box).textContent = e.line;
      if (e.date) $('[data-date]', box).textContent = e.date;
      if (e.links) $$('[data-link]', box).forEach(function (a) {
        var u = e.links[a.getAttribute('data-link')];
        a.hidden = !u;
        if (u) a.href = u;
      });
      if (e.times) $$('[data-time]', box).forEach(function (s, i) { s.textContent = e.times[i]; });
      if (e.more) $$('#more [data-more]').forEach(function (a) {
        var u = e.more[a.getAttribute('data-more')];
        a.hidden = !u;
        if (u) a.href = u;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      if (hover) {
        t.addEventListener('mouseenter', function () { pick(i); });
        t.addEventListener('focus', function () { pick(i); });
      }
    });
    if (hover) box.addEventListener('mouseleave', function () { pick(0); });
  });

  // Newspaper on Home: turn the page with an arrow or a click on the paper
  var paper = $('#paper');
  if (paper) {
    document.documentElement.classList.add('js');
    var pages = [$('#paper-sodapop'), $('#paper-gravity')];
    var turn = function (n, focus) {
      paper.classList.toggle('p2', n === 1);
      pages.forEach(function (p, i) { p.inert = i !== n; });
      if (focus) $('.top', pages[n]).focus({ preventScroll: true });
      if (paper.getBoundingClientRect().top < 0) paper.scrollIntoView({ block: 'start' });
    };
    paper.addEventListener('click', function (e) {
      var b = e.target.closest('button, a');
      if (b && b.hasAttribute('data-read')) { $$('.lyr', paper).forEach(function (l) { l.classList.add('all'); }); return; }
      if (b && b.hasAttribute('data-turn')) { turn(+b.getAttribute('data-turn'), true); return; }
      if (b || String(window.getSelection())) return;
      turn(paper.classList.contains('p2') ? 0 : 1);
    });
  }

  // More ways to listen
  var more = $('#more');
  if (more) {
    $('#more-open').addEventListener('click', function () { more.showModal(); });
    $('#more-close').addEventListener('click', function () { more.close(); });
    more.addEventListener('click', function (e) { if (e.target === more) more.close(); });
  }

  // Videos play right on the page. Nothing loads from YouTube until someone presses play.
  var playing = null;
  function stop() {
    if (!playing) return;
    playing.pic.innerHTML = playing.html;
    playing.link.href = playing.href;
    playing.link.setAttribute('aria-label', playing.label);
    playing = null;
  }
  $$('a[data-video]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (!link.hasAttribute('href')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      stop();
      var pic = $('[data-pic]', link);
      playing = { link: link, pic: pic, html: pic.innerHTML, href: link.href, label: link.getAttribute('aria-label') };
      link.removeAttribute('href');
      link.removeAttribute('aria-label');
      var f = document.createElement('iframe');
      f.className = 'player';
      f.title = link.getAttribute('data-title') + ' by Mr. Jackson, video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = 'https://www.youtube-nocookie.com/embed/' + link.getAttribute('data-video') + '?autoplay=1&rel=0&playsinline=1';
      var frame = $('.vframe', pic);
      pic.innerHTML = '';
      pic.appendChild(f);
      if (frame) pic.appendChild(frame);
      f.focus();
    });
  });

  // Contact form
  var form = $('#contact-form');
  if (form) {
    var note = $('#form-note'), button = $('button[type=submit]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fail = function () {
        note.textContent = 'Sorry, your message didn’t go through. Please try again in a moment.';
        button.disabled = false;
        button.textContent = 'Send';
      };
      if (!form.elements.access_key.value) {
        note.textContent = 'This is a preview. The form isn’t connected yet, so nothing was sent.';
        return;
      }
      button.disabled = true;
      button.textContent = 'Sending';
      note.textContent = '';
      fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r.success) return fail();
          form.hidden = true;
          var t = $('#form-thanks');
          t.hidden = false;
          t.focus();
        })
        .catch(fail);
    });
  }
})();

// Merch: color, side, size, zoom and the bag
(function () {
  var SELL = true, src = document.getElementById('wares');
  if (!src) return;
  var WARES = JSON.parse(src.textContent), MOST = 10;
  function ware(n) { return WARES.find(function (w) { return w.n === n; }); }
  function cost(w, z) { return w.p + (z === 3 ? 2 : 0); } // XXL costs two dollars more
  function press(list, b) { list.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }
  document.querySelectorAll('[data-guide]').forEach(function (b) { b.addEventListener('click', function () { document.getElementById('guide-' + b.getAttribute('data-guide')).showModal(); }); });
  document.querySelectorAll('.sizes-pop, .zoom').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });

  // The bag is kept in this browser tab only. Names, prices and ids are always read from the page.
  var opener = document.querySelector('.bag-open'), pop = document.querySelector('.bag-pop'), bag = [];
  function id(x) { var w = ware(x.n); return w && w.c[x.c] && w.c[x.c].ids[x.z]; }
  function load() { try { bag = JSON.parse(sessionStorage.getItem('bag') || '[]').filter(function (x) { return id(x) && x.q > 0 && x.q <= MOST; }); } catch (e) { bag = []; } }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function draw() {
    if (!opener) return;
    try { sessionStorage.setItem('bag', JSON.stringify(bag)); } catch (e) {}
    var n = 0, sum = 0, ul = pop.querySelector('ul'); ul.textContent = '';
    bag.forEach(function (x) {
      var w = ware(x.n), c = w.c[x.c], z = w.z[x.z], each = cost(w, x.z), what = x.n + ', ' + c.n + ', ' + z;
      n += x.q; sum += each * x.q;
      var li = el('li'), im = el('img'), q = el('div', '', 'qty'), less = el('button', '\u2212'), more = el('button', '+');
      im.src = c.i; im.alt = '';
      less.type = more.type = 'button'; less.setAttribute('aria-label', 'One less: ' + what); more.setAttribute('aria-label', 'One more: ' + what); more.disabled = x.q >= MOST;
      function step(by) { x.q += by; var at = bag.indexOf(x); if (x.q < 1) bag.splice(at, 1); draw(); if (!bag.length) { pop.close(); return; } var b = pop.querySelectorAll('li')[Math.min(at, bag.length - 1)].querySelectorAll('.qty button')[by > 0 ? 1 : 0]; if (!b.disabled) b.focus(); }
      less.addEventListener('click', function () { step(-1); }); more.addEventListener('click', function () { step(1); });
      var small = el('small', c.n + ', ' + z); small.append(el('span', ', '), el('i', '$' + each));
      q.append(less, el('span', String(x.q)), more); li.append(im, el('b', x.n), q, small); ul.append(li);
    });
    opener.hidden = !n; opener.querySelector('span').textContent = n; opener.setAttribute('aria-label', 'Open your bag, ' + n + (n === 1 ? ' piece' : ' pieces'));
    pop.querySelector('[data-sum]').textContent = '$' + sum;
  }
  function add(n, c, z) {
    var x = bag.find(function (y) { return y.n === n && y.c === c && y.z === z; });
    if (x) x.q = Math.min(MOST, x.q + 1); else bag.push({ n: n, c: c, z: z, q: 1 });
    draw(); pop.showModal(); pop.querySelector('[data-pay]').focus({ preventScroll: true });
  }
  if (opener) {
    opener.addEventListener('click', function () { pop.showModal(); });
    pop.querySelector('[data-pay]').addEventListener('click', function () {
      location.href = 'https://gourmet-records-shop.fourthwall.com/cart/checkout?products=' + bag.map(function (x) { return id(x) + ':' + x.q; }).join(',') + '&currency=USD';
    });
    load(); draw();
    // Coming back with the browser's Back button shows the bag as it is now
    addEventListener('pageshow', function (e) { if (e.persisted) { load(); draw(); } });
  }

  document.querySelectorAll('[data-ware]').forEach(function (w) {
    var all = function (s) { return Array.prototype.slice.call(w.querySelectorAll(s)); };
    var me = ware(w.getAttribute('data-ware')), color = 0, side = 0, size = -1;
    var label = w.querySelector('[data-buy]'), note = w.querySelector('.note'), price = w.querySelector('[data-price]');
    function slug(c) { return me.c[c].n.toLowerCase().replace(/ /g, '-'); }
    function show() {
      all('img[data-c]').forEach(function (i) { i.hidden = +i.getAttribute('data-c') !== color || (i.hasAttribute('data-s') && +i.getAttribute('data-s') !== side); });
      all('.hold a, h2 a').forEach(function (a) { a.hash = color ? slug(color) : ''; });
    }
    var colors = all('[data-color]');
    colors.forEach(function (b, i) { b.addEventListener('click', function () { press(colors, b); color = i; show(); note.textContent = ''; }); });
    all('[data-size]').forEach(function (b, i, l) { b.addEventListener('click', function () { press(l, b); size = i; label.textContent = SELL ? 'Add to bag' : 'Coming soon'; price.textContent = '$' + cost(me, i); note.textContent = ''; }); });
    w.querySelector('.buy').addEventListener('click', function () {
      if (!SELL) { note.textContent = 'Not on sale yet. Please check back soon.'; return; }
      if (size < 0) { note.textContent = 'Please choose a size first.'; return; }
      add(me.n, color, size);
    });

    // On the merch page: a mouse over the picture shows the back; on a phone the small arrow does
    var f = w.querySelector('.flip'), t = w.querySelector('.turn-over');
    if (f) {
      f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') f.classList.add('over'); });
      f.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') f.classList.remove('over'); });
      t.addEventListener('click', function () { t.setAttribute('aria-pressed', String(f.classList.toggle('over'))); });
      return;
    }

    // On a piece's own page: front and back, and a close look
    var at = me.c.findIndex(function (c, i) { return i && location.hash === '#' + slug(i); });
    if (at > 0) { press(colors, colors[at]); color = at; show(); }
    all('[data-side]').forEach(function (b, i, l) { b.addEventListener('click', function () { press(l, b); side = i; show(); }); });
    var look = w.querySelector('.look'), zoom = document.querySelector('.zoom'), pan = zoom.querySelector('.pan'), big = pan.querySelector('img');
    function to(x, y) { pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) * x; pan.scrollTop = (pan.scrollHeight - pan.clientHeight) * y; }
    look.addEventListener('click', function (e) {
      var now = all('.look > img').find(function (i) { return !i.hidden; }), r = now.getBoundingClientRect();
      big.width = now.getAttribute('width'); big.height = now.getAttribute('height'); big.src = now.src; big.alt = now.alt;
      zoom.showModal();
      // Start where the picture was pressed; a phone or the keyboard starts on the print
      var W = big.offsetWidth, H = big.offsetHeight, m = e.detail && e.pointerType === 'mouse';
      if (m) to(e.clientX / innerWidth, e.clientY / innerHeight);
      else { var x = .5, y = .42; if (e.detail) { x = (e.clientX - r.left) / r.width; y = (e.clientY - r.top) / r.height; } pan.scrollLeft = W * x - pan.clientWidth / 2; pan.scrollTop = H * y - pan.clientHeight / 2; }
      pan.focus({ preventScroll: true });
    });
    pan.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') to(e.clientX / innerWidth, e.clientY / innerHeight); });
    big.addEventListener('click', function (e) { if (e.pointerType === 'mouse') zoom.close(); });
  });
})();
