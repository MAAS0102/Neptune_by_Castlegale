/* Resources & News page: calculators.
   Everything runs in the browser; nothing is sent anywhere. */
(function () {
  'use strict';

  var nf = function (d) { return new Intl.NumberFormat('en-IE', { maximumFractionDigits: d, minimumFractionDigits: d }); };
  var eur = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  var eur2 = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var round = function (v, d) { return nf(d).format(v); };
  var nice = function (v) { return new Intl.NumberFormat('en-IE', { maximumFractionDigits: v < 10 ? 2 : 1 }).format(v); };

  function num(form, name) {
    var el = form.elements[name];
    if (!el || el.value === '') return null;
    var v = parseFloat(String(el.value).replace(',', '.'));
    return isFinite(v) && v >= 0 ? v : null;
  }
  function out(card, key, text) {
    var el = card.querySelector('[data-out="' + key + '"]');
    if (el) el.textContent = text;
  }
  function fill(form, values) {
    Object.keys(values).forEach(function (k) {
      var el = form.elements[k];
      if (!el) return;
      if (el.type === 'checkbox') el.checked = !!values[k]; else el.value = values[k];
    });
  }

  /* Range bar: zones = [{from, to, label, cls}], max = end of scale */
  function drawRange(el, value, zones, max, fmt) {
    if (!el) return;
    if (!el.firstChild) {
      var track = document.createElement('div');
      track.className = 'range-track';
      zones.forEach(function (z) {
        var s = document.createElement('span');
        s.className = 'range-zone ' + (z.cls || '');
        s.style.left = (z.from / max * 100) + '%';
        s.style.width = ((z.to - z.from) / max * 100) + '%';
        s.title = z.label;
        track.appendChild(s);
      });
      var marker = document.createElement('span');
      marker.className = 'range-marker';
      track.appendChild(marker);
      el.appendChild(track);
      var legend = document.createElement('div');
      legend.className = 'range-legend';
      zones.forEach(function (z) {
        var l = document.createElement('span');
        l.className = 'range-key ' + (z.cls || '');
        l.textContent = z.label + ' ' + fmt(z.from) + '–' + fmt(z.to);
        legend.appendChild(l);
      });
      el.appendChild(legend);
    }
    var m = el.querySelector('.range-marker');
    if (value == null) { m.hidden = true; return; }
    m.hidden = false;
    m.style.left = Math.min(100, Math.max(0, value / max * 100)) + '%';
    el.setAttribute('aria-label', 'Your result: ' + fmt(value) + '. Typical ranges: ' +
      zones.map(function (z) { return z.label + ' ' + fmt(z.from) + ' to ' + fmt(z.to); }).join(', ') + '.');
  }

  function setup(name, calc, example) {
    var card = document.querySelector('[data-calc="' + name + '"]');
    if (!card) return;
    var form = card.querySelector('form');
    var run = function () { calc(card, form); };
    form.addEventListener('input', run);
    form.addEventListener('change', run);
    form.addEventListener('reset', function () { setTimeout(run, 0); });
    var ex = card.querySelector('[data-example]');
    if (ex) ex.addEventListener('click', function () { fill(form, example); run(); });
    run();
  }

  /* ---------- Sludge age (MCRT) ---------- */
  /* Typical ranges: EPA Ireland, Waste Water Treatment Manuals, table 5.6 */
  var SRT_ZONES = [
    { from: 3, to: 10, label: 'Conventional', cls: 'zone-a' },
    { from: 20, to: 30, label: 'Extended aeration', cls: 'zone-b' }
  ];
  var SRT_MAX = 36;
  setup('srt', function (card, form) {
    var v = num(form, 'vol'), mlss = num(form, 'mlss'), qw = num(form, 'qw'), tw = num(form, 'tssw');
    var qe = num(form, 'qe') || 0, te = num(form, 'tsse') || 0, vc = num(form, 'vclar') || 0;
    var range = card.querySelector('[data-range]');
    var fmt = function (x) { return round(x, 0); };
    if (v == null || mlss == null || qw == null || tw == null) {
      ['main', 'inv', 'out', 'eff'].forEach(function (k) { out(card, k, '–'); });
      out(card, 'note', 'Fill in the fields to see your sludge age.');
      drawRange(range, null, SRT_ZONES, SRT_MAX, fmt);
      return;
    }
    var inv = (v + vc) * mlss / 1000;
    var wasted = qw * tw / 1000, lost = qe * te / 1000, leaving = wasted + lost;
    if (leaving <= 0) {
      out(card, 'main', '–');
      out(card, 'note', 'Solids leaving per day can’t be zero. Check your waste sludge flow and solids.');
      drawRange(range, null, SRT_ZONES, SRT_MAX, fmt);
      return;
    }
    var srt = inv / leaving;
    out(card, 'main', round(srt, 1));
    out(card, 'inv', round(inv, 0) + ' kg');
    out(card, 'out', round(leaving, 0) + ' kg/day');
    out(card, 'eff', round(lost / leaving * 100, 0) + '%');
    var note;
    if (srt < 3) note = 'Younger than the usual range. You may be wasting more than you mean to, which means more sludge to dewater and pay to take away, or losing solids over the weir.';
    else if (srt <= 10) note = 'Within the usual range for conventional activated sludge (3–10 days).';
    else if (srt < 20) note = 'Between the usual conventional and extended aeration ranges. That can be fine if your plant was designed for it and the sludge settles well.';
    else if (srt <= 30) note = 'Within the usual range for extended aeration (20–30 days).';
    else note = 'Older than the usual range. Older sludge needs more air to keep it going, so check you are wasting enough: you could be paying for aeration you don’t need.';
    if (leaving > 0 && lost / leaving > 0.2) note += ' More than a fifth of your solids are leaving with the final effluent, so check your clarifiers.';
    out(card, 'note', note);
    drawRange(range, srt, SRT_ZONES, SRT_MAX, fmt);
  }, { vol: 2500, mlss: 4000, qw: 45, tssw: 9000, qe: 1800, tsse: 12, vclar: '' });

  /* ---------- Trade effluent (Mogden) ---------- */
  var RATES = {
    '2': { R: 0.55, V: 1.17, B: 0.60, S: 0.50, lic: 2101.87 },
    '3': { R: 0.49, V: 1.17, B: 0.60, S: 0.50, lic: 5223.52 }
  };
  var OS = 443, SS = 243;
  var BANDS = [
    { cat: '2', min: 1000, max: 19999, name: 'Band 2', stand: 346.04 },
    { cat: '2', min: 20000, max: 249999, name: 'Band 3', stand: 4268.88 },
    { cat: '3', min: 250000, max: Infinity, name: 'Band 4', stand: 100520.15 }
  ];
  (function () {
    var card = document.querySelector('[data-calc="mogden"]');
    if (!card) return;
    var form = card.querySelector('form');
    var codLabel = card.querySelector('[data-label-cod]'), ssLabel = card.querySelector('[data-label-ss]');
    var slider = card.querySelector('[data-slider]'), stack = card.querySelector('[data-stack]');
    var cutEl = card.querySelector('input[name="cut"]');
    cutEl.addEventListener('input', function () { calc(); });

    function calc() {
      var elv = form.elements.elv.checked;
      codLabel.textContent = elv ? 'COD limit (ELV) in your licence' : 'COD of settled effluent (Ot)';
      ssLabel.textContent = elv ? 'Suspended solids limit (ELV) in your licence' : 'Suspended solids (St)';
      var vol = num(form, 'vol'), cod = num(form, 'cod'), ss = num(form, 'ss');
      var reset = function (msg) {
        ['main', 'mog', 'stand', 'lic', 'total', 'saving'].forEach(function (k) { out(card, k, '–'); });
        out(card, 'note', msg); slider.hidden = true; stack.innerHTML = '';
      };
      if (vol == null || cod == null || ss == null) return reset('Fill in your volume and effluent strength to see an estimate.');
      if (elv) { cod *= 0.3; ss *= 0.3; }
      var choice = form.elements.cat.value;
      var cat = choice === 'auto' ? (vol >= 250000 ? '3' : '2') : choice;
      if (choice === 'auto' && vol < 1000) return reset('Under 1,000 m³ a year you would normally be a Category 1 customer, which pays a volumetric rate rather than the Mogden formula.');
      var r = RATES[cat];
      var parts = [
        { k: 'R', v: r.R, cls: 'p-r' }, { k: 'V', v: r.V, cls: 'p-v' },
        { k: 'B × Ot/Os', v: r.B * cod / OS, cls: 'p-b' }, { k: 'S × St/Ss', v: r.S * ss / SS, cls: 'p-s' }
      ];
      var rate = parts.reduce(function (a, p) { return a + p.v; }, 0);
      var mog = rate * vol;
      var band = BANDS.filter(function (b) { return b.cat === cat && vol >= b.min && vol <= b.max; })[0] ||
                 BANDS.filter(function (b) { return b.cat === cat; })[cat === '2' ? (vol < 20000 ? 0 : 1) : 0];
      var total = mog + band.stand + r.lic;
      out(card, 'main', eur2.format(rate));
      out(card, 'mog', eur.format(mog));
      out(card, 'stand', eur2.format(band.stand) + ' (' + band.name + ')');
      out(card, 'lic', eur2.format(r.lic));
      out(card, 'total', eur.format(total));
      var avg = r.R + r.V + r.B + r.S;
      var diff = (rate - avg) / avg * 100;
      var note = 'Category ' + cat + '. ' + (Math.abs(diff) < 1
        ? 'Your effluent is about average strength (' + eur2.format(avg) + ' per m³).'
        : 'That is ' + round(Math.abs(diff), 0) + '% ' + (diff > 0 ? 'above' : 'below') + ' the ' + eur2.format(avg) + ' per m³ an average-strength effluent pays.');
      if (elv) note += ' Based on 30% of your licence limits: ' + round(cod, 0) + ' mg/l COD and ' + round(ss, 0) + ' mg/l SS.';
      out(card, 'note', note + ' Estimate only, not a bill.');
      stack.innerHTML = '';
      var bar = document.createElement('div'), legend = document.createElement('div');
      bar.className = 'stack-bar'; legend.className = 'stack-legend';
      parts.forEach(function (p) {
        var s = document.createElement('span');
        s.className = 'stack-part ' + p.cls;
        s.style.flexGrow = String(p.v);
        bar.appendChild(s);
        var k = document.createElement('span');
        k.className = 'stack-key ' + p.cls;
        k.textContent = p.k + ' ' + eur2.format(p.v);
        legend.appendChild(k);
      });
      stack.appendChild(bar); stack.appendChild(legend);
      var cut = Number(cutEl.value) / 100;
      slider.hidden = cod <= 0;
      out(card, 'cutpct', round(cut * 100, 0) + '%');
      out(card, 'saving', eur.format(r.B * cod * cut / OS * vol));
    }
    form.addEventListener('input', calc);
    form.addEventListener('change', calc);
    form.addEventListener('reset', function () { setTimeout(calc, 0); });
    card.querySelector('[data-example]').addEventListener('click', function () {
      fill(form, { vol: 60000, cod: 1800, ss: 400, elv: false, cat: 'auto' }); calc();
    });
    calc();
  })();

  /* ---------- Stormwater trigger level (EPA 2026 method, grab samples) ---------- */
  function median(a) {
    var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length, h = Math.floor(n / 2);
    return n % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
  }
  function sdev(a) {
    if (a.length < 2) return 0;
    var m = a.reduce(function (x, y) { return x + y; }, 0) / a.length;
    var v = a.reduce(function (x, y) { return x + (y - m) * (y - m); }, 0) / (a.length - 1);
    return Math.sqrt(v);
  }
  function sdIsLow(m, sd) {
    if (m <= 0) return false;
    var limit = m < 10 ? 200 : (m < 100 ? 50 : 20);
    return sd / m * 100 < limit;
  }
  function triggerLevel(data, eqs) {
    var d = data.slice(), removed = [], steps = [], m, sd, low;
    for (var guard = 0; guard < 50; guard++) {
      m = median(d); sd = sdev(d); low = sdIsLow(m, sd);
      steps.push({ n: d.length, m: m, sd: sd, low: low });
      if (low && (eqs == null || m <= eqs)) break;
      var cut = m + 2 * sd;
      var outl = d.filter(function (x) { return x > cut; });
      if (!outl.length) break;
      removed = removed.concat(outl);
      d = d.filter(function (x) { return x <= cut; });
      if (d.length < 2) break;
    }
    return { kept: d, removed: removed, median: m, sd: sd, low: low, tl: m + 3 * sd, steps: steps };
  }
  window.NeptuneTrigger = triggerLevel; // exposed for testing

  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }
  function drawTrigger(box, all, res, eqs) {
    box.innerHTML = '';
    if (!all.length) return;
    var W = 480, H = 220, l = 44, r = 12, t = 14, b = 24;
    var rough = Math.max.apply(null, all.concat([res.tl, eqs || 0])) * 1.08 || 1;
    var mag = Math.pow(10, Math.floor(Math.log10(rough))), step = mag / 2;
    var top = Math.ceil(rough / step) * step;
    var X = function (i) { return l + (i + 0.5) * (W - l - r) / all.length; };
    var Y = function (v) { return t + (1 - v / top) * (H - t - b); };
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart chart-trigger', role: 'img',
      'aria-label': 'Your results plotted in order, with the median and trigger level marked.' });
    [0, top / 2, top].forEach(function (g) {
      svg.appendChild(svgEl('line', { class: 'grid', x1: l, x2: W - r, y1: Y(g), y2: Y(g) }));
      svg.appendChild(svgEl('text', { class: 'axis', x: l - 6, y: Y(g) + 4, 'text-anchor': 'end' }, nice(g)));
    });
    if (eqs != null) {
      svg.appendChild(svgEl('line', { class: 'ref ref-eqs', x1: l, x2: W - r, y1: Y(eqs), y2: Y(eqs) }));
      svg.appendChild(svgEl('text', { class: 'ref-label', x: l + 4, y: Y(eqs) - 6 }, 'EQS ' + round(eqs, 1)));
    }
    svg.appendChild(svgEl('line', { class: 'ref ref-trigger', x1: l, x2: W - r, y1: Y(res.tl), y2: Y(res.tl) }));
    svg.appendChild(svgEl('text', { class: 'ref-label ref-label-trigger', x: W - r, y: Y(res.tl) - 6, 'text-anchor': 'end' }, 'Trigger ' + round(res.tl, 1)));
    svg.appendChild(svgEl('line', { class: 'ref ref-median', x1: l, x2: W - r, y1: Y(res.median), y2: Y(res.median) }));
    var pool = res.removed.slice();
    all.forEach(function (v, i) {
      var k = pool.indexOf(v), isOut = k > -1;
      if (isOut) pool.splice(k, 1);
      svg.appendChild(svgEl('circle', { class: isOut ? 'pt pt-out' : 'pt', cx: X(i), cy: Y(v), r: all.length > 60 ? 3 : 4.5 }));
    });
    box.appendChild(svg);
  }

  (function () {
    var card = document.querySelector('[data-calc="trigger"]');
    if (!card) return;
    var form = card.querySelector('form'), chart = card.querySelector('[data-chart]');
    var warn = card.querySelector('[data-out="warn"]');
    function addWarn(text) { var li = document.createElement('li'); li.textContent = text; warn.appendChild(li); }

    function calc() {
      var p = form.elements.param.value.split('|'), unit = p[1];
      card.querySelectorAll('[data-unit]').forEach(function (u) { u.textContent = unit; });
      warn.innerHTML = '';
      var raw = form.elements.data.value;
      var tokens = raw.split(/[\s,;]+/).filter(Boolean);
      var hadLess = tokens.some(function (x) { return /^</.test(x); });
      var data = tokens.map(function (x) { return parseFloat(x.replace(/^</, '')); }).filter(function (x) { return isFinite(x) && x >= 0; });
      var bad = tokens.length - data.length;
      var eqs = num(form, 'eqs');
      var clear = function (msg) {
        ['main', 'n', 'removed', 'median', 'sd'].forEach(function (k) { out(card, k, '–'); });
        chart.innerHTML = ''; out(card, 'note', msg);
      };
      if (p[0] === 'pH') return clear('pH doesn’t get a calculated trigger level: stormwater pH should stay between 6 and 9, and any sudden change should be investigated even inside that range.');
      if (data.length < 3) return clear('Paste at least a few results to see the method in action. The EPA asks for 20 or more.');
      var res = triggerLevel(data, eqs);
      out(card, 'main', nice(res.tl));
      out(card, 'n', res.kept.length + ' of ' + data.length);
      out(card, 'removed', res.removed.length ? res.removed.sort(function (a, b) { return b - a; }).map(nice).join(', ') : 'None');
      out(card, 'median', nice(res.median) + ' ' + unit);
      out(card, 'sd', nice(res.sd) + ' ' + unit + (res.low ? ' (low)' : ' (still high)'));
      drawTrigger(chart, data, res, eqs);
      if (data.length < 20) addWarn('The EPA guidance asks for at least 20 results over 12 months. Treat this as a preview.');
      else if (res.kept.length < 20) addWarn('Fewer than 20 results are left after removing outliers. The guidance says not to set a trigger level yet and to use the EQS (or benchmark) until you have enough data.');
      if (eqs != null && res.median > eqs) addWarn('The median is still above the EQS after removing outliers, so the dataset may not include enough clean samples. The guidance says to use the EQS instead, investigate and collect a new baseline.');
      else if (eqs != null && res.tl > eqs) addWarn('This trigger level is above the EQS. The guidance says that needs clear justification and evidence of no adverse impact, and possibly a corrective action plan.');
      if (hadLess) addWarn('Results written as “<” values were used at the number given.');
      if (bad) addWarn(bad + ' entr' + (bad === 1 ? 'y' : 'ies') + ' could not be read as numbers and were skipped.');
      out(card, 'note', res.steps.length > 1
        ? 'Outliers were removed in ' + (res.steps.length - 1) + ' round' + (res.steps.length > 2 ? 's' : '') + '. Trigger level = median + 3 × standard deviation.'
        : 'No outliers needed removing. Trigger level = median + 3 × standard deviation.');
    }
    form.addEventListener('input', calc);
    form.addEventListener('change', calc);
    form.addEventListener('reset', function () { setTimeout(calc, 0); });
    card.querySelector('[data-example]').addEventListener('click', function () {
      fill(form, { param: 'TSS|mg/l', eqs: '', data: '8, 12, 6, 15, 9, 22, 11, 7, 14, 10, 95, 13, 9, 18, 6, 12, 16, 8, 140, 11, 10, 9, 13, 7' });
      calc();
    });
    calc();
  })();

  /* ---------- F/M ratio ---------- */
  /* Per kg MLSS, as in EPA Ireland, Waste Water Treatment Manuals (eq. 5.12, table 5.6) */
  var FM_ZONES = [
    { from: 0.05, to: 0.15, label: 'Extended aeration', cls: 'zone-b' },
    { from: 0.2, to: 0.5, label: 'Conventional', cls: 'zone-a' }
  ];
  setup('fm', function (card, form) {
    var q = num(form, 'q'), bod = num(form, 'bod'), v = num(form, 'vol'), mv = num(form, 'mlss');
    var range = card.querySelector('[data-range]');
    var fmt = function (x) { return round(x, 2); };
    if (q == null || bod == null || v == null || mv == null || v === 0 || mv === 0) {
      ['main', 'food', 'mass'].forEach(function (k) { out(card, k, '–'); });
      out(card, 'note', 'Fill in the fields to see your F/M ratio.');
      drawRange(range, null, FM_ZONES, 0.7, fmt);
      return;
    }
    var food = q * bod / 1000, mass = v * mv / 1000, fm = food / mass;
    out(card, 'main', round(fm, 2));
    out(card, 'food', round(food, 0) + ' kg BOD/day');
    out(card, 'mass', round(mass, 0) + ' kg');
    var note;
    if (fm < 0.05) note = 'Below the usual range. The biomass is short of food, which encourages filamentous bulking, and you may be aerating more sludge than the load needs.';
    else if (fm <= 0.15) note = 'Within the usual range for extended aeration (0.05–0.15).';
    else if (fm < 0.2) note = 'Between the usual extended aeration and conventional ranges.';
    else if (fm <= 0.5) note = 'Within the usual range for conventional activated sludge (0.2–0.5).';
    else note = 'Above the usual range. The plant has less room for shock loads from production and effluent quality can slip. Check your loading and how much sludge you are wasting.';
    out(card, 'note', note);
    drawRange(range, fm, FM_ZONES, 0.7, fmt);
  }, { q: 1800, bod: 600, vol: 2500, mlss: 4000 });

  /* ---------- Rain to runoff (inside the stormwater article) ---------- */
  document.querySelectorAll('[data-runoff]').forEach(function (box) {
    var o = box.querySelector('[data-runoff-out]');
    function calc() {
      var a = parseFloat(box.querySelector('[name="area"]').value), r = parseFloat(box.querySelector('[name="rain"]').value);
      o.textContent = isFinite(a) && isFinite(r) && a >= 0 && r >= 0 ? round(a * r / 1000, a * r / 1000 < 10 ? 1 : 0) + ' m³' : '–';
    }
    box.addEventListener('input', calc);
    calc();
  });
})();
