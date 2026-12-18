// The review captions paraphrase the design notes. Each beat points to the
// corresponding drawing element and, where available, the original study.
(() => {
  const map = document.querySelector('.design-map');
  if (!map) return;

  const stories = {
    icos: {
      labels: { brief: 'One dock, 20 faces', out: 'Steel pin', in: 'Loose part', sim: 'CAD check', test: 'Bolt travel', choose: 'Two spring bolts', build: 'A stuck bolt' },
      beats: [
        ['brief', 'My brief', 'I wanted one leg mount that could fit any of the 20 faces on the ICOS shell.', 'icos-builds', 'See ICOS'],
        ['gpt', 'GPT proposes', 'A steel pin could lock the leg to the shell. Pull the pin to move the leg.', 'lock-review', 'Pin review'],
        ['claude', 'Claude challenges', 'Every swap leaves a loose pin. What happens if it gets lost?', 'lock-review', 'See the lock'],
        ['choose', 'My decision', 'I chose two printed spring bolts. Both stay attached to the leg during a swap.', 'icos-leg-dock', 'See the bolts'],
        ['simulation', 'CAD check', 'Before printing, I checked how the bolts slide into the shell as the leg seats.', 'lock-review', 'Bolt motion'],
        ['build', 'First print', 'One bolt stuck. I sent a close-up and one line of feedback.', 'bolt-test', 'See the photo'],
        ['feedback', 'Back to CAD', 'The matching CAD view revealed the problem. The left and right bolts were reversed.', 'bolt-test', 'Compare views']
      ]
    },
    droplet: {
      labels: { brief: 'Eight servos', out: '7 flagged', in: 'All match', sim: 'MuJoCo', test: '132 runs each', choose: 'Two legs', build: 'Bench test' },
      beats: [
        ['brief', 'My brief', 'I wanted a slim walking robot. How many legs could I drive with eight servos?', 'droplet-sketches', 'Sketches'],
        ['simulation', 'Gait trials', 'I ran 132 MuJoCo simulations per layout to compare four, three and two legs.', 'gait-comparison', 'Compare gaits'],
        ['choose', 'My decision', 'I chose two legs. That gave me four powered joints per leg and the silhouette I wanted.', 'selected-gait', 'See the gait'],
        ['shape', 'The shell', 'I turned the drop on its side. Its point became a tail, with room for a camera at the rounded end.', 'droplet-sketches', 'See the turn'],
        ['claude', 'Claude checks', 'Before assembly I asked the models to cross-check the build files. Claude reported a match.', 'file-review', 'Timeline'],
        ['gpt', 'GPT challenges', 'GPT flagged seven files that still differed. I asked Claude to check again.', 'file-review', 'Timeline'],
        ['review', 'My review', 'After 43 rounds, I had a list of what to keep, what to change and what to test.', 'file-review', 'Review notes'],
        ['build', 'Bench test', 'I checked a printed joint by hand. Our team supported the torso as the robot stepped in place.', 'bench-test', 'Bench video']
      ]
    },
    overview: {
      labels: { brief: 'Form & constraints', out: 'Propose', in: 'Challenge', sim: 'MuJoCo', test: 'Simulate & score', choose: 'What to print', build: 'Physical prototype' },
      beats: [
        ['brief', 'My brief', 'I share visual references and set the limits on motors, parts and cost.'],
        ['gpt', 'GPT proposes', 'GPT develops a design around those constraints and proposes how the parts could fit together.'],
        ['claude', 'Claude challenges', 'Claude checks the proposal for failure points. I send the objections back for revision.'],
        ['simulation', 'Simulation', 'MuJoCo scores the simulated walks. Both models use the results to revise the design.'],
        ['choose', 'My decision', 'I weigh the motion, the silhouette and what I can build. I decide what to print.'],
        ['build', 'Build and test', 'The models prepare print files and assembly guides. I build the robot and test the moving parts.'],
        ['feedback', 'Back to CAD', 'When something sticks, I send a photo and a short note back for another review.']
      ]
    }
  };

  const modes = document.querySelector('.map-modes');
  const controls = map.querySelector('.step-controls');
  const playButton = controls.querySelector('.play-story');
  const motion = document.querySelector('[data-motion-toggle]');
  const film = document.querySelector('#film-player');
  const stations = [...map.querySelectorAll('[data-step]')];
  const reading = map.querySelector('#map-reading');
  const heading = reading.querySelector('strong');
  const copy = reading.querySelector('p');
  const readout = controls.querySelector('.readout');
  const track = map.querySelector('.beat-track');
  const stationFor = beat => ({gpt: 'debate', claude: 'debate', review: 'choose', shape: 'brief', feedback: 'build'}[beat] || beat);

  // Keep the underlying routes visible throughout the moving highlight.
  for (const path of map.querySelectorAll('.routes [data-wire]')) {
    const trace = path.cloneNode(false);
    trace.setAttribute('class', 'signal');
    trace.setAttribute('pathLength', '1');
    path.after(trace);
  }

  let current = 'icos';
  let position = 0;
  let playAll = true;
  let autoplay = motion.dataset.motion === 'playing';
  let visible = false;
  let hoveringLink = false;
  let progress;

  function syncPlayback() {
    const playing = autoplay && visible && !document.hidden && !film?.open &&
      !hoveringLink && !reading.contains(document.activeElement);
    map.dataset.running = String(playing);
    reading.setAttribute('aria-live', autoplay ? 'off' : 'polite');
    playButton.setAttribute('aria-label', autoplay ? 'Pause walkthrough' : 'Play walkthrough');
    playButton.title = playButton.getAttribute('aria-label');
    playButton.classList.toggle('paused', !autoplay);
    if (playing) progress.play();
    else progress.pause();
  }

  function show(index) {
    const {beats} = stories[current];
    position = (index + beats.length) % beats.length;
    const [beat, title, text, target, caption] = beats[position];
    const stage = stationFor(beat);
    map.dataset.stage = stage;
    map.dataset.beat = beat;
    for (const button of stations) {
      button.setAttribute('aria-pressed', String(button.dataset.step === stage));
    }
    for (const wire of map.querySelectorAll('[data-wire]')) {
      wire.classList.toggle('active', wire.dataset.wire === beat ||
        (beat === 'simulation' && wire.dataset.wire === 'result'));
    }
    heading.textContent = title;
    copy.textContent = text;
    if (target) {
      const link = document.createElement('a');
      link.href = '#' + target;
      link.textContent = caption + ' ↓';
      link.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') { hoveringLink = true; syncPlayback(); }
      });
      link.addEventListener('pointerleave', () => { hoveringLink = false; syncPlayback(); });
      copy.append(' ', link);
    }
    hoveringLink = false;
    readout.textContent = String(position + 1).padStart(2, '0') + ' / ' + String(beats.length).padStart(2, '0');

    // A single browser animation is both the visible timer and the playback clock.
    progress?.cancel();
    const segments = Array.from({length: beats.length}, (_, i) => {
      const segment = document.createElement('span');
      if (i < position) segment.className = 'complete';
      return segment;
    });
    track.replaceChildren(...segments);
    const fill = segments[position].appendChild(document.createElement('i'));
    progress = fill.animate([{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}], {
      duration: Math.max(3700, text.split(' ').length * 240 + 500), fill: 'forwards'
    });
    progress.onfinish = event => {
      if (event.target !== progress) return;
      if (playAll && position === beats.length - 1) {
        const order = Object.keys(stories);
        changeCase(order[(order.indexOf(current) + 1) % order.length]);
      } else show(position + 1);
    };
    syncPlayback();
  }

  function changeCase(name) {
    current = name;
    map.dataset.case = current;
    for (const button of modes.querySelectorAll('[data-case]')) {
      button.setAttribute('aria-pressed', String(button.dataset.case === name));
    }
    for (const label of map.querySelectorAll('[data-label]')) {
      label.textContent = stories[name].labels[label.dataset.label];
    }
    show(0);
  }

  // Manual inspection holds the selected beat until the viewer presses play.
  function inspect(index) {
    autoplay = false;
    playAll = false;
    reading.setAttribute('aria-live', 'polite');
    show(index);
  }
  for (const button of modes.querySelectorAll('[data-case]')) {
    button.addEventListener('click', () => {
      playAll = false;
      changeCase(button.dataset.case);
    });
  }
  for (const button of stations) {
    button.addEventListener('click', e => {
      const beats = stories[current].beats;
      const speaker = e.target.closest('.model');
      const matches = ([beat]) => speaker ? speaker.classList.contains(beat) : stationFor(beat) === button.dataset.step;
      const next = beats.findIndex((beat, i) => i > position && matches(beat));
      inspect(next >= 0 ? next : beats.findIndex(matches));
    });
  }
  for (const button of controls.querySelectorAll('[data-direction]')) {
    button.addEventListener('click', () => inspect(position + Number(button.dataset.direction)));
  }
  playButton.addEventListener('click', () => { autoplay = !autoplay; syncPlayback(); });
  for (const group of [modes, map.querySelector('.drawing')]) {
    group.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      const items = [...group.querySelectorAll('button')];
      const i = items.indexOf(event.target);
      if (i === -1) return;
      event.preventDefault();
      const next = items[(i + (event.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length];
      next.focus();
      next.click();
    });
  }

  changeCase(current);
  modes.hidden = controls.hidden = false;
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .45;
    syncPlayback();
  }, {threshold: .45}).observe(map);
  document.addEventListener('visibilitychange', syncPlayback);
  reading.addEventListener('focusin', syncPlayback);
  reading.addEventListener('focusout', () => queueMicrotask(syncPlayback));
  if (film) new MutationObserver(syncPlayback).observe(film, {attributes: true, attributeFilter: ['open']});
  new MutationObserver(() => {
    autoplay = motion.dataset.motion === 'playing';
    syncPlayback();
  }).observe(motion, {attributes: true, attributeFilter: ['data-motion']});
})();
