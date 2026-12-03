(function () {
  'use strict';

  document.getElementById('year').textContent = new Date().getFullYear();

  // Navigation : lien de la section visible mis en évidence
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var targets = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  });
  if ('IntersectionObserver' in window && targets.every(Boolean)) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = targets.indexOf(en.target);
        if (i < 0) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        navLinks[i].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-42% 0px -52% 0px' });
    targets.forEach(function (t) { spy.observe(t); });
  }

  // Apparition progressive des blocs au défilement
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  var noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (revealEls.length) {
    if (!('IntersectionObserver' in window) || noMotion) {
      revealEls.forEach(function (e) { e.classList.add('in'); });
    } else {
      revealEls.forEach(function (e) {
        e.classList.add('will-reveal');
        var sibs = Array.prototype.filter.call(e.parentNode.children, function (c) {
          return c.hasAttribute && c.hasAttribute('data-reveal');
        });
        var i = sibs.indexOf(e);
        if (i > 0) e.style.setProperty('--d', (Math.min(i, 4) * 0.08) + 's');
      });
      var rev = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('in');
          rev.unobserve(en.target);
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (e) { rev.observe(e); });
    }
  }

  // Cascade des listes de compétences et de contact
  Array.prototype.forEach.call(document.querySelectorAll('.skills-grid .tool-list li, .skills-grid .skill-cols li'), function (el, i) {
    el.style.animationDelay = (0.05 * i).toFixed(2) + 's';
  });
  Array.prototype.forEach.call(document.querySelectorAll('.contact-list li'), function (el, i) {
    el.style.animationDelay = (0.08 * i).toFixed(2) + 's';
  });

  // Ligne du temps : tracé progressif à l'entrée dans l'écran
  var timeline = document.querySelector('.timeline');
  if (timeline) {
    if (!('IntersectionObserver' in window) || noMotion) {
      timeline.classList.add('drawn');
    } else {
      var drawLine = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          timeline.classList.add('drawn');
          drawLine.disconnect();
        });
      }, { threshold: 0.25 });
      drawLine.observe(timeline);
    }
  }

  // Barre du haut effacée vers le bas, rappelée vers le haut
  (function () {
    var bar = document.querySelector('.topbar');
    if (!bar || noMotion) return;
    var lastY = window.scrollY, pending = false;
    var update = function () {
      var y = window.scrollY;
      if (y > 220 && y > lastY + 6) bar.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 140) bar.classList.remove('is-hidden');
      lastY = y;
      pending = false;
    };
    window.addEventListener('scroll', function () {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
  })();

  // Barre de progression de lecture
  var progress = document.querySelector('.scroll-progress');
  if (progress) {
    // Hauteur mesurée une seule fois : évite un recalcul de mise en page à chaque défilement
    var maxScroll = 0;
    var measure = function () {
      maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    };
    var paintProgress = function () {
      progress.style.transform = 'scaleX(' + (maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0) + ')';
    };
    measure();
    paintProgress();
    window.addEventListener('scroll', paintProgress, { passive: true });
    window.addEventListener('resize', function () { measure(); paintProgress(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { measure(); paintProgress(); });
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { measure(); paintProgress(); }).observe(document.body);
    }
  }

  // Halo lumineux qui suit le curseur sur les cartes projets
  if (!noMotion && window.matchMedia('(hover: hover)').matches) {
    Array.prototype.forEach.call(document.querySelectorAll('.proj-list article'), function (card) {
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width - 0.5;
        var py = (ev.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--mx', ((px + 0.5) * 100) + '%');
        card.style.setProperty('--my', ((py + 0.5) * 100) + '%');
      });
    });
  }

  // Parallaxe légère du portrait au défilement
  (function () {
    var portrait = document.querySelector('.hero .portrait');
    if (!portrait || noMotion) return;
    var shift = function () {
      var y = Math.min(window.scrollY || window.pageYOffset || 0, 900);
      portrait.style.translate = '0 ' + (y * 0.05).toFixed(1) + 'px';
    };
    window.addEventListener('scroll', shift, { passive: true });
    shift();
  })();

  var svg = document.getElementById('plot');
  if (!svg) return;

  var NS = 'http://www.w3.org/2000/svg';
  var W = 800, H = 460, M = { l: 56, r: 24, t: 24, b: 48 };
  var MAX = 10;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var initial = (function () {
    var xs = [0.8, 1.5, 2.1, 2.9, 3.6, 4.2, 5.0, 5.7, 6.4, 7.1, 8.0, 8.8];
    var no = [0.5, -0.9, 0.3, 0.8, -0.4, -0.7, 0.9, 0.2, -0.5, 0.6, -0.3, 0.4];
    return xs.map(function (x, i) { return { x: x, y: 1.2 + 0.75 * x + no[i] }; });
  })();

  var pts = initial.map(function (p) { return { x: p.x, y: p.y }; });
  var intro = true;

  function sx(x) { return M.l + (x / MAX) * (W - M.l - M.r); }
  function sy(y) { return H - M.b - (y / MAX) * (H - M.t - M.b); }
  function ix(px) { return ((px - M.l) / (W - M.l - M.r)) * MAX; }
  function iy(py) { return ((H - M.b - py) / (H - M.t - M.b)) * MAX; }
  function clamp(v) { return Math.max(0, Math.min(MAX, v)); }

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function fmt(n, d) {
    return n.toFixed(d == null ? 2 : d).replace('.', ',');
  }

  function fit() {
    var n = pts.length;
    if (n < 2) return null;
    var mx = 0, my = 0;
    pts.forEach(function (p) { mx += p.x; my += p.y; });
    mx /= n; my /= n;
    var sxx = 0, sxy = 0, syy = 0;
    pts.forEach(function (p) {
      sxx += (p.x - mx) * (p.x - mx);
      sxy += (p.x - mx) * (p.y - my);
      syy += (p.y - my) * (p.y - my);
    });
    if (sxx < 1e-9) return null;
    var b = sxy / sxx, a = my - b * mx;
    var r2 = syy < 1e-9 ? 1 : (sxy * sxy) / (sxx * syy);
    return { a: a, b: b, r2: r2 };
  }

  // Fond fixe : grille, axes, repères
  var clip = el('clipPath', { id: 'plot-clip' }, svg);
  el('rect', { x: M.l, y: M.t, width: W - M.l - M.r, height: H - M.t - M.b }, clip);

  for (var t = 0; t <= MAX; t += 2) {
    el('line', { x1: sx(t), x2: sx(t), y1: M.t, y2: H - M.b, 'class': 'grid-line' }, svg);
    el('line', { x1: M.l, x2: W - M.r, y1: sy(t), y2: sy(t), 'class': 'grid-line' }, svg);
    var lx = el('text', { x: sx(t), y: H - M.b + 22, 'text-anchor': 'middle' }, svg);
    lx.textContent = t;
    var ly = el('text', { x: M.l - 12, y: sy(t) + 4, 'text-anchor': 'end' }, svg);
    ly.textContent = t;
  }
  el('line', { x1: M.l, x2: W - M.r, y1: H - M.b, y2: H - M.b, 'class': 'axis' }, svg);
  el('line', { x1: M.l, x2: M.l, y1: M.t, y2: H - M.b, 'class': 'axis' }, svg);
  var ax = el('text', { x: W - M.r, y: H - 8, 'text-anchor': 'end' }, svg);
  ax.textContent = 'variable explicative (x)';
  var ay = el('text', { x: 14, y: M.t + 4, 'text-anchor': 'start' }, svg);
  ay.textContent = 'y';

  var layer = el('g', {}, svg);

  function render() {
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    var f = fit();
    var g = el('g', { 'clip-path': 'url(#plot-clip)' }, layer);

    if (f) {
      pts.forEach(function (p) {
        el('line', { x1: sx(p.x), x2: sx(p.x), y1: sy(p.y), y2: sy(f.a + f.b * p.x), 'class': 'resid' }, g);
      });
      var line = el('line', {
        x1: sx(0), y1: sy(f.a), x2: sx(MAX), y2: sy(f.a + f.b * MAX),
        'class': 'fit' + (intro && !reduce ? ' intro-fit' : ''), pathLength: 1
      }, g);
    }

    pts.forEach(function (p, i) {
      var c = el('circle', {
        cx: sx(p.x), cy: sy(p.y), r: 8, 'class': 'pt' + (intro && !reduce ? ' intro-pt' : ''),
        tabindex: 0, role: 'button', 'aria-label': 'Point ' + (i + 1) + ', utiliser les flèches pour le déplacer'
      }, layer);
      if (intro && !reduce) c.style.animationDelay = (i * 0.09) + 's';
      bind(c, i);
    });

    document.getElementById('r-n').textContent = pts.length;
    if (f) {
      document.getElementById('r-eq').textContent =
        'ŷ = ' + fmt(f.a) + (f.b < 0 ? ' − ' : ' + ') + fmt(Math.abs(f.b)) + ' x';
      document.getElementById('r-r2').textContent = fmt(f.r2);
    } else {
      document.getElementById('r-eq').textContent = 'Ajoutez au moins 2 points';
      document.getElementById('r-r2').textContent = '–';
    }
  }

  function toSvg(evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  function bind(c, i) {
    c.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      c.setPointerCapture(e.pointerId);
      c.classList.add('drag');
      intro = false;
      function move(ev) {
        var s = toSvg(ev);
        pts[i].x = clamp(ix(s.x));
        pts[i].y = clamp(iy(s.y));
        c.setAttribute('cx', sx(pts[i].x));
        c.setAttribute('cy', sy(pts[i].y));
        updateFit();
      }
      function up() {
        c.classList.remove('drag');
        c.removeEventListener('pointermove', move);
        c.removeEventListener('pointerup', up);
        c.removeEventListener('pointercancel', up);
      }
      c.addEventListener('pointermove', move);
      c.addEventListener('pointerup', up);
      c.addEventListener('pointercancel', up);
    });
    c.addEventListener('click', function (e) { e.stopPropagation(); });
    c.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[e.key];
      if (!d) return;
      e.preventDefault();
      intro = false;
      pts[i].x = clamp(pts[i].x + d[0]);
      pts[i].y = clamp(pts[i].y + d[1]);
      render();
      var nodes = layer.querySelectorAll('.pt');
      if (nodes[i]) nodes[i].focus();
    });
  }

  // Mise à jour sans recréer les points (pendant le glissement)
  function updateFit() {
    var f = fit();
    var line = layer.querySelector('.fit');
    var res = layer.querySelectorAll('.resid');
    if (f && line) {
      line.setAttribute('y1', sy(f.a));
      line.setAttribute('y2', sy(f.a + f.b * MAX));
      pts.forEach(function (p, k) {
        if (!res[k]) return;
        res[k].setAttribute('x1', sx(p.x)); res[k].setAttribute('x2', sx(p.x));
        res[k].setAttribute('y1', sy(p.y)); res[k].setAttribute('y2', sy(f.a + f.b * p.x));
      });
      document.getElementById('r-eq').textContent =
        'ŷ = ' + fmt(f.a) + (f.b < 0 ? ' − ' : ' + ') + fmt(Math.abs(f.b)) + ' x';
      document.getElementById('r-r2').textContent = fmt(f.r2);
    }
  }

  svg.addEventListener('click', function (e) {
    var s = toSvg(e);
    var x = ix(s.x), y = iy(s.y);
    if (x < 0 || x > MAX || y < 0 || y > MAX) return;
    intro = false;
    pts.push({ x: x, y: y });
    render();
  });

  document.getElementById('btn-random').addEventListener('click', function () {
    intro = false;
    var x = 0.4 + Math.random() * 9.2;
    var f = fit();
    var base = f ? f.a + f.b * x : 5;
    pts.push({ x: x, y: clamp(base + (Math.random() - 0.5) * 3) });
    render();
  });

  document.getElementById('btn-reset').addEventListener('click', function () {
    intro = false;
    pts = initial.map(function (p) { return { x: p.x, y: p.y }; });
    render();
  });

  // L'animation d'entrée se joue quand le graphique devient visible
  if ('IntersectionObserver' in window && !reduce) {
    layer.style.visibility = 'hidden';
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        layer.style.visibility = 'visible';
        render();
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(svg);
  } else {
    intro = false;
    render();
  }
})();
