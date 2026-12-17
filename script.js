(function () {
  var btn = document.getElementById('menuBtn');
  var overlay = document.getElementById('menuOverlay');
  var close = document.getElementById('menuClose');
  if (!btn || !overlay || !close) return;
  function open() {
    overlay.hidden = false;
    document.documentElement.classList.add('menu-is-open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    close.focus();
  }
  function shut() {
    overlay.hidden = true;
    document.documentElement.classList.remove('menu-is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    btn.focus();
  }
  btn.addEventListener('click', open);
  close.addEventListener('click', shut);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !overlay.hidden) shut();
  });
  overlay.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : (e.target.tagName === 'A' ? e.target : null);
    if (a && (a === e.target || !a.hasAttribute('data-news-open'))) shut();
  });
})();

(function () {
  document.documentElement.classList.add('js');
})();

(function () {
  var items = document.querySelectorAll('.slide-in');
  if (!items.length) return;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function update() {
    var h = window.innerHeight;
    items.forEach(function (el) {
      var p = 1;
      if (!calm) {
        var top = el.getBoundingClientRect().top;
        p = Math.min(1, Math.max(0, (h - top) / (h * 0.45)));
        p = p * (2 - p);
      }
      el.style.setProperty('--p', p);
    });
  }
  var waiting = false;
  function onScroll() {
    if (waiting) return;
    waiting = true;
    window.requestAnimationFrame(function () { waiting = false; update(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

(function () {
  document.querySelectorAll('.carousel').forEach(function (box) {
    var strip = box.querySelector('.slides');
    var next = box.querySelector('.carousel-next');
    var prev = box.querySelector('.carousel-prev');
    var now = box.querySelector('.carousel-now');
    if (!strip || !next) return;
    var slides = Array.prototype.slice.call(strip.children);
    function start(i) { return slides[i].offsetLeft - slides[0].offsetLeft; }
    function index() {
      var best = 0, bestDist = Infinity;
      slides.forEach(function (_, i) {
        var d = Math.abs(strip.scrollLeft - start(i));
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }
    function go(i) {
      var n = slides.length;
      strip.scrollTo({ left: start(((i % n) + n) % n) });
    }

    next.addEventListener('click', function () { go(index() + 1); });
    if (prev) prev.addEventListener('click', function () { go(index() - 1); });
    if (now) {
      strip.addEventListener('scroll', function () {
        now.textContent = String(index() + 1).padStart(2, '0');
      }, { passive: true });
    }
    var queued = false;
    function fit() {
      queued = false;
      strip.style.height = slides[index()].offsetHeight + 'px';
    }
    function queueFit() { if (!queued) { queued = true; requestAnimationFrame(fit); } }
    strip.addEventListener('scroll', queueFit, { passive: true });
    window.addEventListener('resize', queueFit);
    strip.querySelectorAll('img').forEach(function (img) {
      if (!img.complete) img.addEventListener('load', queueFit);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueFit);
    fit();
  });
})();

(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements['name'].value;
    var email = form.elements['email'].value;
    var company = form.elements['company'].value;
    var message = form.elements['message'].value;

    var subject = 'Neptune enquiry from ' + name;
    var body = 'Name: ' + name + '\n' +
               'Email: ' + email + '\n' +
               'Company / plant: ' + company + '\n\n' +
               message;

    window.location.href = 'mailto:info@castlegale.com' +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
    var note = document.getElementById('formNote');
    if (note) note.hidden = false;
  });
})();

(function () {
  var ANIMATIONS = [
    ['.site-header .logo', 'drop'],
    ['.wordmark a', 'letters'],
    ['.tagline', 'rise', false, 0.7],
    ['.page-intro', 'rise'],
    ['.menu-btn', 'fade', false, 0.5],
    ['.contact-btn', 'fade', false, 0.6],
    ['.values', 'rise', false, 0.35],
    ['.testimonial', 'left'],
    ['.hero .btn', 'rise'],
    ['.footnote', 'fade', false, 0.3],
    ['.video-frame', 'pop'],
    ['.split:not(.reverse) .split-text', 'left'],
    ['.split:not(.reverse) .media-box, .split:not(.reverse) .shot', 'right'],
    ['.split.reverse .media-box, .split.reverse .shot', 'left'],
    ['.split.reverse .split-text', 'right'],
    ['.faq details', 'rise', true],
    ['.cta-box', 'pop'],
    ['.or', 'spin', false, 0.4],
    ['.water-band p', 'rise', true],
    ['section > h2:not([class])', 'rise'],
    ['.pillar .big-c', 'pop', false, 0.3],
    ['.learn-band h2', 'rise'],
    ['.learn-band .btn', 'rise', true],
    ['.carousel', 'pop'],
    ['.quote > *', 'rise', true],
    ['.feature', 'rise'],
    ['.news-strip-card', 'pop'],
    ['.res-index', 'rise'],
    ['.res-head', 'rise'],
    ['.calc-card', 'rise'],
    ['.res-explain', 'fade'],
    ['.feature:not(.reverse) .feature-text', 'left'],
    ['.feature:not(.reverse) .media-box, .feature:not(.reverse) > .shot, .feature:not(.reverse) > .shot-stack', 'right'],
    ['.feature.reverse .feature-text', 'right'],
    ['.feature.reverse .media-box, .feature.reverse > .shot, .feature.reverse > .shot-stack', 'left'],
    ['.team-title', 'rise'],
    ['.team-card', 'pop', true],
    ['.team-bubble', 'rise'],
    ['.team-wave', 'fade'],
    ['.contact-details', 'left'],
    ['.contact-form label, .contact-form .btn', 'rise', true],
    ['.footer-brand, .footer-contact, .footer-menu, .footer-address', 'rise', true],
    ['.footer-bottom p', 'fade']
  ];
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var seenHeader = false;
  try {
    seenHeader = sessionStorage.getItem('neptuneHeaderSeen') === '1';
    sessionStorage.setItem('neptuneHeaderSeen', '1');
  } catch (e) {}
  var HEADER_RULES = ['.site-header .logo', '.wordmark a', '.tagline', '.menu-btn', '.contact-btn'];

  ANIMATIONS.forEach(function (rule) {
    var selector = rule[0], effect = rule[1], stagger = rule[2], extra = rule[3] || 0;
    var counts = new Map();
    if (seenHeader && HEADER_RULES.indexOf(selector) > -1) return;

    document.querySelectorAll(selector).forEach(function (el) {
      if (el.classList.contains('anim')) return;
      if (effect === 'letters') {
        var word = el.textContent.trim();
        el.setAttribute('aria-label', word);
        el.textContent = '';
        word.split('').forEach(function (ch, i) {
          var s = document.createElement('span');
          s.className = 'letter anim anim-rise';
          s.setAttribute('aria-hidden', 'true');
          s.style.setProperty('--delay', (0.1 + i * 0.08) + 's');
          s.textContent = ch;
          el.appendChild(s);
        });
        return;
      }

      var n = 0;
      if (stagger) {
        n = counts.get(el.parentNode) || 0;
        counts.set(el.parentNode, n + 1);
      }
      el.classList.add('anim', 'anim-' + effect);
      el.style.setProperty('--delay', (extra + Math.min(n * 0.1, 0.5)) + 's');
    });
  });
  var targets = document.querySelectorAll('.anim');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in-view'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(function (el) { observer.observe(el); });
})();

(function () {
  var loc = window.location;
  var local = loc.protocol === 'file:' || /^(localhost|[\d.]+|\[[\da-f:]+\])$/i.test(loc.hostname);
  if (!local) {
    if (/\.html$/.test(loc.pathname)) {
      var clean = loc.pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
      window.history.replaceState(null, '', clean + loc.search + loc.hash);
    }
    return;
  }
  document.querySelectorAll('a[href]').forEach(function (a) {
    var parts = a.getAttribute('href').split('#');
    var path = parts[0];
    if (!path || /^[a-z]+:|^\/\//i.test(path)) return;
    if (/\/$/.test(path)) path += 'index.html';
    else if (!/\.[a-z0-9]+$/i.test(path)) path += '.html';
    parts[0] = path;
    a.setAttribute('href', parts.join('#'));
  });
})();

(function () {
  function page(path) {
    return path.split('#')[0].split('/').pop().replace(/\.html$/, '') || 'index';
  }
  var here = page(window.location.pathname);
  document.querySelectorAll('.menu-overlay li a, .footer-menu a').forEach(function (a) {
    if (page(a.getAttribute('href') || '') === here) a.setAttribute('aria-current', 'page');
  });
})();

(function () {
  var items = document.querySelectorAll('.count-up');
  if (!items.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  function run(el) {
    var target = parseFloat(el.dataset.to);
    var start = null;
    var duration = 1600;
    el.textContent = (0).toFixed(1);
    function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(1);
      if (t < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        setTimeout(function () { run(entry.target); }, 400);
      }
    });
  }, { threshold: 0.5 });
  items.forEach(function (el) { observer.observe(el); });
})();

(function () {
  var btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '&uarr;';
  document.body.appendChild(btn);

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  });

  function check() { btn.classList.toggle('show', window.scrollY > 600); }
  window.addEventListener('scroll', check, { passive: true });
  check();
})();

(function () {
  var values = document.querySelector('.values');
  var words = document.querySelectorAll('.values-word');
  var dots = document.querySelectorAll('.values-dots i');
  if (!values || words.length < 2) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    values.classList.add('values-static');
    return;
  }

  var EVERY_MS = 2400;
  var i = 0, timer = null, onScreen = true;

  function next() {
    var old = words[i];
    old.classList.remove('is-current');
    old.classList.add('is-leaving');
    setTimeout(function () { old.classList.remove('is-leaving'); }, 600);
    i = (i + 1) % words.length;
    words[i].classList.add('is-current');
    dots.forEach(function (d, k) { d.classList.toggle('is-current', k === i); });
  }
  function start() { if (!timer && onScreen && !document.hidden) timer = setInterval(next, EVERY_MS); }
  function stop()  { clearInterval(timer); timer = null; }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen) start(); else stop();
    }).observe(values);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
  start();
})();

