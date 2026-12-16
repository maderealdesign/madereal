(() => {
  const dialog = document.querySelector('#preview-request');
  const form = dialog.querySelector('form');
  if (!form) return; // The private Sites build replaces the form with a notice.
  const steps = [...form.querySelectorAll('[data-step]')];
  const progress = [...form.querySelectorAll('.request-progress i')];
  const back = form.querySelector('[data-back]');
  const submit = form.querySelector('[type=submit]');
  const error = form.querySelector('.request-error');
  const confirmation = dialog.querySelector('.request-received');
  const more = form.querySelector('details');
  const live = 'https://madereal.uk';
  const business = form.elements.Business_Name;
  const email = form.elements.Contact_Detail;
  let current = 0;
  let sending = false;
  let returnTo;

  function showStep(index) {
    current = index;
    steps.forEach((step, i) => step.hidden = i !== index);
    progress.forEach((bar, i) => bar.classList.toggle('active', i <= index));
    back.hidden = !index;
    form.querySelector('#request-step').textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
    error.hidden = true;
    dialog.scrollTop = 0;
    if (dialog.open) steps[index].querySelector('h2').focus({preventScroll:true});
  }

  function openRequest(source) {
    if (dialog.open) return;
    returnTo = source?.closest('nav') ? document.querySelector('header summary') : source;
    document.querySelector('header details').open = false;
    dialog.showModal();
    if (confirmation.hidden) showStep(current);
    else confirmation.querySelector('h2').focus();
  }
  const triggers = document.querySelectorAll('a[href="#preview"]');
  for (const trigger of triggers) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    trigger.addEventListener('click', event => {
      event.preventDefault();
      openRequest(trigger);
    });
  }
  // A direct #preview link also works when shared outside the page.
  if (['#preview', '#start-preview'].includes(location.hash)) openRequest();
  addEventListener('hashchange', () => {
    if (['#preview', '#start-preview'].includes(location.hash)) openRequest();
  });
  for (const close of dialog.querySelectorAll('[data-close]')) {
    close.addEventListener('click', () => dialog.close());
  }
  dialog.addEventListener('close', () => {
    if (!confirmation.hidden) {
      confirmation.hidden = true;
      confirmation.querySelector('strong').textContent = '';
      form.hidden = false;
      showStep(0);
    }
    returnTo?.focus({preventScroll:true});
  });

  for (const choice of form.querySelectorAll('[data-choice]')) {
    choice.addEventListener('click', () => {
      const step = choice.closest('[data-step]');
      step.querySelector('input').value = choice.textContent.trim();
      for (const button of step.querySelectorAll('[data-choice]')) {
        button.setAttribute('aria-pressed', String(choice === button));
      }
      showStep(current + 1);
    });
  }
  back.addEventListener('click', () => showStep(current - 1));
  more.addEventListener('toggle', () => {
    if (dialog.open && more.open && dialog.scrollHeight > dialog.clientHeight) {
      more.scrollIntoView({block:'nearest'});
    }
  });
  email.addEventListener('input', () => email.setCustomValidity(''));

  // Only the canonical live site is connected to the business inbox.
  if (location.origin !== live) {
    const notice = document.createElement('p');
    notice.className = 'request-hint';
    const link = document.createElement('a');
    link.href = live + '/#preview';
    link.textContent = 'Open the online form';
    notice.append('Local demo only. Nothing will be sent. ', link, ' to make a real request.');
    form.before(notice);
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || current !== 2) return;
    business.value = business.value.trim();
    email.value = email.value.trim();
    if (email.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
      email.setCustomValidity('Enter your full email address, for example you@example.co.uk.');
    }
    if (!form.reportValidity()) return;
    if (!form.elements.Business_type.value || !form.elements.Main_goal.value) return showStep(0);
    if (location.origin !== live) {
      form.previousElementSibling.scrollIntoView({block:'center'});
      return;
    }
    const data = new FormData(form);
    if (data.get('website-url')) return;
    // Keep the normal MadeReal inbox search terms, with the business first.
    const name = business.value.replace(/[^\p{L}\p{N} .&’'()\-]/gu,'').slice(0,70);
    data.set('subject', 'NEW WEBSITE ENQUIRY — ' + name + ' | madereal.uk · Free homepage preview');
    for (const [key, value] of data) data.set(key, value.trim());
    // All routes use one Netlify form. Keep the brief together in its registered details field.
    const brief = ['Business: ' + data.get('Business_type'), 'Goal: ' + data.get('Main_goal')];
    if (data.get('Location')) brief.push('Area: ' + data.get('Location'));
    if (data.get('Website_or_social_page')) brief.push('Link: ' + data.get('Website_or_social_page'));
    if (data.get('Business_Details')) brief.push(data.get('Business_Details'));
    data.set('Business_Details', brief.join('\n'));
    for (const key of ['Business_type', 'Main_goal', 'Location', 'Website_or_social_page']) data.delete(key);
    data.set('Source_Page', location.pathname);
    data.set('Landing_Page', location.pathname);
    if (document.referrer) data.set('Referrer', new URL(document.referrer).origin);
    const params = new URLSearchParams(location.search);
    for (const key of ['UTM_Source','UTM_Medium','UTM_Campaign']) {
      data.set(key, (params.get(key.toLowerCase()) || '').slice(0, 180));
    }
    sending = true;
    error.hidden = true;
    submit.disabled = back.disabled = true;
    submit.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('/', {
        method:'POST', body:new URLSearchParams(data), signal:controller.signal
      });
      if (!response.ok) throw new Error('Form unavailable');
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({event:'generate_lead', form_name:'Quick Preview Lead'});
      confirmation.querySelector('strong').textContent = data.get('Contact_Detail');
      form.reset();
      more.open = false;
      form.querySelectorAll('[data-step] input[type=hidden]').forEach(el => el.value = '');
      form.querySelectorAll('[aria-pressed]').forEach(el => el.removeAttribute('aria-pressed'));
      form.hidden = true;
      confirmation.hidden = false;
      dialog.scrollTop = 0;
      if (dialog.open) confirmation.querySelector('h2').focus();
    } catch {
      error.hidden = false;
      if (dialog.open) error.scrollIntoView({block:'nearest'});
    } finally {
      clearTimeout(timer);
      sending = false;
      submit.disabled = back.disabled = false;
      submit.textContent = 'Get your preview';
    }
  });
})();
