// Recorded ICOS trajectories, separate from the three hardware comparisons.
(() => {
  const root = document.querySelector('#leg-layouts');
  if (!root) return;
  const find = selector => root.querySelector(selector);
  const featured = !!root.closest('.gait-comparison');
  // Static controls shared by the home and workflow pages. No remote markup.
  root.insertAdjacentHTML('afterbegin', `
    <div class="replay-widget" role="group" aria-label="Interactive ICOS gait replay" hidden>
      <div class="layout-options" role="group" aria-label="Leg layout">
        <button type="button" data-layout="champ" aria-pressed="false">Champion</button>
        <button type="button" data-layout="inner" aria-pressed="false">Inner</button>
        <button type="button" data-layout="diag" aria-pressed="true">Diagonal</button>
        <button type="button" data-layout="side" aria-pressed="false">Same side</button>
      </div>
      <div class="replay-stage">
        <canvas class="walk-view" tabindex="0" aria-label="ICOS simulation. Drag or use arrow keys to orbit, plus and minus to zoom, Home to reset."></canvas>
        <div class="walk-metrics">
          <div class="walk-stat"><span>From start</span><output aria-label="Distance from start" aria-live="off">0.00 m</output></div>
          <div class="walk-stat path-stat"><span>Path traveled</span><output aria-label="Path traveled" aria-live="off">0.00 m</output></div>
        </div>
        <button type="button" class="route-view" aria-label="Full route" aria-pressed="false" title="Toggle full route">
          <svg viewBox="0 0 120 40" aria-hidden="true">
            <path class="path-ahead"/><path class="path-covered"/><circle r="3.5"/>
          </svg>
          <span>Full route</span>
        </button>
        <div class="orbit-tools">
          <button type="button" data-camera="out" aria-label="Zoom out" title="Zoom out">−</button>
          <button type="button" data-camera="in" aria-label="Zoom in" title="Zoom in">+</button>
          <button type="button" data-camera="reset" aria-label="Reset camera" title="Reset camera">
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v5h5M3 8a7 7 0 1 1 1 6"/></svg>
          </button>
        </div>
      </div>
      <div class="walk-controls">
        <button type="button" class="walk-toggle" aria-label="Pause simulation">
          <svg viewBox="0 0 18 18" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path class="pause-icon" d="M4 2h3.5v14H4zM10.5 2H14v14h-3.5z"/>
            <path class="play-icon" d="M4 2 16 9 4 16Z"/>
          </svg>
        </button>
        <input type="range" aria-label="Simulation time in seconds" min="0" max="20" step="0.1" value="0">
        <output class="walk-time" aria-live="off">0.0 / 20 s</output>
        <select class="walk-speed" aria-label="Playback speed">
          <option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option>
        </select>
      </div>
    </div>`);
  const widget = find('.replay-widget');
  const backup = find('.walk-backup');
  const canvas = find('.walk-view');
  function showRecording() {
    widget.hidden = true;
    backup.hidden = false;
    find('.walk-help').textContent = 'Diagonal gait in simulation.';
    find('.detail-link').hash = 'robot3';
  }

  // The rest of the portfolio needs neither the renderer nor the CAD files.
  const loader = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    loader.disconnect();
    const script = document.createElement('script');
    const library = new Promise((resolve, reject) => {
      script.onload = () => resolve(window.THREE);
      script.onerror = reject;
      script.src = './assets/icos/three.r128.min.js';
      document.head.append(script);
    });
    const data = fetch('./assets/icos/replays.json').then(response => response.json());
    Promise.all([library, data]).then(([T, data]) => init(T, data)).catch(showRecording);
  }, { rootMargin: '500px 0px' });
  loader.observe(root);

  function init(T, data) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(featured ? 0x1c2637 : 0xf4f6f4);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, 5, 40000);
    camera.up.set(0, 0, 1);
    const sky = new T.HemisphereLight(0xffffff, 0x7f8b88, featured ? .76 : .64);
    sky.position.set(0, 0, 1);
    const sun = new T.DirectionalLight(0xfff9ed, .49);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, {left: -580, right: 580, top: 580, bottom: -580, near: 80, far: 3500});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 1;
    const ground = new T.Mesh(new T.PlaneGeometry(22000, 22000),
      new T.ShadowMaterial({ color: 0x253432, opacity: .22 }));
    ground.receiveShadow = true;
    const grid = new T.GridHelper(18000, featured ? 90 : 36, featured ? 0x42536a : 0xb9cbc3, featured ? 0x283649 : 0xd6dfdb);
    grid.rotation.x = Math.PI / 2;
    grid.position.set(3000, 0, .4);
    scene.add(ground, grid, sky, sun, sun.target);

    // A narrow ground ribbon keeps the route legible at both camera scales.
    function groundTrail(points) {
      const vertices = [], indices = [];
      for (let i = 0; i < points.length; ++i) {
        const a = points[Math.max(0, i-2)], b = points[Math.min(points.length-1, i+2)];
        const normal = new T.Vector3(a.y-b.y, b.x-a.x, 0).normalize().multiplyScalar(6);
        const p = points[i];
        vertices.push(p.x + normal.x, p.y + normal.y, p.z, p.x - normal.x, p.y - normal.y, p.z);
        const k = 2*i;
        if (i) indices.push(k-2,k-1,k,k,k-1,k+1);
      }
      const strip = new T.BufferGeometry();
      strip.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      strip.setIndex(indices);
      return new T.Mesh(strip, new T.MeshBasicMaterial({color: 0x93e5d3, side: T.DoubleSide}));
    }

    // Decode the shared meshes once. Model and trajectory coordinates are in mm, Z up.
    const bytes = encoded => Uint8Array.from(atob(encoded), c => c.charCodeAt(0)).buffer;
    const geometry = new Map(), materials = new Map(), models = new Map();
    function part(name, color, transform) {
      if (!geometry.has(name)) {
        const m = data.meshes[name];
        const vertices = new Uint16Array(bytes(m.v));
        const positions = Float32Array.from(vertices, (v, i) => m.lo[i % 3] + v * m.step);
        const Index = m.wide ? Uint32Array : Uint16Array;
        const mesh = new T.BufferGeometry();
        mesh.setAttribute('position', new T.BufferAttribute(positions, 3));
        mesh.setIndex(new T.BufferAttribute(new Index(bytes(m.i)), 1));
        mesh.computeVertexNormals();
        geometry.set(name, mesh);
      }
      if (!materials.has(color)) {
        materials.set(color, new T.MeshStandardMaterial({ color, flatShading: true, roughness: .74 }));
      }
      const piece = new T.Mesh(geometry.get(name), materials.get(color));
      piece.castShadow = true;
      piece.matrixAutoUpdate = false;
      piece.matrix.set(...transform, 0, 0, 0, 1);
      return piece;
    }

    function makeModel({tree, parts, legs, walk}) {
      const torso = new T.Group();
      const r = data.rotation;
      const mount = [r[0],r[1],r[2],0, r[3],r[4],r[5],0, r[6],r[7],r[8],0];
      torso.add(part('SHELL_body', 0xd4cfc7, mount), part('SHELL_cap', 0xeee9df, mount));
      const joints = tree.map(({p, q, a}) => {
        const joint = new T.Group();
        joint.position.fromArray(p);
        joint.userData.base = new T.Quaternion(q[1], q[2], q[3], q[0]).normalize();
        joint.userData.axis = new T.Vector3().fromArray(a).normalize();
        return joint;
      });
      const parent = i => i < 0 ? torso : joints[i];
      tree.forEach((node, i) => parent(node.par).add(joints[i]));
      const colors = {'200': 0x929fa5, '201P': 0x417ac1, '201Q': 0xc56c37};
      parts.forEach(({m, b, leg, L}) => {
        const color = m.includes('HTD45H') ? 0x353b3f : m.includes('TPU') ? 0x226c65 :
          m.includes('lock_bolt') ? 0xe48b42 : colors[legs[leg]];
        parent(b).add(part(m, color, L));
      });

      const frames = new Int16Array(bytes(walk.d));
      const points = Array.from({length: walk.n}, (_, i) =>
        new T.Vector3(frames[19*i] * walk.sp, frames[19*i+1] * walk.sp, 2));
      const bounds = new T.Box3().setFromPoints(points);
      const center = bounds.getCenter(new T.Vector3());
      const size = bounds.getSize(new T.Vector3());
      const track = new T.BufferGeometry().setFromPoints(points);
      // Accumulate the measured horizontal path once. The linear distance
      // from the starting position is deliberately a separate readout.
      const lengths = new Float64Array(points.length);
      for (let i = 1; i < points.length; ++i) {
        lengths[i] = lengths[i-1] + points[i].distanceTo(points[i-1]);
      }
      const past = featured ? groundTrail(points) : new T.Line(track, new T.LineBasicMaterial({ color: 0x246456 }));
      const future = new T.Line(track.clone(), new T.LineDashedMaterial({
        color: featured ? 0x91a6bf : 0x829691, dashSize: 50, gapSize: 35
      }));
      future.computeLineDistances();
      const scale = Math.min(108 / size.x, 30 / size.y);
      const map = points.map(p => [(60 + (p.x-center.x)*scale).toFixed(2), (20 - (p.y-center.y)*scale).toFixed(2)]);
      const route = map.filter((_, i) => i % 5 === 0);
      const group = new T.Group();
      group.add(torso, future, past);
      return {group, torso, joints, walk, frames, center, size, map, route, future, past, lengths};
    }

    const buttons = [...root.querySelectorAll('[data-layout]')];
    const routeButton = find('.route-view');
    const routePath = find('.path-covered');
    const marker = find('.route-view circle');
    const distance = find('.walk-stat output');
    const traveled = find('.path-stat output');
    const time = find('.walk-time');
    const seek = find('input');
    const speed = find('.walk-speed');
    const play = find('.walk-toggle');
    const motion = document.querySelector('[data-motion-toggle]');
    const film = document.querySelector('#film-player');
    const pose = new Float64Array(19);
    const turn = new T.Quaternion();
    const focus = new T.Vector3();
    const target = new T.Vector3();
    const offset = new T.Vector3(-740, -640, 1330);
    let current, seconds = 0, fullRoute = false;
    let playing = motion.dataset.motion !== 'paused', visible = false;
    let animation = 0, last = null;
    const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
    const initialView = () => ({azimuth: -1.05, elevation: .78, zoom: 1});
    let followView = initialView(), view = followView;

    function render(dt = 0) {
      const {torso, joints, walk, frames, center, size, map, route, past, future} = current;
      // 19 values per sample: xyz, scalar-first quaternion, 12 hinge angles.
      const f = Math.min(walk.n-1, seconds*walk.hz);
      const k = Math.floor(f), next = Math.min(walk.n-1, k+1);
      for (let i = 0; i < pose.length; i++) {
        const a = frames[k*19+i], b = frames[next*19+i];
        pose[i] = (a + (b-a)*(f-k)) * (i < 3 ? walk.sp : i < 7 ? walk.sq : walk.sj);
      }
      torso.position.fromArray(pose);
      torso.quaternion.set(pose[4], pose[5], pose[6], pose[3]).normalize();
      joints.forEach((joint, i) => {
        const {base, axis} = joint.userData;
        joint.quaternion.copy(base).multiply(turn.setFromAxisAngle(axis, pose[7+i]));
      });
      past.geometry.setDrawRange(0, featured ? 6*k : k+1);
      future.visible = featured || fullRoute;
      future.geometry.setDrawRange(k, walk.n-k);
      sun.target.position.copy(torso.position);
      sun.position.copy(torso.position).add(offset);
      target.set(pose[0], pose[1], 75);
      focus.lerp(target, dt ? 1 - Math.exp(-dt/.18) : 1);
      const look = fullRoute ? center : focus;
      const {azimuth, elevation, zoom} = view;
      const radius = zoom * (fullRoute
        ? 2.33 * Math.max((size.x + 1050)/camera.aspect, size.y + 1100)
        : (featured ? 1375 : 1550) * Math.max(1, 1.52/camera.aspect));
      camera.position.set(Math.cos(azimuth)*Math.cos(elevation), Math.sin(azimuth)*Math.cos(elevation),
        Math.sin(elevation)).multiplyScalar(radius).add(look);
      camera.lookAt(look);
      renderer.render(scene, camera);

      distance.textContent = (Math.hypot(pose[0]-frames[0]*walk.sp, pose[1]-frames[1]*walk.sp)/1000).toFixed(2) + ' m';
      if (featured) {
        const {lengths} = current;
        const length = lengths[k] + (lengths[next]-lengths[k]) * (f-k);
        traveled.textContent = (length/1000).toFixed(2) + ' m';
      }
      time.textContent = seconds.toFixed(1) + ' / 20 s';
      seek.value = seconds;
      routePath.setAttribute('d', 'M' + route.slice(0, Math.floor(k/5)+1).join(' ') + ' ' + map[k]);
      marker.setAttribute('cx', map[k][0]);
      marker.setAttribute('cy', map[k][1]);
    }

    function select(button) {
      const key = button.dataset.layout;
      if (!models.has(key)) models.set(key, makeModel(data.cases[key]));
      if (current) scene.remove(current.group);
      current = models.get(key);
      scene.add(current.group);
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      find('.detail-link').hash = 'robot' + (buttons.indexOf(button) + 1);
      find('.path-ahead').setAttribute('d', 'M' + current.route.join(' '));
      render();
    }
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    }
    function tick(now) {
      animation = requestAnimationFrame(tick);
      if (last === null) last = now;
      const delta = (now-last)/1000;
      if (delta < .031) return;
      last = now;
      seconds += Math.min(.2, delta)*Number(speed.value);
      if (seconds > 20) {
        seconds = 0;
        render();
      } else render(delta);
    }
    function sync() {
      cancelAnimationFrame(animation);
      last = null;
      play.classList.toggle('paused', !playing);
      play.setAttribute('aria-label', playing ? 'Pause simulation' : 'Play simulation');
      if (visible && playing && !document.hidden && !film?.open && !widget.hidden) {
        animation = requestAnimationFrame(tick);
      }
    }
    function toggleRoute(enabled) {
      fullRoute = enabled;
      view = enabled ? { azimuth: -Math.PI/2, elevation: 1.42, zoom: 1 } : followView;
      routeButton.setAttribute('aria-pressed', String(enabled));
      routeButton.querySelector('span').textContent = enabled ? 'Follow' : 'Full route';
      render();
    }
    function reset() {
      followView = initialView();
      toggleRoute(false);
    }
    function zoom(factor) {
      view.zoom = clamp(view.zoom * factor, .45, 2.4);
      render();
    }
    function orbit(dx, dy) {
      view.azimuth -= dx * .009;
      view.elevation = clamp(view.elevation + dy * .009, .095, 1.56);
      render();
    }

    widget.hidden = false;
    select(find('[data-layout][aria-pressed="true"]'));
    resize();
    backup.hidden = true;
    find('.walk-help').textContent = featured ? 'Switch layouts or drag to rotate.' : 'Drag to rotate. Use + or − to zoom.';
    buttons.forEach(button => button.addEventListener('click', () => select(button)));
    routeButton.addEventListener('click', () => toggleRoute(!fullRoute));
    find('[data-camera="reset"]').addEventListener('click', reset);
    find('[data-camera="out"]').addEventListener('click', () => zoom(1.2));
    find('[data-camera="in"]').addEventListener('click', () => zoom(1/1.2));
    play.addEventListener('click', () => { playing = !playing; sync(); });
    seek.addEventListener('input', () => {
      playing = false;
      seconds = Number(seek.value);
      sync();
      render();
    });
    canvas.addEventListener('keydown', event => {
      const actions = {ArrowLeft: () => orbit(-16,0), ArrowRight: () => orbit(16,0),
        ArrowUp: () => orbit(0,12), ArrowDown: () => orbit(0,-12),
        '+': () => zoom(.85), '=': () => zoom(.85), '-': () => zoom(1.18), Home: reset};
      if (event.ctrlKey || event.altKey || event.metaKey || !Object.hasOwn(actions, event.key)) return;
      event.preventDefault();
      actions[event.key]();
    });
    // Do not trap page scroll when the pointer just happens to cross the scene.
    canvas.addEventListener('wheel', event => {
      if (document.activeElement !== canvas && !event.ctrlKey) return;
      event.preventDefault();
      zoom(Math.exp(clamp(event.deltaY * .002, -.25, .25)));
    }, {passive: false});
    const pointers = new Map();
    function spread() {
      const [a,b] = pointers.values();
      return Math.max(1, Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY));
    }
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, e);
    });
    canvas.addEventListener('pointermove', e => {
      const previous = pointers.get(e.pointerId);
      if (!previous) return;
      const distance = pointers.size === 2 ? spread() : 0;
      pointers.set(e.pointerId, e);
      if (distance) zoom(distance/spread());
      else if (pointers.size === 1) orbit(e.clientX-previous.clientX, e.clientY-previous.clientY);
    });
    canvas.addEventListener('lostpointercapture', e => pointers.delete(e.pointerId));
    canvas.addEventListener('webglcontextlost', () => { showRecording(); sync(); });
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    if (film) new MutationObserver(sync).observe(film, {attributes: true, attributeFilter: ['open']});
    new MutationObserver(() => {
      playing = motion.dataset.motion === 'playing';
      sync();
    }).observe(motion, {attributes: true, attributeFilter: ['data-motion']});
    sync();
  }
})();
