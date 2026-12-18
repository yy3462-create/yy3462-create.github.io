(() => {
  function startPlayer() {
    const film = document.getElementById('film');
    const startFilm = document.getElementById('start-film');
    // Keep the opening intact if the browser requires a gesture for sound.
    function playWithSound() {
      film.muted = false;
      film.play().catch(error => {
        if (error.name === 'NotAllowedError' && film.paused) startFilm.hidden = false;
      });
    }
    startFilm.addEventListener('click', playWithSound);
    film.addEventListener('play', () => { startFilm.hidden = true; });
    const chapters = document.querySelector('.chapters');
    const cues = Array.from(chapters.querySelectorAll('button')).reverse();
    let currentCue;
    function highlightChapter() {
      const time = film.currentTime;
      const active = cues.find(cue => Number(cue.dataset.start) <= time);
      if (active === currentCue) return;
      currentCue?.removeAttribute('aria-current');
      active?.setAttribute('aria-current', 'time');
      currentCue = active;
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    chapters.addEventListener('toggle', () => {
      if (!chapters.open) return;
      highlightChapter();
      const top = film.getBoundingClientRect().top;
      const bottom = chapters.getBoundingClientRect().bottom;
      if (bottom <= innerHeight && top >= 0) return;
      // Keep the whole player and the open chapter strip together when they fit.
      const spare = innerHeight - (bottom - top);
      const offset = spare >= 0 ? top - Math.min(12, spare / 2) : bottom - innerHeight;
      window.scrollBy({ top: offset, behavior: motion.matches ? 'instant' : 'smooth' });
    });
    for (const cue of cues) {
      cue.addEventListener('click', () => {
        film.currentTime = Number(cue.dataset.start);
        highlightChapter();
        film.play().catch(() => {});
        if (film.getBoundingClientRect().top < 0) {
          film.scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
        }
      });
    }
    film.addEventListener('timeupdate', () => {
      if (chapters.open) highlightChapter();
    });
    chapters.hidden = false;
    playWithSound();
  }

  // Direct visits and new tabs retain the standalone page and its native controls.
  if (document.getElementById('film')) {
    startPlayer();
    return;
  }
  const card = document.querySelector('#project-gallery .film-link');
  const portfolio = document.getElementById('portfolio');
  if (!card || !portfolio || location.protocol === 'file:') return;

  // Prepare only the page markup. The inert template makes no request for the movie.
  // A regular link still works on slow connections and with modifier keys.
  const filmURL = new URL(card.href);
  const homeTitle = document.title;
  const canonical = document.querySelector('link[rel="canonical"]');
  const homeURL = canonical.href;
  const template = document.createElement('template');
  fetch(document.getElementById('film-page')?.href || filmURL)
    .then(response => {
      if (!response.ok) throw new Error('Film page unavailable');
      return response.text();
    })
    .then(html => {
      template.innerHTML = html;
      const page = template.content;
      if (!page.querySelector('#film-styles') || !page.querySelector('#film')) return;

      const filmTitle = page.querySelector('title').textContent;
      let view;

      function openFilm() {
        if (view) return;
        view = document.createElement('div');
        for (const node of page.querySelectorAll('#film-theme, #film-styles, .skip-link, .site-header, main, .site-footer')) {
          view.append(document.importNode(node, true));
        }
        portfolio.hidden = true;
        portfolio.querySelector('main').removeAttribute('id');
        document.body.append(view);
        document.title = filmTitle;
        canonical.href = filmURL.href;
        window.scrollTo({ top: 0, behavior: 'instant' });
        startPlayer();
        view.querySelector('video').focus({ preventScroll: true });
      }

      function returnHome() {
        if (!view) return;
        view.querySelector('video').pause();
        view.remove();
        view = null;
        document.title = homeTitle;
        canonical.href = homeURL;
        portfolio.querySelector('main').id = 'main';
        portfolio.hidden = false;
        card.focus({ preventScroll: true });
      }

      card.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // Safari needs play() in the original click, before a new document loads.
        history.pushState(null, '', filmURL);
        openFilm();
      });
      window.addEventListener('popstate', () => {
        if (location.pathname === filmURL.pathname) openFilm();
        else returnHome();
      });
    })
    .catch(() => { /* Leave the original link in place. */ });
})();
