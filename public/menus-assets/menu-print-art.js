(() => {
  const art = document.querySelector('[data-print-art]');
  if (!art) return;
  const tent = art.querySelector('.mp-tent');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ramp = (p, start, end) => {
    const t = Math.min(1, Math.max(0, (p - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };

  // All poses are a function of scroll position. No queued transitions on reversal.
  art.renderPrint = (progress, reduced = false) => {
    const p = reduced ? 1 : progress;
    const fold = ramp(p, .51, .84);
    art.style.setProperty('--mp-paper', ramp(p, .03, .48));
    art.style.setProperty('--mp-phone', ramp(p, .12, .57));
    art.style.setProperty('--mp-dishes', ramp(p, .45, .61));
    art.style.setProperty('--mp-tent', fold);
    tent.inert = fold < .25;
  };

  const stage = art.closest('#printing[data-me-stage]');
  if (!stage) return;
  let frame = 0;
  function update() {
    frame = 0;
    const box = stage.getBoundingClientRect();
    const height = window.innerHeight;
    if (box.bottom < -height / 2 || box.top > height * 1.5) return;
    const paused = document.documentElement.dataset.menuMotionPaused === 'true';
    const distance = box.height - height;
    art.renderPrint(distance > 0 ? -box.top / distance : 1, reduce.matches || paused);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  reduce.addEventListener('change', schedule);
  new MutationObserver(schedule).observe(document.documentElement, {attributeFilter: ['data-menu-motion-paused']});
  update();
})();
