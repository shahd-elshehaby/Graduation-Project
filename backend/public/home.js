// Home page helpers: download each picture when it is about to be seen,
// and start every new group of cards from its first card.
(function () {
  document.documentElement.classList.add('lazy-bg');

  function load(el) {
    if (!el || !el.dataset.bg) return;
    el.style.backgroundImage = 'url("' + encodeURI(el.dataset.bg) + '")';
    el.removeAttribute('data-bg');
  }

  function whenNear(el, callback) {
    if (!('IntersectionObserver' in window)) return callback(true);
    new IntersectionObserver(function (entries) {
      callback(entries[entries.length - 1].isIntersecting);
    }, { rootMargin: '600px 0px' }).observe(el);
  }

  // A slider or a group of cards: load what is on show, plus the next and previous ones
  function deck(section, itemSelector, activeClass, ahead) {
    if (!section) return;
    const items = Array.from(section.querySelectorAll(itemSelector));
    if (!items.length) return;
    let near = false;

    function update() {
      if (!near) return;
      items.forEach(function (item, i) {
        if (!item.classList.contains(activeClass)) return;
        for (let step = -1; step <= ahead; step++) {
          const target = items[(i + step + items.length) % items.length];
          load(target.querySelector('[data-bg]'));
        }
      });
    }

    whenNear(section, function (isNear) { near = isNear; update(); });
    new MutationObserver(update).observe(section, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  document.addEventListener('DOMContentLoaded', function () {
    deck(document.getElementById('Home'), '.slide', 's--active', 1);
    deck(document.getElementById('Monuments'), '.containerr', 'active', 3);
    deck(document.getElementById('Famous'), '.sliidde', 'acttivve', 1);

    document.querySelectorAll('.ca').forEach(function (card) {
      whenNear(card, function (isNear) { if (isNear) load(card); });
    });
    ['Sunken', 'Abroad', 'Do-U-Know', 'Footer'].forEach(function (id) {
      const section = document.getElementById(id);
      if (section) whenNear(section, function (isNear) { if (isNear) section.classList.add('bg-ready'); });
    });

    // Tap a picture card to read its details, tap it again to close them
    document.querySelectorAll('.carrrdd, .card').forEach(function (card) {
      card.addEventListener('click', function () {
        const open = card.classList.contains('open');
        document.querySelectorAll('.carrrdd.open, .card.open').forEach(function (other) { other.classList.remove('open'); });
        card.classList.toggle('open', !open);
      });
    });

    [['.cd-containerr', ['prevBtn', 'nextBtn']], ['.carrdd-ccontainerr', ['PrevvBtnn', 'NextBtnn']]].forEach(function (pair) {
      const row = document.querySelector(pair[0]);
      pair[1].forEach(function (id) {
        const button = document.getElementById(id);
        if (row && button) button.addEventListener('click', function () {
          row.scrollTo({ left: 0, behavior: 'instant' });
        });
      });
    });
  });
})();
