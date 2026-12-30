(() => {
  const input = document.getElementById('contact-detail');
  if (!input) return; // Private static copies link out instead.
  const bar = input.closest('.preview-bar');
  const error = document.getElementById('contact-error');

  // Keep one autofill-friendly contact field. app.js handles validation and delivery.
  function updateContact() {
    bar.toggleAttribute('data-mobile', /^[+()\d\s.-]+$/.test(input.value.trim()));
    if (input.hasAttribute('aria-invalid')) {
      error.textContent = '';
      input.removeAttribute('aria-invalid');
      input.setAttribute('aria-describedby', 'contact-help');
    }
  }
  input.addEventListener('input', updateContact);
  window.addEventListener('pageshow', updateContact);
  input.addEventListener('invalid', event => {
    event.preventDefault();
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', 'contact-error');
    error.textContent = input.value.trim()
      ? 'Check your email address or enter your full mobile number.'
      : 'Please enter an email address or mobile number so I can reply.';
    input.focus();
  });
})();

// Draw off the main thread. The form and real examples never depend on WebGL.
(() => {
  const section = document.querySelector('.preview-request');
  if (!section || !window.WebGL2RenderingContext || !window.Worker || !window.createImageBitmap ||
      !HTMLCanvasElement.prototype.transferControlToOffscreen || navigator.connection?.saveData) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const town = section.querySelector('.preview-town');
  const control = section.querySelector('.preview-motion');
  const canvas = document.createElement('canvas');
  let worker, started = false, visible = false, ready = false, paused = false;
  const size = () => ({width:town.clientWidth, height:town.clientHeight, pixelRatio:devicePixelRatio});

  function fallback() {
    worker?.terminate();
    worker = null;
    ready = false;
    control.hidden = true;
    canvas.remove();
  }
  async function start() {
    if (started || reduced.matches || document.hidden || !visible) return;
    started = true;
    try {
      const img = town.querySelector('img');
      await img.decode();
      // Let the first paint and the interactive form take priority over the renderer.
      if (document.readyState !== 'complete') {
        await new Promise(done => window.addEventListener('load', done, {once:true}));
      }
      if ('requestIdleCallback' in window) await new Promise(done => requestIdleCallback(done, {timeout:800}));
      const image = await createImageBitmap(img,{imageOrientation:'flipY'});
      const surface = canvas.transferControlToOffscreen();
      worker = new Worker('/preview-street.js',{type:'module'});
      worker.onerror = fallback;
      worker.onmessage = ({data}) => {
        if (data !== 'ready') return fallback();
        ready = true;
        town.append(canvas);
        update();
      };
      worker.postMessage({canvas:surface, image, ...size()}, [surface,image]);
    } catch {
      fallback();
    }
  }
  function update() {
    if (!started) return start();
    if (!ready) return;
    control.hidden = canvas.hidden = reduced.matches;
    worker.postMessage({
      playing: !reduced.matches && !document.hidden && visible && !paused,
      typing: !!section.querySelector('.preview-entry:focus-within')
    });
  }
  new ResizeObserver(() => worker?.postMessage(size())).observe(town);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(town);
  section.addEventListener('pointermove', e => {
    if (ready && !paused && !reduced.matches && e.pointerType === 'mouse')
      worker.postMessage({pointer:2*e.clientX/town.clientWidth - 1});
  });
  section.addEventListener('pointerleave', () => worker?.postMessage({pointer:0}));
  section.addEventListener('focusin', update);
  section.addEventListener('focusout', update);
  control.addEventListener('click', () => {
    paused = !paused;
    control.toggleAttribute('data-paused',paused);
    control.setAttribute('aria-label',paused ? 'Play street animation' : 'Pause street animation');
    update();
  });
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
})();
