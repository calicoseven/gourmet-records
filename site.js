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

  // Newspaper on Home: four pages. Turn them at the sides, with the buttons at the foot, or with a swipe.
  var paper = $('#paper');
  if (paper) {
    document.documentElement.classList.add('js');
    document.documentElement.style.overflowAnchor = 'none';   // pages differ in height on phones, so the browser must not move the view after a turn
    var pages = [$('#paper-sodapop'), $('#paper-gravity'), $('#paper-cross'), $('#paper-back')], at = 0;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The sides of the paper turn it; everything between is for reading and for links
    var back = $('.edge.bk', paper), fwd = $('.edge.fwd', paper);
    var sides = function () {
      [[back, at - 1], [fwd, at + 1]].forEach(function (e) { e[0].hidden = !pages[e[1]]; });
    };
    var rest = function () { sides(); pages.forEach(function (p, i) { p.classList.toggle('off', i !== at); }); };
    // One sheet of paper, cut into narrow strips that bend one after another: the outer, lower corner lifts first and
    // the rest of the page follows it over. Each strip is lit by its own angle, and the sheet throws a shadow on the page below.
    var sheet = null;
    var bend = function (src, shift, back, room, done) {
      var el = function (c, to) { var d = document.createElement('div'); d.className = c; to.appendChild(d); return d; };
      var pr = paper.getBoundingClientRect(), W = src.offsetWidth, vh = window.innerHeight, small = window.innerWidth <= 640;
      var N = small ? 9 : 15, F = W * 0.9885, DEEP = small ? 1500 : 3000, TIME = small ? 1050 : 1300, LAG = 0.7;
      var top = Math.max(shift, -pr.top - vh * 0.15), low = Math.min(shift + Math.min(src.offsetHeight, room), -pr.top + vh * 1.15), H = low - top;
      var stage = el('leaf', paper), sTop = Math.min(top, -pr.top - 40), eye = vh / 2 - pr.top - top, mid = W / 2;
      stage.setAttribute('aria-hidden', 'true'); stage.inert = true;
      stage.style.cssText = 'left:' + -pr.left + 'px;width:' + document.documentElement.clientWidth + 'px;top:' + sTop + 'px;height:' + (low - sTop + 6) + 'px';
      var place = 'left:' + pr.left + 'px;top:' + (top - sTop) + 'px;height:' + H + 'px;width:';
      var floor = el('lf-floor', stage); floor.style.cssText = place + F + 'px';
      var cast = el('lf-cast', floor), world = el('lf-world', stage); world.style.cssText = place + F + 'px';
      var copy = src.cloneNode(true), typed = $$('input', src);
      $$('input', copy).forEach(function (c, k) { c.setAttribute('value', typed[k].value); c.removeAttribute('data-a'); });
      copy.removeAttribute('id'); $$('[id]', copy).forEach(function (x) { x.removeAttribute('id'); });
      copy.classList.remove('gone', 'off', 'half');
      copy.style.cssText = 'position:absolute;width:' + W + 'px;height:' + src.offsetHeight + 'px;top:' + (shift - top) + 'px';
      var paperBack = getComputedStyle(src, '::before').backgroundImage, lean = [], S = [], k;
      for (k = 0; k <= N; k++) { var u = k / N; lean.push(k === N ? 0 : 0.17 * u * (1 - u * u * u * u)); }
      var X = function (k, y) { return Math.max(0, Math.min(F, F * k / N - (y - eye) * Math.tan(lean[k]))); };
      for (k = 0; k < N; k++) {
        var a = X(k, 0), b = X(k + 1, 0), c = X(k + 1, H), d = X(k, H), l = Math.floor(Math.min(a, d)), w = Math.ceil(Math.max(b, c)) + 1 - l, o = k < N - 1 ? 0.8 : 0;
        var cut = 'polygon(' + (a - l) + 'px 0,' + (b - l + o) + 'px 0,' + (c - l + o) + 'px 100%,' + (d - l) + 'px 100%)';
        // no 3D nesting: every strip carries its whole position itself, and the outer strips always lie on top
        var strip = el('lf-strip', world), f = el('lf-face', strip), g = el('lf-face', strip), h = el('lf-face', strip), hold = el('lf-cut', f), rear = el('lf-cut', g), dark = el('lf-cut', h), mine = copy.cloneNode(true);
        strip.style.width = w + 'px'; strip.style.zIndex = k + 1;
        hold.style.clipPath = dark.style.clipPath = cut; mine.style.left = -l + 'px'; hold.appendChild(mine);
        rear.style.cssText = 'clip-path:' + cut + ';background:linear-gradient(rgba(232,222,196,.35),rgba(232,222,196,.35)),' + paperBack + ' ' + (-l) + 'px ' + (shift - top) + 'px/' + W + 'px ' + src.offsetHeight + 'px no-repeat';
        // the shade runs from crease to crease, square to them
        var tilt = (lean[k] + lean[k + 1]) / 2, cs = Math.cos(tilt), sn = Math.sin(tilt), long = w * cs + H * sn;
        var along = function (x) { return ((x - l - w / 2) * cs + (eye - H / 2) * sn + long / 2).toFixed(1) + 'px'; };
        S.push({ e: strip, l: l, F: f, G: g, s: dark, way: 'linear-gradient(' + (90 + tilt * 180 / Math.PI) + 'deg,', p0: along(F * k / N), p1: along(F * (k + 1) / N) });
      }
      var lens = new DOMMatrix().translate(mid, eye, 0).multiply(new DOMMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -1 / DEEP, 0, 0, 0, 1])).translate(-mid, -eye, 0);
      // which side of a strip faces the reader, perspective included
      var facing = function (T, x, y) {
        var p = [[x, y], [x + 1, y], [x, y + 1]].map(function (q) { var v = T.m14 * q[0] + T.m24 * q[1] + T.m44; return [(T.m11 * q[0] + T.m21 * q[1] + T.m41) / v, (T.m12 * q[0] + T.m22 * q[1] + T.m42) / v]; });
        return (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]);
      };
      var draw = function (t) {
        var M = new DOMMatrix(), was = 0, lit = [], up = [], far = 0, high = 0, k, q, th;
        for (k = 0; k < N; k++) {
          q = Math.max(0, Math.min(1, t * (1 + LAG) - LAG * (1 - (k + 0.5) / N)));
          th = 90 - 90 * Math.cos(Math.PI * q);
          var x = F * k / N, z = lean[k];
          M = M.translate(x, eye, 0).rotateAxisAngle(-Math.sin(z), Math.cos(z), 0, was - th).translate(-x, -eye, 0);
          was = th;
          S[k].e.style.transform = lens.multiply(M).translate(S[k].l, 0, 0).toString();
          var T = lens.multiply(M), ca = F * (k + 0.5) / N, det = facing(T, ca, eye), side = det >= 0 ? 1 : -1, light = side * (-0.34 * M.m31 - 0.3 * M.m32 + 0.89 * M.m33) / 0.89;
          lit.push(Math.max(0, Math.min(0.46, 0.38 * (1 - light)))); up.push(side);
          var ex = F * (k + 1) / N, px = M.m11 * ex + M.m21 * eye + M.m41, pz = M.m13 * ex + M.m23 * eye + M.m43;
          far = Math.max(far, mid + (px - mid) * DEEP / (DEEP - pz)); high = Math.max(high, pz);
        }
        for (k = 0; k < N; k++) {
          var L = k && up[k - 1] === up[k] ? (lit[k - 1] + lit[k]) / 2 : lit[k], R = k < N - 1 && up[k + 1] === up[k] ? (lit[k + 1] + lit[k]) / 2 : lit[k];
          S[k].F.style.opacity = up[k] > 0 ? 1 : 0; S[k].G.style.opacity = up[k] > 0 ? 0 : 1;
          S[k].s.style.background = S[k].way + 'rgba(52,34,12,' + L.toFixed(3) + ') ' + S[k].p0 + ',rgba(52,34,12,' + R.toFixed(3) + ') ' + S[k].p1 + ')';
        }
        cast.style.transform = 'translateX(' + (far - 24) + 'px) scaleX(' + (0.12 + 0.9 * high / F) + ')';
        cast.style.opacity = Math.min(1, high / F * 9) * (1 - 0.45 * high / F) * Math.min(1, (1 - t) * 4);
        stage.style.opacity = Math.min(1, (1 - t) * 6);
      };
      var ended = false, t0 = null, end = function () { if (ended) return; ended = true; clearTimeout(guard); stage.remove(); sheet = null; paper.classList.remove('turning'); done(); };
      var guard = setTimeout(end, TIME + 1500);
      sheet = end;
      draw(back ? 1 : 0);
      var frame = function (now) {
        if (ended) return;
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / TIME);
        if (t >= 1) return end();
        draw(back ? 1 - t : t);
        requestAnimationFrame(frame);
      };
      var wait = 4, ready = function () { if (wait--) requestAnimationFrame(ready); else requestAnimationFrame(frame); };   // a few frames to lay the ink down first
      ready();
    };
    // After a turn the reader is in the same spot of the next page, as on real paper. Then the view glides up to its top.
    var stopGlide = null, relax = function () { paper.style.height = ''; pages.forEach(function (p) { p.style.clipPath = ''; }); };
    var glide = function () {
      var from = window.scrollY, to = Math.max(0, Math.round(paper.getBoundingClientRect().top + from - (window.innerWidth <= 640 ? 8 : 24)));
      if (to >= from - 2) { relax(); return; }
      var t0 = null, over = false, TIME = Math.min(1100, 520 + (from - to) * 0.35), by = ['wheel', 'touchstart', 'keydown', 'mousedown'];
      stopGlide = function () { if (over) return; over = true; stopGlide = null; by.forEach(function (e) { window.removeEventListener(e, stop); }); relax(); };
      var stop = stopGlide;
      by.forEach(function (e) { window.addEventListener(e, stop, { passive: true }); });
      var step = function (now) {
        if (over) return;
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / TIME);
        window.scrollTo({ top: from + (to - from) * (0.5 - Math.cos(Math.PI * t) / 2), behavior: 'instant' });
        if (t < 1) requestAnimationFrame(step); else stop();
      };
      requestAnimationFrame(step);
    };
    var turn = function (n, focus) {
      if (n === at || !pages[n]) return;
      open();
      if (sheet) sheet();
      if (stopGlide) stopGlide();
      relax();
      var was = at, old = pages[was], next = pages[n], y = paper.getBoundingClientRect().top, vh = window.innerHeight;
      at = n;
      var show = function () { pages.forEach(function (p, i) { p.inert = i !== n; p.classList.toggle('gone', i < n); }); rest(); };
      if (calm || !window.DOMMatrix || !CSS.supports('clip-path', 'inset(1px)')) { show(); if (y < 0) paper.scrollIntoView({ block: 'start', behavior: 'instant' }); }
      else {
        // The two pages lie exactly on each other. Only phones have pages of different heights: there the lower edges meet
        // when a shorter page follows near the end, and a longer page stays cut to this one's height until the turn is over.
        var oh = old.offsetHeight, nh, s = 0;
        paper.classList.add('turning');
        next.classList.remove('off');
        nh = next.offsetHeight;
        if (nh < oh && y < 0 && (y + oh < vh * 1.15 || vh - y > nh)) {
          window.scrollBy({ top: nh - oh, behavior: 'instant' });
          s = y - paper.getBoundingClientRect().top;
        }
        if (nh > oh) { paper.style.height = oh + 'px'; next.style.clipPath = 'inset(-20px -40px ' + (nh - oh) + 'px -20px)'; }
        if (nh < oh) paper.style.height = nh + 'px';
        if (n > was) {
          bend(old, s, false, oh, glide);
          show();
        } else {
          old.style.transform = s ? 'translateY(' + s + 'px)' : '';
          pages.forEach(function (p, i) { p.inert = i !== n; });
          bend(next, 0, true, Math.min(nh, oh), function () { old.style.transform = ''; show(); glide(); });
        }
      }
      if (focus) next.focus({ preventScroll: true });
    };
    rest();
    paper.addEventListener('click', function (e) {
      if (e.target.closest('[data-xword]')) return;
      var b = e.target.closest('button, a');
      if (b && b.hasAttribute('data-read')) { $$('.lyr', paper).forEach(function (l) { l.classList.add('all'); }); return; }
      if (b && b.hasAttribute('data-turn')) { turn(+b.getAttribute('data-turn'), true); return; }
      if (folded && !b) { open(true); return; }
      var side = e.target.closest('.edge');
      if (side) turn(at + (side === fwd ? 1 : -1));
    });
    var sx = null, sy = 0;
    paper.addEventListener('touchstart', function (e) {
      sx = e.touches.length === 1 && !e.target.closest('.xl') ? e.touches[0].clientX : null;
      sy = e.touches[0].clientY;
    }, { passive: true });
    paper.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < Math.abs(dx) * 0.5) turn(at + (dx < 0 ? 1 : -1));
    }, { passive: true });

    // The paper lies folded until someone scrolls to a fold, then the next part drops open. One fold on a computer.
    // On phones the folds are the creases between the sections, and they open one after the other, each when its
    // crease has risen a fifth of the way up the screen (Alexander, 2026-12-30).
    var phone = window.innerWidth <= 640, top = pages[0], folded = false, next = 0, flap = null, lip = null, land = null, look, place;
    var creases = function () {
      var y = top.getBoundingClientRect().top;
      return phone ? $$('.crease', top).map(function (c) { return c.getBoundingClientRect().top - y; }) : [top.offsetHeight * 0.496];
    };
    var open = function (show) {
      if (!folded) return;
      if (land) land();
      if (!folded) return;
      if (!show) {
        folded = false;
        window.removeEventListener('scroll', look);
        window.removeEventListener('resize', place);
        top.classList.remove('half'); paper.classList.remove('fresh');
        if (lip) lip.remove();
        return;
      }
      var all = creases(), last = next >= all.length - 1, guard;
      flap = top.cloneNode(true);
      flap.removeAttribute('id');
      flap.setAttribute('aria-hidden', 'true');
      flap.inert = true;
      flap.classList.remove('half');
      flap.classList.add('flap');
      if (phone) {
        // someone who scrolls fast should not wait for it
        var time = all[next] + top.getBoundingClientRect().top < window.innerHeight * 0.4 ? 900 : 1300;
        flap.style.setProperty('--time', time + 'ms');
        flap.style.setProperty('--to', (last ? top.offsetHeight + 60 : Math.round(all[next + 1])) + 'px');
      }
      paper.classList.add('dropping');
      paper.appendChild(flap);
      land = function () {
        clearTimeout(guard);
        flap.remove(); flap = land = null; next++;
        paper.classList.remove('dropping');
        if (last) open(false); else { place(); look(); }
      };
      flap.addEventListener('animationend', function (e) { if (e.target === flap && !e.pseudoElement && land) land(); });
      guard = setTimeout(land, phone ? time + 500 : 1600);
    };
    place = function () { if (!flap) paper.style.setProperty('--fold', Math.round(creases()[next]) + 'px'); };
    look = function () {
      if (folded && !flap && top.getBoundingClientRect().top + creases()[next] < window.innerHeight * (phone ? 0.8 : 0.9)) open(true);
    };
    if (!calm && window.CSS && CSS.supports('clip-path', 'inset(1px)')) {
      var above = top.getBoundingClientRect().top, folds = creases();
      while (next < folds.length && above + folds[next] <= window.innerHeight * 0.95) next++;
      if (next < folds.length) {
        folded = true;
        place();
        top.classList.add('half');
        paper.classList.add('fresh');
        if (phone) { lip = document.createElement('div'); lip.className = 'lip'; paper.appendChild(lip); }
        window.addEventListener('scroll', look, { passive: true });
        window.addEventListener('resize', place);
        window.addEventListener('load', place);
        if (document.fonts) document.fonts.ready.then(place);
        paper.addEventListener('focusin', function (e) { if (e.target !== top) open(false); });
        window.addEventListener('beforeprint', function () { open(false); });
      }
    }

    // Crossword
    var xw = $('[data-xword]', paper);
    if (xw) {
      var cells = $$('input', xw), map = {}, dir = 0, cur = null, solved = false, grid = $('.xg', xw), say = $('.xs', xw), bar = $('.now', xw), q = $('.q', bar), row = $('.xb', xw);
      var clues = $$('[data-word]', xw), KEY = 'gourmet-crossword-1';
      cells.forEach(function (c) { map[c.dataset.x + ',' + c.dataset.y] = c; c.ans = atob(c.dataset.a).charAt(0); c.last = ''; });
      var near = function (c, d, s) { return map[(+c.dataset.x + (d ? 0 : s)) + ',' + (+c.dataset.y + (d ? s : 0))]; };
      var word = function (c, d) { var a = c, o = []; while (near(a, d, -1)) a = near(a, d, -1); while (a) { o.push(a); a = near(a, d, 1); } return o; };
      var numb = function (c) { return c.parentNode.textContent.trim(); };
      var starts = function (n, d) { return clues.filter(function (b) { return b.getAttribute('data-word') === n + ',' + d; })[0]; };
      var clue = function (c, d) { return starts(numb(word(c, d)[0]), d); };
      var words = clues.map(function (b) {
        var p = b.getAttribute('data-word').split(',');
        return { b: b, d: +p[1], w: word(cells.filter(function (i) { return numb(i) === p[0]; })[0], +p[1]) };
      });
      var full = function (w) { return w.every(function (c) { return c.value; }); };
      var blank = function (w) { return w.filter(function (c) { return !c.value; })[0]; };
      // A remark such as "One letter is off." It stands under the puzzle, and in the clue bar on phones
      var tell = function (s) { say.textContent = s; $('.m', q).textContent = s; q.classList.toggle('say', !!s); };
      // The chosen box, its word, the clue bar and the clue list always change together
      var light = function (c) {
        cur = c;
        var w = word(c, dir), b = clue(c, dir), o = clue(c, 1 - dir), put = function (el, k, d) {
          $('b', el).textContent = $('b', k).textContent + (d ? ' Down' : ' Across');
          $$('span', el).pop().textContent = $('span', k).textContent;
        };
        cells.forEach(function (i) { i.classList.toggle('in', w.indexOf(i) > -1); i.classList.toggle('cur', i === c); });
        clues.forEach(function (i) { i.classList.toggle('on', i === b); i.classList.toggle('xr', i === o); });
        put($('.a', q), b, dir); put($('.z', q), o, 1 - dir);
        q.title = 'Switch to ' + (dir ? 'Across' : 'Down');
      };
      // Keep the clue bar and the chosen box on the screen, also above a phone's keyboard
      var see = function () {
        if (!cur) return;
        var v = window.visualViewport, end = v ? v.offsetTop + v.height : window.innerHeight, b = bar.getBoundingClientRect(), r = cur.getBoundingClientRect(), by = 0;
        var stuck = window.getComputedStyle(bar).position === 'sticky', home = grid.getBoundingClientRect().top - b.height - 12;
        if (r.bottom > end - 8) by = r.bottom - end + 24;
        if (stuck ? r.top < b.height + 4 : home < 0) by = stuck ? r.top - b.height - 24 : home - 12;
        if (!stuck && by > 0) by = Math.min(by, Math.max(0, home - 12));
        if (Math.abs(by) > 1) window.scrollBy({ top: by, behavior: calm ? 'instant' : 'smooth' });
      };
      var go = function (c) { if (document.activeElement !== c) c.focus({ preventScroll: true }); light(c); see(); };
      var keep = function () { try { localStorage.setItem(KEY, cells.map(function (c) { return c.value || '.'; }).join('')); } catch (e) {} };
      var done = function (quiet) {
        words.forEach(function (o) { o.b.classList.toggle('ok', full(o.w)); });
        solved = cells.every(function (c) { return c.value === c.ans; });
        grid.classList.toggle('done', solved && !quiet);
        row.classList.toggle('end', solved);
        cells.forEach(function (c) { c.readOnly = solved; });
        if (solved) { tell('Solved. Compliments to the chef.'); if (!quiet) document.activeElement.blur(); }
        else if (!quiet && full(cells)) tell('So close. Something in there isn’t right.');
        if (!quiet) keep();
        return solved;
      };
      // on to the next clue, or to the next one that still has an empty box
      var step = function (s, empty) {
        var i = clues.indexOf(clue(cur, dir)), n = 0, o;
        do { i = (i + s + words.length) % words.length; o = words[i]; n++; } while (empty && n < words.length && full(o.w));
        dir = o.d;
        tell('');
        go(blank(o.w) || o.w[0]);
      };
      var flip = function () { dir = 1 - dir; tell(''); go(cur); };
      // Write one letter and move on: to the next empty box of the word, else back to one left open, else to the next clue
      var write = function (c, l) {
        var old = c.last, w = word(c, dir), i = w.indexOf(c);
        c.value = c.last = l;
        c.classList.remove('no');
        tell('');
        if (done()) return;
        var t = old ? w[i + 1] : blank(w.slice(i + 1)) || blank(w);
        if (t) go(t); else if (full(w) && !full(cells)) step(1, true);
      };
      // Delete the letter in the box, or step back and delete the one before
      var erase = function (c, back) {
        if (solved) return;
        if (!c.value && back) c = near(c, dir, -1) || c;
        c.value = c.last = '';
        c.classList.remove('no');
        tell('');
        go(c); done();
      };
      cells.forEach(function (c) {
        c.addEventListener('focus', function () { if (cur !== c) { tell(''); light(c); } if (c.value) setTimeout(function () { try { c.setSelectionRange(9, 9); } catch (e) {} }, 0); });
        c.addEventListener('mousedown', function (e) {
          if (e.button) return;
          if (document.activeElement === c) { e.preventDefault(); flip(); return; }
          // a box whose number belongs to one word only shows that word
          var n = numb(c), a = n && starts(n, 0), d = n && starts(n, 1);
          if (!a !== !d) dir = d ? 1 : 0;
          tell(''); light(c);
          setTimeout(see, 0);
        });
        c.addEventListener('beforeinput', function (e) {
          if (/^delete/.test(e.inputType)) { e.preventDefault(); erase(c, e.inputType === 'deleteContentBackward'); }
        });
        c.addEventListener('input', function () {
          var v = c.value.toUpperCase().replace(/[^A-Z]/g, ''), old = c.last;
          if (!c.value) { if (old) erase(c); return; }
          if (old && v.indexOf(old) > -1) v = v.replace(old, '') || (c.value.replace(/\s/g, '').length > 1 && v.length > 1 ? old : '');
          c.value = old;
          v.split('').forEach(function (l) { if (!solved) write(cur, l); });   // a phone may hand over a whole word at once
        });
        c.addEventListener('keydown', function (e) {
          var k = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 1], ArrowUp: [1, -1] }[e.key], x, y;
          if (e.metaKey || e.ctrlKey || e.altKey) return;
          if (k) {
            e.preventDefault();
            if (dir !== k[0]) { flip(); return; }
            x = +c.dataset.x; y = +c.dataset.y;
            do { if (k[0]) y += k[1]; else x += k[1]; } while (x >= 0 && y >= 0 && x < 15 && y < 15 && !map[x + ',' + y]);
            if (map[x + ',' + y]) go(map[x + ',' + y]);
          } else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); erase(c, e.key === 'Backspace'); }
          else if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
          else if (e.key === 'Tab') {
            var i = clues.indexOf(clue(c, dir)) + (e.shiftKey ? -1 : 1);
            if (words[i]) { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
          } else if (e.key === ' ') { e.preventDefault(); flip(); }
          else if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); if (!solved) write(c, e.key.toUpperCase()); }
          else if (e.key.length === 1) e.preventDefault();
        });
      });
      clues.forEach(function (b, i) { b.addEventListener('click', function () {
        var o = words[i];
        dir = o.d; tell('');
        go(blank(o.w) || o.w[0]);
      }); });
      // the bar, the buttons and the black squares leave the chosen box as it is, so typing can go on
      [bar, row, grid].forEach(function (el) { el.addEventListener('mousedown', function (e) { if (!e.target.closest('input')) e.preventDefault(); }); });
      $$('[data-step]', bar).forEach(function (b) { b.addEventListener('click', function () { step(+b.getAttribute('data-step')); }); });
      q.addEventListener('click', flip);
      // a sideways swipe on the bar goes to the next or the previous clue
      var bx = null;
      bar.addEventListener('touchstart', function (e) { bx = e.touches[0].clientX; }, { passive: true });
      bar.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - bx;
        if (bx !== null && Math.abs(dx) > 40) { e.preventDefault(); step(dx < 0 ? 1 : -1); }
        bx = null;
      });
      $('[data-check]', xw).addEventListener('click', function () {
        var bad = 0, left = 0;
        cells.forEach(function (c) { var no = c.value && c.value !== c.ans; c.classList.toggle('no', !!no); if (no) bad++; if (!c.value) left++; });
        tell(bad ? (bad === 1 ? 'One letter is off.' : bad + ' letters are off.') : left === cells.length ? 'Fill in a few letters first.' : 'All good so far.');
      });
      $('[data-hint]', xw).addEventListener('click', function () {
        word(cur, dir).forEach(function (c) { c.value = c.last = c.ans; c.classList.remove('no'); });
        tell('');
        done();
      });
      var ask = function (on) { row.classList.toggle('ask', on); };
      $('[data-clear]', xw).addEventListener('click', function () { if (cells.some(function (c) { return c.value; })) ask(true); });
      $('[data-stay]', xw).addEventListener('click', function () { ask(false); });
      $('[data-wipe]', xw).addEventListener('click', function () {
        cells.forEach(function (c) { c.value = c.last = ''; c.classList.remove('no'); });
        ask(false); tell(''); done();
        dir = 0; light(cells[0]);
        if (document.activeElement.closest('.xg')) go(cells[0]);
      });
      if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { if (document.activeElement.closest('.xg')) see(); });
      try { var was = localStorage.getItem(KEY); if (was && was.length === cells.length) { cells.forEach(function (c, i) { if (was[i] !== '.') c.value = c.last = was[i]; }); done(true); } } catch (e) {}
      // ready to play: the first clue that is still open is chosen before anyone presses a box
      var first = words.filter(function (o) { return !full(o.w); })[0] || words[0];
      dir = first.d; light(blank(first.w) || first.w[0]);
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
