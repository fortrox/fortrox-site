// Petit script du site : choix de langue retenu, vidéo chargée au clic, galerie agrandie, recherche et tri du wiki. Aucun cookie, aucune mesure d'audience.
(function () {
  'use strict';
  var tous = function (s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); };

  tous('[data-langue]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('fortrox-langue', a.dataset.langue); } catch (e) {} });
  });

  tous('[data-youtube]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe'), d = document.createElement('div');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.dataset.youtube) + '?autoplay=1';
      f.allow = 'autoplay; encrypted-media; fullscreen'; f.title = 'FORTROX';
      d.className = 'video'; d.appendChild(f); b.replaceWith(d);
    });
  });

  var loupe = document.getElementById('loupe');
  if (loupe && loupe.showModal) {
    var liens = tous('[data-grand]'), rang = 0;
    var montrer = function (i) {
      rang = (i + liens.length) % liens.length;
      var im = loupe.querySelector('img'), alt = liens[rang].querySelector('img').alt;
      im.src = liens[rang].getAttribute('href'); im.alt = alt; loupe.querySelector('p').textContent = alt;
    };
    liens.forEach(function (a, i) { a.addEventListener('click', function (ev) { ev.preventDefault(); montrer(i); loupe.showModal(); }); });
    tous('[data-pas]', loupe).forEach(function (b) { b.addEventListener('click', function () { montrer(rang + Number(b.dataset.pas)); }); });
    loupe.querySelector('[data-fermer]').addEventListener('click', function () { loupe.close(); });
    loupe.addEventListener('click', function (ev) { if (ev.target === loupe) loupe.close(); });
    loupe.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft') montrer(rang - 1); if (ev.key === 'ArrowRight') montrer(rang + 1); });
  }

  var cherche = document.getElementById('cherche');
  if (cherche) {
    var sansAccent = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
    cherche.addEventListener('input', function () {
      var q = sansAccent(cherche.value.trim()), vus = 0;
      tous('[data-nom]').forEach(function (x) { x.hidden = sansAccent(x.dataset.nom).indexOf(q) < 0; if (!x.hidden) vus++; });
      document.getElementById('aucun').hidden = vus > 0;
    });
    tous('.fiches table').forEach(function (table) {
      tous('thead th', table).forEach(function (th, col) {
        var b = th.querySelector('button'); if (!b) return;
        b.addEventListener('click', function () {
          var sens = th.getAttribute('aria-sort') === 'ascending' ? -1 : 1;
          tous('thead th', table).forEach(function (x) { x.removeAttribute('aria-sort'); });
          th.setAttribute('aria-sort', sens > 0 ? 'ascending' : 'descending');
          var corps = table.tBodies[0];
          tous('tr', corps).sort(function (x, y) {
            var a = x.children[col].dataset.tri, c = y.children[col].dataset.tri;
            return sens * (col ? Number(a) - Number(c) : a.localeCompare(c));
          }).forEach(function (tr) { corps.appendChild(tr); });
        });
      });
    });
  }
})();
