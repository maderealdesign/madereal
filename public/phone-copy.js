// Homepage-only progressive enhancement: the original phone link still works without JS.
(() => {
  'use strict';
  const link = document.querySelector('.site-footer a[href="tel:+447396710347"]');
  if (!link || link.closest('[data-phone-copy-row]')) return;
  const number = link.getAttribute('href').slice(4).replace(/^\+44/, '0').replace(/\D/g, '');
  if (number !== '07396710347') return;
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/phone-copy.css';
  document.head.append(style);
  const copyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/></svg>';
  const checkIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
  const row = document.createElement('span');
  row.className = 'footer-phone-copy';
  row.dataset.phoneCopyRow = '';
  link.before(row);
  row.append(link);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'phone-copy-button';
  button.setAttribute('aria-label', 'Copy phone number');
  button.title = 'Copy phone number';
  button.innerHTML = copyIcon;
  button.hidden = true;
  const status = document.createElement('span');
  status.className = 'phone-copy-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');
  row.append(button, status);
  // Do not display an unstyled control if the stylesheet cannot be loaded.
  style.addEventListener('load', () => { button.hidden = false; }, {once: true});
  style.addEventListener('error', () => {
    row.before(link);
    row.remove();
    style.remove();
  }, {once: true});
  if (style.sheet) button.hidden = false;

  function legacyCopy(value) {
    const focus = document.activeElement;
    const selection = window.getSelection();
    const ranges = selection ? Array.from({length: selection.rangeCount}, (_, i) => selection.getRangeAt(i).cloneRange()) : [];
    const field = document.createElement('textarea');
    field.value = value;
    field.readOnly = true;
    field.tabIndex = -1;
    field.setAttribute('aria-hidden', 'true');
    Object.assign(field.style, {position: 'fixed', left: '-9999px', top: '0', opacity: '0'});
    document.body.append(field);
    let copied = false;
    try {
      field.focus({preventScroll: true});
      field.select();
      field.setSelectionRange(0, value.length);
      copied = document.execCommand('copy') === true;
    } catch { /* Keep the real number available for manual selection. */ }
    finally {
      field.remove();
      if (selection) {
        selection.removeAllRanges();
        ranges.forEach(range => { try { selection.addRange(range); } catch {} });
      }
      focus?.focus({preventScroll: true});
    }
    return copied;
  }

  let reset;
  button.addEventListener('click', async () => {
    if (button.disabled) return;
    clearTimeout(reset);
    const restoreFocus = document.activeElement === button;
    button.disabled = true;
    status.textContent = '';
    let copied = false;
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(number);
        copied = true;
      }
    } catch { /* Try the local selection-based fallback. */ }
    if (!copied) copied = legacyCopy(number);
    button.disabled = false;
    if (restoreFocus && document.activeElement === document.body) button.focus({preventScroll: true});
    button.classList.toggle('is-copied', copied);
    button.innerHTML = copied ? checkIcon : copyIcon;
    status.textContent = copied ? 'Copied' : 'Couldn’t copy. Select the number to copy it.';
    reset = setTimeout(() => {
      status.textContent = '';
      button.classList.remove('is-copied');
      button.innerHTML = copyIcon;
    }, copied ? 2000 : 5000);
  });
})();
