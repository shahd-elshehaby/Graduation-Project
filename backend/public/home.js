// Home page helpers: download each picture when it is about to be seen,
// and start every new group of cards from its first card.
(function () {
  document.documentElement.classList.add('lazy-bg');

  function load(el) {
    if (!el || !el.dataset.bg) return;
    el.style.backgroundImage = 'url("' + encodeURI(el.dataset.bg) + '")';
    if (el.classList.contains('photoo')) keepShape(el, encodeURI(el.dataset.bg));
    el.removeAttribute('data-bg');
  }

  // Phones: the frame of a king's picture takes the shape of the picture, so nothing is cut
  function keepShape(el, url) {
    const picture = new Image();
    picture.onload = function () { el.style.setProperty('--ratio', picture.naturalWidth / picture.naturalHeight); };
    picture.src = url;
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

    const logoutLink = document.getElementById('logoutLink');
    if (logoutLink) logoutLink.addEventListener('click', function (e) {
      e.preventDefault();
      fetch('/api/auth/logout', { method: 'POST' })
        .then(function (res) {
          if (!res.ok) throw new Error('Log out failed');
          localStorage.removeItem('token');
          window.location.replace('/');
        })
        .catch(function () { alert('Could not log out. Please try again.'); });
    });

    // Translation: the signs appear while the visitor writes, each one above its letter
    const nameInput = document.getElementById('tr-input');
    const signs = document.getElementById('tr-signs');
    const copySigns = document.getElementById('copySigns');
    function showSigns() {
      const letters = Array.from(nameInput.value).filter(function (c) { return hieroglyphMap[c] || c === ' '; });
      const empty = !letters.some(function (c) { return c !== ' '; });
      const shown = empty ? Array.from('Pharaoh') : letters;
      signs.replaceChildren();
      signs.classList.toggle('is-example', empty);
      shown.join('').trim().split(/ +/).forEach(function (word) {
        const cartouche = document.createElement('div');
        cartouche.className = 'tr-cartouche';
        Array.from(word).forEach(function (letter) {
          const sign = document.createElement('span');
          const glyph = document.createElement('b');
          const latin = document.createElement('small');
          glyph.textContent = hieroglyphMap[letter];
          latin.textContent = letter.toUpperCase();
          sign.append(glyph, latin);
          cartouche.append(sign);
        });
        signs.append(cartouche);
      });
      copySigns.disabled = empty;
      copySigns.textContent = 'Copy';
    }
    if (nameInput && signs && copySigns) {
      nameInput.addEventListener('input', showSigns);
      document.querySelectorAll('.tr-examples button').forEach(function (button) {
        button.addEventListener('click', function () { nameInput.value = button.textContent; showSigns(); });
      });
      copySigns.addEventListener('click', function () {
        const text = Array.from(signs.querySelectorAll('.tr-cartouche')).map(function (word) {
          return Array.from(word.querySelectorAll('b')).map(function (b) { return b.textContent; }).join('');
        }).join(' ');
        navigator.clipboard.writeText(text)
          .then(function () { copySigns.textContent = 'Copied'; })
          .catch(function () { copySigns.textContent = 'Could not copy'; });
      });
      // If the page's own script stopped early (the emoji library did not load), the rest below must still work
      try { showSigns(); } catch (err) { console.error(err); }
    }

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
