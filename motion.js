(() => {
  const videos = Array.from(document.querySelectorAll('video[loop]'));
  const buttons = Array.from(document.querySelectorAll('[data-motion-toggle]'));
  if (!videos.length || !buttons.length) return;

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const player = document.querySelector('#film-player');
  const key = 'portfolio-motion';
  const visible = new Set();
  const pausedByViewer = new Set();
  let choice = null;
  try { choice = sessionStorage.getItem(key); } catch {}
  let enabled = choice === null ? !preference.matches : choice === 'play';

  function shouldPreview(video) {
    return enabled && !document.hidden && !player?.open && visible.has(video);
  }

  function sync(video) {
    if (!shouldPreview(video)) {
      video.pause();
    } else if (!pausedByViewer.has(video) && video.paused) {
      // A browser may reserve playback for an explicit gesture.
      video.play().catch(() => {});
    }
  }

  function updateButton() {
    for (const button of buttons) {
      button.textContent = enabled ? 'Pause motion' : 'Play motion';
      button.dataset.motion = enabled ? 'playing' : 'paused';
      button.hidden = false;
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.1) visible.add(video);
      else visible.delete(video);
      sync(video);
    }
  }, { threshold: [0, 0.1] });

  for (const video of videos) {
    video.muted = true;
    video.addEventListener('pause', () => {
      if (video.paused && shouldPreview(video)) {
        pausedByViewer.add(video);
      }
    });
    video.addEventListener('play', () => pausedByViewer.delete(video));
    observer.observe(video);
  }

  // Only the visible view participates in the same autoplay and pause rules as the other films.
  const views = document.querySelector('.icos-views');
  if (views) {
    const options = Array.from(views.querySelectorAll('button[aria-controls]'));
    for (const option of options) {
      option.addEventListener('click', () => {
        for (const button of options) {
          const active = button === option;
          button.setAttribute('aria-pressed', String(active));
          const clip = document.getElementById(button.getAttribute('aria-controls'));
          clip.hidden = !active;
          if (!active) {
            visible.delete(clip);
            clip.pause();
          }
        }
      });
    }
    views.hidden = false;
  }

  // The chapter markers follow the original animation, including when it
  // loops, pauses outside the viewport or seeks while motion is disabled.
  const makeup = document.querySelector('#skin-film');
  const chapters = document.querySelector('.skin-chapters');
  if (makeup && chapters) {
    const options = [...chapters.querySelectorAll('[data-start]')];
    const times = options.map(button => Number(button.dataset.start));
    function showStage() {
      options.forEach((button, i) => {
        const end = times[i+1] ?? makeup.duration;
        const active = makeup.currentTime >= times[i] && makeup.currentTime < end;
        button.setAttribute('aria-pressed', String(active));
        if (active) {
          const progress = (makeup.currentTime - times[i]) / (end - times[i]);
          button.style.setProperty('--played', progress * 100 + '%');
        }
      });
    }
    options.forEach((button, i) => button.addEventListener('click', () => {
      if (makeup.readyState === 0) {
        makeup.preload = 'auto';
        makeup.load();
      }
      makeup.currentTime = times[i];
      showStage();
      pausedByViewer.delete(makeup);
      sync(makeup);
    }));
    makeup.addEventListener('timeupdate', showStage);
    makeup.addEventListener('seeked', showStage);
    chapters.hidden = false;
  }

  function toggleMotion() {
    enabled = !enabled;
    choice = enabled ? 'play' : 'pause';
    try { sessionStorage.setItem(key, choice); } catch {}
    pausedByViewer.clear();
    videos.forEach(sync);
    updateButton();
  }
  buttons.forEach(button => button.addEventListener('click', toggleMotion));

  if (player && typeof player.showModal === 'function') {
    const film = player.querySelector('video');
    const title = player.querySelector('#film-player-title');
    const defaultTitle = title.textContent;
    for (const link of document.querySelectorAll('[data-full-film]')) {
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        title.textContent = link.dataset.title || defaultTitle;
        player.classList.toggle('portrait-film', link.hasAttribute('data-portrait'));
        player.showModal();
        videos.forEach(sync);
        film.src = link.href;
        // The native controls remain available if the browser blocks playback.
        film.play().catch(() => {});
      });
    }
    player.addEventListener('close', () => {
      film.pause();
      film.removeAttribute('src');
      film.load();
      videos.forEach(sync);
    });
  }

  preference.addEventListener('change', () => {
    if (choice !== null) return;
    enabled = !preference.matches;
    videos.forEach(sync);
    updateButton();
  });
  document.addEventListener('visibilitychange', () => videos.forEach(sync));
  updateButton();
})();
