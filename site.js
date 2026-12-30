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

  // Newspaper on Home: three pages. Turn them with the arrows, a click on the paper or a swipe.
  var paper = $('#paper');
  if (paper) {
    document.documentElement.classList.add('js');
    var pages = [$('#paper-sodapop'), $('#paper-gravity'), $('#paper-cross'), $('#paper-back')], at = 0, settle;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rest = function () { pages.forEach(function (p, i) { p.classList.toggle('off', i !== at); }); };
    var turn = function (n, focus) {
      if (n === at || !pages[n]) return;
      open();
      at = n;
      clearTimeout(settle);
      pages.forEach(function (p) { p.classList.remove('off'); });
      void paper.offsetWidth;
      pages.forEach(function (p, i) { p.inert = i !== n; p.classList.toggle('gone', i < n); });
      settle = setTimeout(rest, calm ? 0 : 950);
      if (focus) pages[n].focus({ preventScroll: true });
      if (paper.getBoundingClientRect().top < 0) paper.scrollIntoView({ block: 'start' });
    };
    rest();
    paper.addEventListener('click', function (e) {
      if (e.target.closest('[data-xword]')) return;
      var b = e.target.closest('button, a');
      if (b && b.hasAttribute('data-read')) { $$('.lyr', paper).forEach(function (l) { l.classList.add('all'); }); return; }
      if (b && b.hasAttribute('data-turn')) { turn(+b.getAttribute('data-turn'), true); return; }
      if (b || String(window.getSelection())) return;
      turn((at + 1) % pages.length);
    });
    var sx = null, sy = 0;
    paper.addEventListener('touchstart', function (e) {
      sx = e.touches.length === 1 && !e.target.closest('.xg') ? e.touches[0].clientX : null;
      sy = e.touches[0].clientY;
    }, { passive: true });
    paper.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < Math.abs(dx) * 0.5) turn(at + (dx < 0 ? 1 : -1));
    }, { passive: true });

    // The paper lies folded until someone scrolls to the fold, then it opens
    var folded = false, look;
    var open = function (show) {
      if (!folded) return;
      folded = false;
      window.removeEventListener('scroll', look);
      var top = pages[0];
      if (!show) { top.classList.remove('half'); paper.classList.remove('fresh'); return; }
      var flap = top.cloneNode(true);
      flap.removeAttribute('id');
      flap.setAttribute('aria-hidden', 'true');
      flap.inert = true;
      flap.classList.remove('half');
      flap.classList.add('flap');
      paper.appendChild(flap);
      var end = function () { if (!flap) return; flap.remove(); flap = null; top.classList.remove('half'); paper.classList.remove('fresh'); };
      flap.addEventListener('animationend', end);
      setTimeout(end, 1600);
    };
    if (!calm && window.CSS && CSS.supports('clip-path', 'inset(1px)')) {
      var box = pages[0].getBoundingClientRect(), fold = box.height * (window.innerWidth <= 640 ? 0.25 : 0.5);
      if (box.top + fold > window.innerHeight * 0.95) {
        folded = true;
        paper.style.setProperty('--fold', (window.innerWidth <= 640 ? 25 : 50) + '%');
        pages[0].classList.add('half');
        paper.classList.add('fresh');
        look = function () {
          var r = pages[0].getBoundingClientRect();
          if (r.top + r.height * (window.innerWidth <= 640 ? 0.25 : 0.5) < window.innerHeight * 0.9) open(true);
        };
        window.addEventListener('scroll', look, { passive: true });
        paper.addEventListener('focusin', function () { open(false); });
        window.addEventListener('beforeprint', function () { open(false); });
      }
    }

    // Crossword
    var xw = $('[data-xword]', paper);
    if (xw) {
      var cells = $$('input', xw), map = {}, dir = 0, cur = null, grid = $('.xg', xw), say = $('.xs', xw), now = $('.now p', xw);
      var clues = $$('[data-word]', xw), KEY = 'gourmet-crossword-1';
      cells.forEach(function (c) { map[c.dataset.x + ',' + c.dataset.y] = c; c.ans = atob(c.dataset.a).charAt(0); });
      var near = function (c, d, s) { return map[(+c.dataset.x + (d ? 0 : s)) + ',' + (+c.dataset.y + (d ? s : 0))]; };
      var word = function (c, d) { var a = c, o = []; while (near(a, d, -1)) a = near(a, d, -1); while (a) { o.push(a); a = near(a, d, 1); } return o; };
      var numb = function (c) { return c.parentNode.textContent.trim(); };
      var clue = function (c) { var k = numb(word(c, dir)[0]) + ',' + dir; return clues.filter(function (b) { return b.getAttribute('data-word') === k; })[0]; };
      var words = clues.map(function (b) {
        var p = b.getAttribute('data-word').split(',');
        return { b: b, d: +p[1], w: word(cells.filter(function (i) { return numb(i) === p[0]; })[0], +p[1]) };
      });
      var light = function (c) {
        cur = c;
        var w = word(c, dir), b = clue(c);
        cells.forEach(function (i) { i.classList.toggle('in', w.indexOf(i) > -1); });
        clues.forEach(function (i) { i.classList.toggle('on', i === b); });
        now.firstChild.textContent = $('b', b).textContent + (dir ? ' Down' : ' Across');
        now.lastChild.textContent = $('span', b).textContent;
      };
      var keep = function () { try { localStorage.setItem(KEY, cells.map(function (c) { return c.value || '.'; }).join('')); } catch (e) {} };
      var done = function (quiet) {
        words.forEach(function (o) { o.b.classList.toggle('ok', o.w.every(function (c) { return c.value; })); });
        var ok = cells.every(function (c) { return c.value === c.ans; });
        grid.classList.toggle('done', ok);
        if (ok) say.textContent = 'Solved. Compliments to the chef.';
        else if (!quiet && cells.every(function (c) { return c.value; })) say.textContent = 'So close. Something in there isn’t right.';
        if (!quiet) keep();
        return ok;
      };
      // on to the next empty square of this word, or to the next clue that still has one
      var step = function (s, empty) {
        var i = cur ? clues.indexOf(clue(cur)) : s > 0 ? -1 : 0, n = 0, o;
        do { i = (i + s + words.length) % words.length; o = words[i]; n++; } while (empty && n < words.length && o.w.every(function (c) { return c.value; }));
        dir = o.d;
        var t = o.w.filter(function (c) { return !c.value; })[0] || o.w[0];
        t.focus({ preventScroll: true }); light(t);
      };
      cells.forEach(function (c) {
        c.addEventListener('focus', function () { light(c); });
        c.addEventListener('mousedown', function (e) { if (document.activeElement === c) { e.preventDefault(); dir = 1 - dir; light(c); } });
        c.addEventListener('input', function (e) {
          var v = c.value.replace(/[^a-z]/gi, ''), old = c.last || '';
          if (v.length > 1 && old) v = v.charAt(0).toUpperCase() === old ? v.slice(1) : v;
          c.value = c.last = v.charAt(0).toUpperCase();
          c.classList.remove('no');
          say.textContent = '';
          if (done() || !c.value) return;
          var w = word(c, dir), i = w.indexOf(c), t = w.slice(i + 1).filter(function (x) { return !x.value; })[0] || (old ? w[i + 1] : null);
          if (t) t.focus({ preventScroll: true }); else if (w.every(function (x) { return x.value; })) step(1, true);
        });
        c.addEventListener('keydown', function (e) {
          var k = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 1], ArrowUp: [1, -1] }[e.key], t;
          if (e.metaKey || e.ctrlKey || e.altKey) return;
          if (k) {
            e.preventDefault();
            if (dir !== k[0]) { dir = k[0]; light(c); return; }
            t = c; do { t = map[(+t.dataset.x + (k[0] ? 0 : k[1])) + ',' + (+t.dataset.y + (k[0] ? k[1] : 0))] || (function (x, y) { while (x >= 0 && y >= 0 && x < 15 && y < 15) { x += k[0] ? 0 : k[1]; y += k[0] ? k[1] : 0; if (map[x + ',' + y]) return map[x + ',' + y]; } })(+t.dataset.x, +t.dataset.y); } while (0);
            if (t) t.focus({ preventScroll: true });
          } else if (e.key === 'Backspace' && !c.value) { t = near(c, dir, -1); if (t) { e.preventDefault(); t.value = t.last = ''; t.focus({ preventScroll: true }); done(); } }
          else if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
          else if (e.key === ' ') { e.preventDefault(); dir = 1 - dir; light(c); }
        });
      });
      clues.forEach(function (b, i) { b.addEventListener('click', function () {
        var o = words[i]; dir = o.d; var t = o.w.filter(function (c) { return !c.value; })[0] || o.w[0]; t.focus({ preventScroll: window.innerWidth > 640 }); light(t);
      }); });
      $$('[data-step]', xw).forEach(function (b) {
        b.addEventListener('mousedown', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () { step(+b.getAttribute('data-step')); });
      });
      $('[data-check]', xw).addEventListener('click', function () {
        if (done()) return;
        var bad = 0, left = 0;
        cells.forEach(function (c) { var no = c.value && c.value !== c.ans; c.classList.toggle('no', !!no); if (no) bad++; if (!c.value) left++; });
        say.textContent = bad ? (bad === 1 ? 'One letter is off.' : bad + ' letters are off.') : left === cells.length ? 'Fill in a few letters first.' : 'All good so far.';
      });
      $('[data-hint]', xw).addEventListener('click', function () {
        if (!cur) { say.textContent = 'Pick a square first.'; return; }
        word(cur, dir).forEach(function (c) { c.value = c.last = c.ans; c.classList.remove('no'); });
        say.textContent = '';
        done();
      });
      $('[data-clear]', xw).addEventListener('click', function () {
        cells.forEach(function (c) { c.value = c.last = ''; c.classList.remove('no'); });
        say.textContent = '';
        done();
      });
      try { var was = localStorage.getItem(KEY); if (was && was.length === cells.length) { cells.forEach(function (c, i) { if (was[i] !== '.') c.value = c.last = was[i]; }); done(true); } } catch (e) {}
    }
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
