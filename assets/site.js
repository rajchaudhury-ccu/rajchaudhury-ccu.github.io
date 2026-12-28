// Videos load only when pressed.
document.addEventListener('click', function (e) {
  var a = e.target.closest('a.video');
  if (!a || a.dataset.out || location.protocol === 'file:' || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  var t = (a.getAttribute('href').match(/[?&]t=(\d+)/) || [])[1];
  var d = document.createElement('div'), f = document.createElement('iframe');
  d.className = 'video';
  f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.id + '?autoplay=1' + (t ? '&start=' + t : '');
  f.title = a.textContent.trim();
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allowFullscreen = true;
  d.appendChild(f); a.replaceWith(d); f.focus();
});
// Search: forgiving about spellings (Raag/Raga, Bihag/Behaag, Komma/Koma).
(function () {
  var out = document.getElementById('results');
  if (!out) return;
  function key(s) {
    return s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]+/g, '').replace(/\braa?ga?\b/g, ' ')
      .replace(/ee|ey/g, 'i').replace(/oo/g, 'u').replace(/e/g, 'i').replace(/o/g, 'a').replace(/w/g, 'v')
      .replace(/([bcdgjkpst])h/g, '$1').replace(/(.)\1+/g, '$1').replace(/\s+/g, ' ').trim();
  }
  var q = new URLSearchParams(location.search).get('q') || '';
  document.getElementById('page-q').value = q;
  if (!q.trim()) return;
  var words = key(q).split(' ').filter(Boolean), allRagas = !words.length && /ra+ga?/i.test(q);
  var all = JSON.parse(document.getElementById('search-data').textContent);
  var hits = allRagas ? all.filter(function (d) { return d.k === 'raga'; }).map(function (d) { return { d: d, s: 1 }; }) : words.length ? all.map(function (d) {
    var t = key(d.t + ' ' + d.a), x = t + ' ' + key(d.x);
    var s = words.every(function (w) { return t.indexOf(w) > -1; }) ? 2 : words.every(function (w) { return x.indexOf(w) > -1; }) ? 1 : 0;
    return { d: d, s: s };
  }).filter(function (h) { return h.s; }).sort(function (a, b) { return b.s - a.s || a.d.t.localeCompare(b.d.t); }) : [];
  var p = document.createElement('p');
  p.textContent = hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') + ' for “' + q + '”' : 'Nothing found for “' + q + '”. Try a shorter part of the name.';
  out.appendChild(p);
  var ul = document.createElement('ul'); ul.className = 'resources';
  hits.forEach(function (h) {
    var li = document.createElement('li'), a = document.createElement('a');
    a.href = h.d.u; a.textContent = h.d.t; li.appendChild(a);
    if (h.d.k) li.appendChild(document.createTextNode(' (' + h.d.k + ')'));
    ul.appendChild(li);
  });
  if (hits.length) out.appendChild(ul);
})();
// Photos open large, with Previous and Next (arrow keys work too).
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('ul.album:not(.covers) a'));
  if (!links.length || !window.HTMLDialogElement) return;
  var d = document.createElement('dialog'), at = 0;
  d.className = 'viewer'; d.setAttribute('aria-label', 'Photo viewer');
  d.innerHTML = '<div class="bar"><span class="count" aria-live="polite"></span><button type="button" data-go="-1">Previous</button><button type="button" data-go="1">Next</button><button type="button" data-close>Close</button></div><img alt=""><p class="cap"></p>';
  document.body.appendChild(d);
  var img = d.querySelector('img');
  function show(i) {
    at = (i + links.length) % links.length;
    var a = links[at], c = a.parentNode.querySelector('p');
    img.src = a.href; img.alt = a.querySelector('img').alt;
    d.querySelector('.cap').textContent = c ? c.textContent : '';
    d.querySelector('.count').textContent = (at + 1) + ' of ' + links.length;
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); show(i); d.showModal();
    });
  });
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.go) show(at + Number(b.dataset.go)); else d.close();
  });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(at - 1); else if (e.key === 'ArrowRight') show(at + 1);
  });
  d.addEventListener('close', function () { links[at].focus(); });
})();
