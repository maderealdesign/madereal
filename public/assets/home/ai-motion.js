// Stable layers. Scroll moves the objects on independent spring-damped planes.
// All content is present before enhancement and never fades away.
(() => {
  const scenes = [...document.querySelectorAll('.motion-feature')];
  if (!scenes.length || !('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 850px)');
  const states = new Map(scenes.map(el => [el, {el, position: 0, velocity: 0, near: false}]));
  let raf = 0, last = 0;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const play = scene => {
    if (reduced.matches) return;
    scene.classList.remove('is-playing');
    // Restart the decorative bounce, without hiding or replacing the objects.
    void scene.offsetWidth;
    scene.classList.add('is-playing');
  };
  function frame(now) {
    raf = 0;
    if (reduced.matches || document.hidden) { last = 0; return; }
    const dt = last ? clamp((now - last) / 16.667, .5, 2) : 1;
    last = now;
    const viewport = window.innerHeight || document.documentElement.clientHeight;
    const mobile = compact.matches;
    // Read all geometry first, then write transforms. No forced layout per object.
    const updates = [];
    let unsettled = false;
    for (const st of states.values()) {
      if (!st.near) continue;
      const rect = st.el.getBoundingClientRect();
      const target = clamp((viewport * .5 - (rect.top + rect.height / 2)) / (viewport * .63), -1, 1);
      // A physically damped spring leaves a small overshoot when the scroll stops.
      st.velocity = (st.velocity + (target - st.position) * .073 * dt) * Math.pow(.77, dt);
      st.position = clamp(st.position + st.velocity * dt, -1.22, 1.22);
      if (Math.abs(target - st.position) > .0015 || Math.abs(st.velocity) > .0015) unsettled = true;
      else { st.position = target; st.velocity = 0; }
      updates.push(st);
    }
    for (const st of updates) {
      const p = st.position, v = clamp(st.velocity * 18, -1, 1);
      const style = st.el.style;
      // Separate depths create real relative movement, while the copy stays anchored.
      style.setProperty('--mf-far', (p * (mobile ? 38 : 83)).toFixed(2) + 'px');
      style.setProperty('--mf-mid', (p * (mobile ? 12 : 32)).toFixed(2) + 'px');
      style.setProperty('--mf-near', (-p * (mobile ? 14 : 40)).toFixed(2) + 'px');
      style.setProperty('--mf-sway', ((p * (mobile ? 5 : 15)) + v * (mobile ? 3 : 8)).toFixed(2) + 'px');
      style.setProperty('--mf-tilt', ((p * (mobile ? 2.2 : 4.1)) + v * (mobile ? .7 : 1.5)).toFixed(2) + 'deg');
      style.setProperty('--mf-shadow', (p * 5 + 24).toFixed(2) + 'px');
    }
    if (unsettled) request();
    else last = 0;
  }
  function request() {
    if (!raf && !reduced.matches && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const proximity = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      const st = states.get(target); st.near = isIntersecting;
      if (!isIntersecting) { st.velocity = 0; target.classList.remove('is-playing'); }
    }
    request();
  }, {rootMargin: '30% 0px'});
  const arrival = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (isIntersecting && !target.dataset.played && !reduced.matches) {
        target.dataset.played = 'yes';
        play(target);
      }
    }
  }, {threshold: .42});
  for (const scene of scenes) {
    const replay = scene.querySelector('.mf-replay');
    replay.addEventListener('click', () => play(scene));
  }
  function reset() {
    const off = reduced.matches;
    if (raf) cancelAnimationFrame(raf);
    raf = 0; last = 0;
    for (const st of states.values()) {
      st.position = 0; st.velocity = 0; st.near = false;
      const scene = st.el;
      scene.classList.remove('is-playing');
      scene.classList.toggle('motion-enabled', !off);
      scene.querySelector('.mf-replay').hidden = off;
      for (const prop of ['--mf-far','--mf-mid','--mf-near','--mf-sway','--mf-tilt','--mf-shadow']) scene.style.removeProperty(prop);
      proximity.unobserve(scene); arrival.unobserve(scene);
      if (!off) { proximity.observe(scene); arrival.observe(scene); }
    }
    request();
  }
  reset();
  reduced.addEventListener('change', reset);
  window.addEventListener('scroll', request, {passive: true});
  window.addEventListener('resize', request, {passive: true});
  document.addEventListener('visibilitychange', () => { if (document.hidden && raf) {cancelAnimationFrame(raf);raf=0;last=0} else request(); });
})();