(function () {
  document.querySelectorAll('.team-row').forEach(function (row) {
    var cards = row.querySelectorAll('.team-card');

    function open(card) {
      cards.forEach(function (c) { c.classList.toggle('is-active', c === card); });
    }
    function close() {
      cards.forEach(function (c) { c.classList.remove('is-active'); });
    }

    cards.forEach(function (card) {
      card.addEventListener('mouseenter', function () { open(card); });
      card.addEventListener('focusin', function () { open(card); });
      card.addEventListener('focusout', function (e) {
        if (!card.contains(e.relatedTarget)) card.classList.remove('is-active');
      });
    });
    row.addEventListener('mouseleave', close);
  });
})();

(function () {
  document.querySelectorAll('.video-facade').forEach(function (btn) {
    var id = btn.getAttribute('data-video');

    btn.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      frame.title = 'An Introduction to Neptune';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      btn.replaceWith(frame);
      frame.focus();
    });
  });
})();

(function () {
  var shots = document.querySelectorAll('.shot');
  if (!shots.length) return;

  function open(img) {
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', img.alt || 'Screenshot');
    box.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close">&times;</button>';
    var big = document.createElement('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    box.appendChild(big);
    document.body.appendChild(box);
    document.body.style.overflow = 'hidden';
    var closeBtn = box.querySelector('.lightbox-close');
    closeBtn.focus();

    function close() {
      box.remove();
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      img.closest('.shot').focus();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    box.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
  }

  shots.forEach(function (fig) {
    var img = fig.querySelector('img');
    if (!img) return;
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', 'Enlarge: ' + img.alt);
    fig.addEventListener('click', function () { open(img); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });
})();

(function () {
  document.querySelectorAll('.shot-stack').forEach(function (stack) {
    var cards = stack.querySelectorAll('.shot');
    if (cards.length !== 2) return;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var timer = null, hover = false, onScreen = false;

    function swap() {
      cards.forEach(function (c) {
        var front = c.classList.contains('slot-front');
        c.classList.toggle('slot-front', !front);
        c.classList.toggle('slot-back', front);
      });
    }
    function start() { if (!calm && !timer && !hover && onScreen) timer = setInterval(swap, 4500); }
    function stop() { clearInterval(timer); timer = null; }

    stack.addEventListener('click', function (e) {
      var card = e.target.closest('.shot');
      if (card && card.classList.contains('slot-back')) {
        e.stopPropagation();
        stop(); swap(); start();
      }
    }, true);
    stack.addEventListener('mouseenter', function () { hover = true; stop(); });
    stack.addEventListener('mouseleave', function () { hover = false; start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) start(); else stop();
      }).observe(stack);
    } else { onScreen = true; start(); }
  });
})();

/* ---------- News: corner button, homepage bubble and the slide-in news panel ---------- */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var local = function (kind) {
    return {
      get: function (k) { try { return window[kind].getItem(k); } catch (e) { return null; } },
      set: function (k, v) { try { window[kind].setItem(k, v); } catch (e) {} }
    };
  };
  var store = local('localStorage'), session = local('sessionStorage');
  var menuOverlay = document.getElementById('menuOverlay');
  function menuIsOpen() { return !!(menuOverlay && !menuOverlay.hidden); }
  function closeMenu() {
    var c = document.getElementById('menuClose');
    if (menuIsOpen() && c) c.click();
  }

  var drawer = document.getElementById('news');
  var onNewsPage = !!(drawer && drawer.querySelector('[data-news-body]'));
  /* The Resources & News page isn't in the menu list. It's linked from the card at the bottom of the
     menu (a real link in the HTML, so search engines follow it), this corner button and the bubble. */
  var isLocal = location.protocol === 'file:' || /^(localhost|[\d.]+|\[[\da-f:]+\])$/i.test(location.hostname);
  var resHref = isLocal ? 'resources.html' : 'resources';

  function newsDate(a) { var t = a.querySelector('time'); return t ? (t.getAttribute('datetime') || '') : ''; }
  function byNewest(x, y) { var a = newsDate(x), b = newsDate(y); return a < b ? 1 : (a > b ? -1 : 0); }
  function readLatest(doc) {
    var list = Array.prototype.slice.call(doc.querySelectorAll('.news-item')).sort(byNewest);
    var a = list[0];
    if (!a) return null;
    var pick = function (sel) { var el = a.querySelector(sel); return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; };
    var t = a.querySelector('time');
    return { id: a.id, title: pick('.news-title'), teaser: pick('.news-teaser'), date: t ? t.textContent.trim() : '', datetime: t ? t.getAttribute('datetime') : '' };
  }

  /* Corner button */
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'news-launcher';
  btn.setAttribute('aria-label', onNewsPage ? 'Open the news' : 'Show the latest news');
  btn.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
    '<path d="M6 7.5A1.5 1.5 0 0 1 7.5 6h15A1.5 1.5 0 0 1 24 7.5V24a2.5 2.5 0 0 0 2.5 2.5h-18A2.5 2.5 0 0 1 6 24Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M24 12h2.5a1 1 0 0 1 1 1v11a2.5 2.5 0 0 1-2.5 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
    '<rect x="9.5" y="9.5" width="11" height="5.5" rx="1" fill="currentColor"/>' +
    '<path d="M9.5 18.5h11M9.5 22h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
    '<span class="news-dot" hidden></span>';
  document.body.appendChild(btn);
  /* Label that slides out when you point at the folded news button in the menu (like the calculator cube's) */
  var btnTip = document.createElement('span');
  btnTip.className = 'news-launcher-tip';
  btnTip.setAttribute('aria-hidden', 'true');
  btnTip.textContent = 'Free Resources & News';
  document.body.appendChild(btnTip);
  var dot = btn.querySelector('.news-dot');

  var latest = null;
  function markSeen() {
    if (latest && latest.id) store.set('neptuneNewsSeen', latest.id);
    dot.hidden = true;
  }
  function updateDot() { dot.hidden = !(latest && latest.id && store.get('neptuneNewsSeen') !== latest.id); }

  /* Bubble (every page except the news page itself) */
  var bubble = null, timer = null, autoMode = false;
  if (!onNewsPage) {
    bubble = document.createElement('div');
    bubble.className = 'news-bubble';
    bubble.id = 'newsBubble';
    bubble.setAttribute('role', 'region');
    bubble.setAttribute('aria-label', 'Latest news');
    bubble.hidden = true;
    bubble.innerHTML = '<button type="button" class="news-bubble-close" aria-label="Close news preview">&times;</button>' +
      '<p class="news-bubble-kicker"><span class="news-bubble-new">New</span></p>' +
      '<p class="news-bubble-title"><a class="news-bubble-a" href="' + resHref + '">Free Resources</a> &amp; <a class="news-bubble-a" href="' + resHref + '#news">News</a></p>' +
      '<p class="news-bubble-teaser"><a class="news-bubble-a news-bubble-calc" href="' + resHref + '#calculators">Calculators</a>, guides and the latest news for waste water treatment plants.</p>' +
      '<a class="news-bubble-link" href="' + resHref + '">Read more<span class="sr-only"> about our free resources</span> <span aria-hidden="true">&rarr;</span></a>';
    document.body.appendChild(bubble);
    btn.setAttribute('aria-controls', 'newsBubble');
    btn.setAttribute('aria-expanded', 'false');
  }
  var menuCard = document.querySelector('.menu-news'), menuBox = null;
  if (menuCard) {
    menuBox = document.createElement('div');
    menuBox.className = 'menu-news-box';
    menuCard.parentNode.insertBefore(menuBox, menuCard);
    menuBox.appendChild(menuCard);
    var menuX = document.createElement('button');
    menuX.type = 'button';
    menuX.className = 'news-bubble-close';
    menuX.setAttribute('aria-label', 'Hide news preview');
    menuX.innerHTML = '&times;';
    menuBox.appendChild(menuX);
    menuX.addEventListener('click', foldMenuCard);
  }
  function showMenuCard(on, fresh) {
    if (fresh === undefined) fresh = on;
    if (!menuBox) { placeMenuCard(fresh); return; }
    menuBox.classList.remove('is-closing');
    menuBox.hidden = !on;
    document.documentElement.classList.toggle('menu-card-on', on);
    placeMenuCard(fresh);
  }
  /* Closing the card folds it into the corner button, and it stays folded for the rest of the visit */
  function foldMenuCard() {
    session.set('neptuneMenuCardClosed', '1');
    var done = function () { showMenuCard(false); btn.focus(); };
    if (reduce) { done(); return; }
    menuBox.classList.add('is-closing');
    setTimeout(done, 300);
  }
  /* The card sits next to the links when there's room, otherwise under them, so it never covers a link.
     The calculator cube in the top left corner only shows when the card's Calculators link can't be seen
     (short screens or a closed card). It isn't in the HTML of the Resources page, so it never shows there. */
  var res = menuOverlay ? menuOverlay.querySelector('.menu-res') : null;
  function calcLinkShowing() {
    if (!menuBox || menuBox.hidden) return false;
    var a = menuBox.querySelector('.menu-news-calc');
    return !!(a && a.getClientRects().length);
  }
  function setRes() {
    if (!res) return;
    res.hidden = calcLinkShowing();
  }
  function placeMenuCard(fresh) {
    if (!menuOverlay) return;
    menuOverlay.classList.remove('menu-card-below', 'menu-card-small');
    if (!menuIsOpen()) return;
    setRes();
    if (!menuBox || menuBox.hidden) return;
    if (fresh) menuOverlay.classList.add('menu-measuring');
    var card = menuBox.getBoundingClientRect();
    var scrolls = menuOverlay.scrollHeight > menuOverlay.clientHeight + 2;
    var gap = 12;
    var clash = Array.prototype.some.call(menuOverlay.querySelectorAll('ul a'), function (a) {
      var range = document.createRange();
      range.selectNodeContents(a);
      var r = range.getBoundingClientRect();
      var sideways = r.right + gap > card.left && r.left - gap < card.right;
      var upDown = r.bottom + gap > card.top && r.top - gap < card.bottom;
      return sideways && (scrolls || upDown);
    });
    if (fresh) menuOverlay.classList.remove('menu-measuring');
    menuOverlay.classList.toggle('menu-card-below', clash);
    var list = menuOverlay.querySelector('ul');
    if (clash && list && list.scrollHeight > list.clientHeight + 2) menuOverlay.classList.add('menu-card-small');
    setRes();
  }
  function fillMenuCard() {
    var card = document.querySelector('a.menu-news');
    if (!card) return;
    card.setAttribute('href', resHref + '#' + (latest ? latest.id : 'news'));
    if (!latest) return;
    card.querySelector('[data-mn="title"]').textContent = latest.title;
    card.querySelector('[data-mn="teaser"]').textContent = latest.teaser;
    card.querySelector('[data-mn="date"]').textContent = latest.date;
  }
  function startTimer(ms) { clearTimeout(timer); timer = setTimeout(closeBubble, ms); }
  function openBubble(auto) {
    if (!bubble) return;
    autoMode = !!auto;
    bubble.hidden = false;
    void bubble.offsetWidth;
    bubble.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    if (autoMode) startTimer(8000);
  }
  function closeBubble() {
    if (!bubble || bubble.hidden) return;
    clearTimeout(timer);
    bubble.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    setTimeout(function () { if (!bubble.classList.contains('is-open')) bubble.hidden = true; }, reduce ? 0 : 380);
  }
  if (bubble) {
    bubble.querySelector('.news-bubble-close').addEventListener('click', function () { closeBubble(); btn.focus(); });
    bubble.addEventListener('mouseenter', function () { clearTimeout(timer); });
    bubble.addEventListener('mouseleave', function () { if (autoMode) startTimer(4000); });
    bubble.addEventListener('focusin', function () { clearTimeout(timer); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !bubble.hidden) closeBubble(); });
  }

  /* With the menu open, the corner button brings the folded card back */
  btn.addEventListener('click', function () {
    if (menuIsOpen() && menuBox) {
      session.set('neptuneMenuCardClosed', '');
      showMenuCard(true);
      return;
    }
    if (onNewsPage) { openDrawer(latest && latest.id); return; }
    if (bubble.hidden) openBubble(false); else closeBubble();
  });
  window.addEventListener('resize', function () { placeMenuCard(false); });
  var menuBtn = document.getElementById('menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', function () {
    showMenuCard(session.get('neptuneMenuCardClosed') !== '1', true);
    if (bubble && !bubble.hidden) { clearTimeout(timer); bubble.classList.remove('is-open'); bubble.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  });

  function ready(info) {
    latest = info;
    updateDot();
    fillMenuCard();
    if (bubble && !session.get('neptuneBubbleShown')) {
      session.set('neptuneBubbleShown', '1');
      setTimeout(function () { if (!menuIsOpen()) openBubble(true); }, 1200);
    }
  }

  if (onNewsPage) {
    session.set('neptuneBubbleShown', '1');
    ready(readLatest(document));
  } else {
    var cached = session.get('neptuneNewsLatest');
    if (cached) { try { ready(JSON.parse(cached)); } catch (e) { cached = null; } }
    if (!cached) {
      if (window.fetch && window.DOMParser && location.protocol !== 'file:') {
        fetch(resHref, { credentials: 'same-origin' })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
          .then(function (html) {
            var info = readLatest(new DOMParser().parseFromString(html, 'text/html'));
            if (info) session.set('neptuneNewsLatest', JSON.stringify(info));
            ready(info);
          })
          .catch(function () { ready(null); });
      } else {
        ready(null);
      }
    }
  }

  /* ---------- Slide-in news panel (Resources & News page only) ---------- */
  var openDrawer = function () {};
  if (!onNewsPage) return;

  var backdrop = document.querySelector('[data-news-backdrop]');
  var body = drawer.querySelector('[data-news-body]');
  var closeBtn = drawer.querySelector('[data-news-close]');
  var header = document.querySelector('.site-header');
  var isOpen = false, pushed = false, lastFocus = null;

  /* Fill the "Latest news" strip from the newest article */
  if (latest) {
    var strip = document.querySelector('.news-strip');
    if (strip) {
      var setText = function (sel, txt) { var el = strip.querySelector(sel); if (el && txt) el.textContent = txt; };
      setText('[data-news-latest-title]', latest.title);
      setText('[data-news-latest-teaser]', latest.teaser);
      setText('[data-news-latest-date]', latest.date);
      var d = strip.querySelector('[data-news-latest-date]');
      if (d && latest.datetime) d.setAttribute('datetime', latest.datetime);
      var b = strip.querySelector('[data-news-open]');
      if (b) b.setAttribute('href', '#' + latest.id);
    }
  }

  /* Newest first; older articles start folded, with a button to read them */
  var items = Array.prototype.slice.call(body.querySelectorAll('.news-item')).sort(byNewest);
  items.forEach(function (item) { body.appendChild(item); });
  var olderLink = document.querySelector('[data-news-older]');
  if (items.length > 1) {
    var arch = document.createElement('h3');
    arch.className = 'news-archive-title';
    arch.id = 'news-archive';
    arch.textContent = 'Older stories';
    body.insertBefore(arch, items[1]);
  } else if (olderLink) {
    olderLink.hidden = true;
  }
  function expand(item) {
    if (!item.classList.contains('is-collapsed')) return;
    item.classList.remove('is-collapsed');
    item.querySelectorAll('.news-content, .news-sources').forEach(function (el) { el.hidden = false; });
    var more = item.querySelector('.news-more');
    if (more) more.remove();
  }
  Array.prototype.forEach.call(items, function (item, i) {
    if (i === 0) return;
    item.classList.add('is-collapsed');
    item.querySelectorAll('.news-content, .news-sources').forEach(function (el) { el.hidden = true; });
    var more = document.createElement('button');
    more.type = 'button';
    more.className = 'btn btn-outline btn-small news-more';
    more.textContent = 'Read the full story';
    more.addEventListener('click', function () { expand(item); });
    item.querySelector('.news-item-head').appendChild(more);
  });

  function focusables() {
    return Array.prototype.filter.call(drawer.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  function scrollToItem(id) {
    var target = id && document.getElementById(id);
    if (target && body.contains(target)) {
      expand(target);
      body.scrollTop = target.offsetTop - body.offsetTop - 8;
    } else {
      body.scrollTop = 0;
    }
  }
  openDrawer = function (id, push) {
    if (!isOpen) {
      closeMenu();
      lastFocus = document.activeElement;
      var sw = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (sw > 0) document.body.style.paddingRight = sw + 'px';
      document.body.classList.add('news-open');
      drawer.hidden = false; backdrop.hidden = false;
      void drawer.offsetWidth;
      drawer.classList.add('is-open'); backdrop.classList.add('is-open');
      isOpen = true;
      if (push !== false) {
        history.pushState({ news: true }, '', '#' + (id || 'news'));
        pushed = true;
      }
      markSeen();
    }
    scrollToItem(id);
    closeBtn.focus({ preventScroll: true });
  };
  function closeDrawer(fromHistory) {
    if (!isOpen) return;
    isOpen = false;
    drawer.classList.remove('is-open'); backdrop.classList.remove('is-open');
    document.body.classList.remove('news-open');
    setTimeout(function () {
      if (isOpen) return;
      drawer.hidden = true; backdrop.hidden = true;
      document.body.style.overflow = ''; document.body.style.paddingRight = '';
    }, reduce ? 0 : 430);
    if (!fromHistory) {
      if (pushed) { pushed = false; history.back(); }
      else if (/^#news/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    }
    pushed = false;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var opener = t.closest('[data-news-open]');
    if (opener) {
      e.preventDefault();
      var hash = (opener.getAttribute('href') || '').split('#')[1] || '';
      openDrawer(/^news-/.test(hash) ? hash : (latest && latest.id));
      return;
    }
    if (t.closest('[data-news-close]') || t.closest('[data-news-backdrop]')) { closeDrawer(); return; }
    var go = t.closest('[data-news-goto]');
    if (go) {
      e.preventDefault();
      var dest = (go.getAttribute('href') || '').split('#')[1];
      closeDrawer();
      setTimeout(function () {
        var el = dest && document.getElementById(dest);
        if (el) {
          el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
          history.replaceState(null, '', '#' + dest);
        }
      }, reduce ? 50 : 460);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (e.key === 'Tab') {
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('popstate', function () {
    if (/^#news/.test(location.hash)) {
      var h = location.hash.slice(1);
      openDrawer(h === 'news' ? (latest && latest.id) : h, false);
    } else {
      closeDrawer(true);
    }
  });

  if (/^#news/.test(location.hash)) {
    var h0 = location.hash.slice(1);
    setTimeout(function () { openDrawer(h0 === 'news' ? (latest && latest.id) : h0, false); }, 300);
  }
})();
