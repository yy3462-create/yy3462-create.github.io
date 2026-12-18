// A case changes the evidence. The five positions stay fixed for comparison.
(() => {
  const map = document.querySelector('.design-map');
  if (!map) return;
  const modes = document.querySelector('.map-modes');
  const controls = map.querySelector('.step-controls');
  const stations = [...map.querySelectorAll('[data-step]')];
  const steps = stations.map(button => button.dataset.step);
  const examples = {
    overview: {
      labels: { brief: 'Form & constraints', out: 'Propose', in: 'Challenge', sim: 'MuJoCo', test: 'Simulate & score', choose: 'What to print', build: 'Physical prototype' },
      brief: ['Setting the brief', 'I share art and furniture references, refine the sketches with both models and set limits on parts and cost.'],
      debate: ['Model debate', 'GPT proposes a part. Claude looks for ways it could fail. I decide what to revise and what to test.'],
      simulation: ['Testing in simulation', 'MuJoCo scores each candidate. GPT and Claude use the results to revise the CAD and try another run.'],
      choose: ['My decision', 'I weigh the simulated motion against the form I want and the parts I can actually build. I choose what to print.'],
      build: ['Physical feedback', 'GPT and Claude prepare print files and assembly guides. If a part fails, I send back a photo and one line of feedback.']
    },
    droplet: {
      labels: { brief: 'Eight servos', out: '7 flagged', in: 'All match', sim: 'MuJoCo', test: '132 runs each', choose: 'Two legs', build: 'Bench test' },
      brief: ['Droplet · Brief', 'I wanted a slender robot. How many legs could I give it with eight servos?', '#droplet', 'Sketches'],
      debate: ['Droplet · File review', 'In a separate file check, Claude reported a match. GPT flagged seven files. After 43 rounds I had a test plan.', '#file-review', 'Timeline'],
      simulation: ['Droplet · Gaits', 'I compared two, three and four legs over 132 simulated walks per design.', '#gait-comparison', 'Compare gaits'],
      choose: ['Droplet · My decision', 'Two legs gave me four powered joints per leg and the slender profile I wanted.', '#gait-comparison', 'See the gait'],
      build: ['Droplet · Bench test', 'I checked the joint by hand. Our team then supported the torso as the robot stepped in place.', '#bench-test', 'Bench video']
    },
    icos: {
      labels: { brief: 'One dock, 20 faces', out: 'Steel pin', in: 'Loose part', sim: 'CAD check', test: 'Bolt travel', choose: 'Two spring bolts', build: 'A stuck bolt' },
      brief: ['ICOS · Brief', 'I wanted to move a leg to any of the shell’s twenty faces without printing another body.', '#icos-builds', 'See ICOS'],
      debate: ['ICOS · Pin review', 'GPT proposed a steel pin. Claude pointed out how easily it could get lost. I chose two printed spring bolts.', '#lock-review', 'See the lock'],
      simulation: ['ICOS · CAD check', 'I watched the bolts slide into place in the CAD animation before printing the mount.', '#lock-review', 'Bolt motion'],
      choose: ['ICOS · My decision', 'I chose the two-bolt design because the locking parts stay with the leg during swaps.', '#design-revisions', 'Five revisions'],
      build: ['ICOS · First print', 'A bolt stuck. I sent a photo and a note. The matching CAD view showed the bolts were reversed.', '#bolt-test', 'Photo and CAD']
    }
  };

  const labels = [...map.querySelectorAll('[data-label]')];
  const heading = map.querySelector('#map-reading strong');
  const copy = map.querySelector('#map-reading p');
  const readout = map.querySelector('.readout');
  let current = 'overview';

  function select(step) {
    map.dataset.stage = step;
    for (const button of stations) {
      button.setAttribute('aria-pressed', String(button.dataset.step === step));
    }
    const [title, text, target, caption] = examples[current][step];
    heading.textContent = title;
    copy.textContent = text;
    if (target) {
      const link = document.createElement('a');
      link.href = target;
      link.textContent = caption + ' ↓';
      copy.append(' ', link);
    }
    readout.textContent = '0' + (steps.indexOf(step) + 1) + ' / 0' + steps.length;
  }

  for (const button of modes.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      current = button.dataset.case;
      for (const mode of modes.querySelectorAll('button')) {
        mode.setAttribute('aria-pressed', String(mode === button));
      }
      map.dataset.case = current;
      for (const label of labels) {
        label.textContent = examples[current].labels[label.dataset.label];
      }
      select(map.dataset.stage);
    });
  }
  for (const button of stations) {
    button.addEventListener('click', () => select(button.dataset.step));
  }
  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      const next = steps.indexOf(map.dataset.stage) + Number(button.dataset.direction);
      select(steps[(next + steps.length) % steps.length]);
    });
  }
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
  select(map.dataset.stage);
  modes.hidden = controls.hidden = false;
})();
