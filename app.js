(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var el = function (tag, props, children) {
    var n = Object.assign(document.createElement(tag), props || {});
    (children || []).forEach(function (c) { n.append(c); });
    return n;
  };

  /* Les fiches HTML sont la seule source : tableau, filtres et formulaire en découlent. */
  var models = $$('.card').map(function (card) {
    var m = { card: card, nom: card.dataset.nom, ville: card.dataset.ville, age: card.dataset.age, url: $('.book', card).href };
    $$('dl div', card).forEach(function (d) { m[$('dt', d).textContent] = $('dd', d).textContent.replace(/ (cm|kg)$/, ''); });
    return m;
  });

  $$('.ph img').forEach(function (img) {
    var ko = function () { img.parentNode.classList.add('ko'); img.remove(); };
    if (img.complete && !img.naturalWidth && img.loading !== 'lazy') ko();
    else img.addEventListener('error', ko);
  });

  /* Sélection, conservée pendant la visite */
  var KEY = 'ar-selection';
  var chosen = [];
  try {
    chosen = JSON.parse(sessionStorage.getItem(KEY) || '[]').filter(function (n) {
      return models.some(function (m) { return m.nom === n; });
    });
  } catch (e) { chosen = []; }

  function pickButton(m) {
    var b = el('button', { type: 'button', className: 'pick' });
    b.dataset.pick = m.nom;
    b.setAttribute('aria-label', 'Ajouter ' + m.nom + ' à la demande');
    return b;
  }
  models.forEach(function (m) { $('.book', m.card).after(pickButton(m)); });

  var input = $('#souhait');
  var choix = $('#choix');
  var chips = el('div', { className: 'chips' }, models.map(function (m) {
    var b = el('button', { type: 'button', textContent: m.nom });
    b.dataset.pick = m.nom;
    return b;
  }));
  var old = $('label', choix);
  var lbl = el('span', { className: 'lbl', id: 'l-choix' }, Array.from(old.childNodes));
  old.replaceWith(lbl);
  input.type = 'hidden';
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-labelledby', 'l-choix');
  choix.append(chips);

  /* Tableau */
  var cols = ['Taille', 'Poids', 'Poitrine', 'Tour de taille', 'Hanches', 'Pointure', 'Confection', 'Yeux', 'Cheveux'];
  var wrap = $('.tablewrap');
  var head = el('tr', {}, ['Prénom', 'Ville', 'Âge'].concat(cols, 'Choisir').map(function (t) {
    return el('th', { scope: 'col', textContent: t });
  }));
  wrap.append(el('table', {}, [el('thead', {}, [head]), el('tbody', {}, models.map(function (m) {
    var a = el('a', { href: m.url, target: '_blank', rel: 'noopener', textContent: m.nom });
    m.row = el('tr', {}, [el('th', { scope: 'row' }, [a])].concat(
      [m.ville, m.age].concat(cols.map(function (c) { return m[c]; })).map(function (v) { return el('td', { textContent: v || '–' }); }),
      el('td', {}, [pickButton(m)])
    ));
    return m.row;
  }))]));

  var bar = $('.pickbar');
  var inBooking = false;
  function showBar() {
    bar.hidden = !chosen.length || inBooking;
    document.body.style.paddingBottom = bar.hidden ? '' : bar.offsetHeight + 'px';
  }
  function paint() {
    $$('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(chosen.includes(b.dataset.pick))); });
    input.value = chosen.join(', ') || 'Pas de préférence';
    $('p', bar).textContent = chosen.join(', ');
    try { sessionStorage.setItem(KEY, JSON.stringify(chosen)); } catch (e) { /* stockage indisponible */ }
    showBar();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-pick]');
    if (!b) return;
    var n = b.dataset.pick;
    chosen = chosen.includes(n) ? chosen.filter(function (x) { return x !== n; }) : chosen.concat(n);
    paint();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { inBooking = e[e.length - 1].isIntersecting; showBar(); }, { rootMargin: '0px 0px -25% 0px' }).observe($('#booking'));
  }

  /* Filtres et affichage */
  var smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function change(fn) {
    if (smooth && document.startViewTransition) document.startViewTransition(fn).ready.catch(function () { /* remplacée par la suivante */ });
    else fn();
  }
  var selects = { Cheveux: $('#f-cheveux'), Yeux: $('#f-yeux'), Confection: $('#f-confection') };
  Object.keys(selects).forEach(function (k) {
    Array.from(new Set(models.map(function (m) { return m[k]; }).filter(Boolean))).sort().forEach(function (v) {
      selects[k].append(el('option', { value: v, textContent: v }));
    });
  });
  var taille = $('#f-taille');
  var reset = $('.reset');
  var view = 'portraits';
  function render() {
    var n = 0;
    models.forEach(function (m) {
      var ok = (!taille.value || Number(m.Taille) >= Number(taille.value)) &&
        Object.keys(selects).every(function (k) { return !selects[k].value || m[k] === selects[k].value; });
      m.card.hidden = m.row.hidden = !ok;
      if (ok) n++;
    });
    reset.hidden = !$$('.filters select').some(function (s) { return s.value; });
    $('.empty').hidden = n > 0;
    $('.wall').hidden = view !== 'portraits';
    wrap.hidden = view !== 'tableau' || !n;
    $('#count').textContent = n + (n > 1 ? ' mannequins affichées' : ' mannequin affichée');
  }
  $('.filters').addEventListener('change', function () { change(render); });
  reset.addEventListener('click', function () {
    $$('.filters select').forEach(function (s) { s.value = ''; });
    change(render);
    taille.focus();
  });
  $$('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () {
      view = b.dataset.view;
      $$('[data-view]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      change(render);
    });
  });
  $('.tools').hidden = $('.hint').hidden = false;
  render();
  paint();

  /* Formulaire */
  var form = $('#form');
  var status = $('#status');
  form.noValidate = true;
  function check(f) {
    var bad = !f.value.trim() || !f.validity.valid;
    var id = f.id + '-err';
    var msg = document.getElementById(id);
    if (bad && !msg) f.after(el('p', { className: 'msg', id: id, textContent: f.dataset.erreur }));
    if (!bad && msg) msg.remove();
    if (bad) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', id); }
    else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); }
    return !bad;
  }
  var required = $$('[required]', form);
  required.forEach(function (f) {
    f.addEventListener('input', function () { if (f.hasAttribute('aria-invalid')) check(f); });
  });
  function mailto(data) {
    var lines = [];
    data.forEach(function (v, k) { if (k[0] !== '_' && v) lines.push(k + ' : ' + v); });
    return 'mailto:contact@ar-mgmt.fr?subject=' + encodeURIComponent('Demande de booking') + '&body=' + encodeURIComponent(lines.join('\r\n'));
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    status.className = '';
    status.textContent = '';
    var wrong = required.filter(function (f) { return !check(f); });
    if (wrong.length) { wrong[0].focus(); return; }
    var btn = $('button[type=submit]', form);
    var data = new FormData(form);
    var stop = new AbortController();
    var timer = setTimeout(function () { stop.abort(); }, 20000);
    btn.disabled = true;
    btn.textContent = 'Envoi en cours…';
    fetch('https://formsubmit.co/ajax/contact@ar-mgmt.fr', { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: stop.signal })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === 'false') throw new Error('envoi'); }); })
      .then(function () {
        form.reset();
        chosen = [];
        paint();
        status.textContent = 'Demande envoyée. Réponse sous 24 h en semaine.';
        status.className = 'ok';
      })
      .catch(function () {
        status.append('L\'envoi n\'a pas pu être confirmé. ', el('a', { href: mailto(data), textContent: 'Envoyer la même demande par e-mail' }), '.');
        status.className = 'err';
      })
      .then(function () {
        clearTimeout(timer);
        btn.disabled = false;
        btn.textContent = 'Envoyer la demande';
        status.focus();
      });
  });
})();
