(() => {
  const header = document.querySelector('.mr-header');
  const menu = header.querySelector('details');
  const button = menu.querySelector('summary');
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; button.focus(); }
  });
  header.addEventListener('focusin', () => header.classList.remove('hide'));
  header.addEventListener('click', e => {
    if (e.defaultPrevented || !e.target.closest('a[href="#start-preview"]') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // Let the anchor scroll to the form heading, then focus the first real field.
    requestAnimationFrame(() => document.querySelector('#start-preview input[required]')?.focus({preventScroll:true}));
  });
  header.addEventListener('focusout', e => {
    if (!header.contains(e.relatedTarget)) menu.open = false;
  });
  let last = scrollY;
  function update() {
    const y = Math.max(0, scrollY);
    if (Math.abs(y - last) > 3 || y < 80) {
      header.classList.toggle('hide', !menu.open && y > last && y > 110 && !header.matches(':focus-within'));
      last = y;
    }
    header.classList.toggle('compact', y > innerHeight * .7);
  }
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  update();
})();
