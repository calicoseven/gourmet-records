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

// Merch: color, side and size
(function () {
  var SELL = true;
  document.querySelectorAll('[data-guide]').forEach(function (b) { b.addEventListener('click', function () { document.getElementById('guide-' + b.getAttribute('data-guide')).showModal(); }); });
  document.querySelectorAll('.sizes-pop').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
  // The bag: kept in this browser tab only. Names, prices and ids are always read from the page.
  var opener = document.querySelector('.bag-open'), pop = document.querySelector('.bag-pop'), bag = [], MOST = 10;
  function ware(n) { return Array.prototype.find.call(document.querySelectorAll('[data-ware]'), function (w) { return w.getAttribute('data-ware') === n; }); }
  function id(x) { return ((ware(x.n).getAttribute('data-ids').split('|')[x.c] || '').split(' '))[x.z]; }
  try { bag = JSON.parse(sessionStorage.getItem('bag') || '[]').filter(function (x) { return ware(x.n) && id(x) && x.q > 0 && x.q <= MOST; }); } catch (e) { bag = []; }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function draw() {
    if (!opener) return;
    try { sessionStorage.setItem('bag', JSON.stringify(bag)); } catch (e) {}
    var n = 0, sum = 0, ul = pop.querySelector('ul'); ul.textContent = '';
    bag.forEach(function (x) {
      var w = ware(x.n), c = w.querySelectorAll('[data-color]')[x.c] || w.querySelector('.only'), z = w.querySelectorAll('[data-size]')[x.z].textContent;
      var cost = +w.querySelector('[data-price]').getAttribute('data-price') + (x.z === 3 ? 2 : 0), what = x.n + ', ' + c.textContent + ', ' + z;
      n += x.q; sum += cost * x.q;
      var li = el('li'), im = el('img'), q = el('div', '', 'qty'), less = el('button', '−'), more = el('button', '+');
      im.src = w.querySelectorAll('.front img')[x.c].src; im.alt = '';
      less.type = more.type = 'button'; less.setAttribute('aria-label', 'One less: ' + what); more.setAttribute('aria-label', 'One more: ' + what); more.disabled = x.q >= MOST;
      function step(by) { x.q += by; if (x.q < 1) bag.splice(bag.indexOf(x), 1); var at = bag.indexOf(x); draw(); if (!bag.length) { pop.close(); return; } var b = pop.querySelectorAll('li')[Math.max(0, at)].querySelectorAll('.qty button')[by > 0 ? 1 : 0]; if (!b.disabled) b.focus(); }
      less.addEventListener('click', function () { step(-1); }); more.addEventListener('click', function () { step(1); });
      var small = el('small', c.textContent + ', ' + z); small.append(el('span', ', '), el('i', '$' + cost)); q.append(less, el('span', String(x.q)), more); li.append(im, el('b', x.n), q, small); ul.append(li);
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
    draw();
  }
  document.querySelectorAll('[data-ware]').forEach(function (w) {
    var all = function (s) { return Array.prototype.slice.call(w.querySelectorAll(s)); };
    var size = '', label = w.querySelector('[data-buy]'), note = w.querySelector('.note');
    // XXL costs two dollars more
    var price = w.querySelector('[data-price]');
    function cost(n) { price.textContent = '$' + (+price.getAttribute('data-price') + (n === 3 ? 2 : 0)); }
    function press(list, b) { list.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }
    function show(key, n) { all('img[data-' + key + ']').forEach(function (i) { i.hidden = i.getAttribute('data-' + key) !== n; }); }
    all('[data-color]').forEach(function (b, i, l) { b.addEventListener('click', function () { press(l, b); show('c', b.getAttribute('data-color'));
      note.textContent = ''; }); });
    // Hover shows the back with a mouse; a tap or the keyboard turns it over and back again
    var f = w.querySelector('.flip'), touch = false;
    function turn(on) { f.classList.toggle('over', on); f.setAttribute('aria-pressed', String(on)); }
    f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') turn(true); });
    f.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') turn(false); });
    f.addEventListener('pointerdown', function (e) { touch = e.pointerType !== 'mouse'; });
    f.addEventListener('click', function (e) { if (touch || e.detail === 0) turn(!f.classList.contains('over')); });
    all('[data-size]').forEach(function (b, i, l) { b.addEventListener('click', function () { press(l, b); size = b.getAttribute('data-size'); label.textContent = SELL ? 'Add to bag' : 'Coming soon'; cost(i); note.textContent = ''; }); });
    w.querySelector('.buy').addEventListener('click', function () {
      if (!SELL) { note.textContent = 'Not on sale yet. Please check back soon.'; return; }
      if (!size) { note.textContent = 'Please choose a size first.'; return; }
      var on = function (k) { return Math.max(0, all('[' + k + ']').findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; })); };
      add(w.getAttribute('data-ware'), on('data-color'), on('data-size'));
    });
  });
})();
