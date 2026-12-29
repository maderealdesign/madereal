// Progressive enhancement for MadeReal's own pages, not embedded previews.
(async () => {
  const context = document.modelContext ?? navigator.modelContext;
  if (window.top !== window) return;
  // Opt-in rehearsal on the real origin. Block submission before showing any sample data.
  const demo = location.pathname === '/free-preview/' && new URLSearchParams(location.search).get('demo') === 'webmcp';
  let runDemo;
  if (demo) {
    const form = document.querySelector('.preview-request form');
    if (!form) return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    const button = form.querySelector('[type=submit]');
    button.hidden = true;
    button.style.display = 'none';
    form.querySelector('h2').textContent = 'Test mode · sending is off';
    form.querySelector('.fine').innerHTML = '<a href="/free-preview/">Leave test mode</a>';
    const status = form.querySelector('.form-status');
    status.textContent = 'WebMCP unavailable. Try the latest desktop Chrome.';
    form.prepend(status);
    runDemo = async () => {
      if (!context.getTools || !context.executeTool) return;
      const tool = (await context.getTools()).find(t => t.name === 'prepareFreePreview');
      if (!tool) return;
      const test = document.createElement('button');
      test.type = 'button';
      test.className = 'button';
      test.textContent = 'Try sample details';
      status.textContent = '';
      button.before(test);
      test.onclick = async () => {
        test.disabled = true;
        try {
          await context.executeTool(tool, {business:'Colne Coffee', contact:'demo@example.com', details:'A café in Colne. I’d like a 3D shopfront.'});
          status.textContent = 'WebMCP worked. Existing entries kept. Nothing was sent.';
          test.hidden = true;
          test.style.display = 'none';
        } catch {
          status.textContent = 'Chrome couldn’t run this test. Nothing sent.';
          test.disabled = false;
        }
      };
    };
  }
  if (typeof context?.registerTool !== 'function') return;

  const schema = properties => ({ type: 'object', properties, additionalProperties: false });
  const finder = document.querySelector('[data-menu-finder]');
  if (finder) {
    // Use the current public list (including Netlify refreshes), not the staff API.
    const normalise = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replaceAll('&', ' and ').toLowerCase().trim();
    return context.registerTool({
      name: 'findLocalMenus',
      description: 'Find public menu links by venue name, address or town. No dish, price, allergy or availability data. Ask the venue about allergies.',
      annotations: { readOnlyHint: true },
      inputSchema: { ...schema({ query: { type: 'string', minLength: 1, maxLength: 120 } }), required: ['query'] },
      async execute({ query }) {
        if (typeof query !== 'string' || !query.trim() || query.length > 120) throw new Error('Enter a venue or town.');
        const words = normalise(query).split(/\s+/);
        const results = [...finder.querySelectorAll('[data-menu-entry]')]
          .filter(entry => words.every(word => entry.dataset.menuSearchText.includes(word)));
        return JSON.stringify({
          total: results.length,
          menus: results.slice(0, 20).map(entry => ({
            venue: entry.querySelector('h2').textContent,
            town: entry.dataset.menuLocality,
            url: entry.querySelector('a').href
          }))
        });
      }
    });
  }

  const form = document.querySelector('[data-lead-form], [data-menu-photo-form], [data-menu-intake]');
  if (!form) return;
  const dialog = form.closest('#preview-request');
  const menu = !form.hasAttribute('data-lead-form');
  const photo = form.hasAttribute('data-menu-photo-form');
  // Explicit allowlist: never expose hidden tracking fields, uploads, honeypots or package choices.
  const fields = new Map();
  const properties = {};
  function field(key, name, description) {
    const input = form.elements.namedItem(name);
    if (!input || input.type === 'hidden') return;
    fields.set(key, input);
    properties[key] = { type: 'string', description, minLength: 1, maxLength: input.maxLength };
  }
  field('business', menu ? 'business_name' : 'Business_Name', 'Business or venue name');
  field('phone', menu ? 'phone' : 'Phone_Number', 'Contact phone number');
  field('details', menu ? 'design_brief' : 'Business_Details', 'Description of the business and design preferences');
  if (menu) {
    field('email', 'email', 'Contact email');
    field('menuUrl', 'menu_url', 'Public HTTPS link to the current menu');
  } else {
    const mobileAllowed = form.elements.Contact_Detail.type === 'text';
    field(mobileAllowed ? 'contact' : 'email', 'Contact_Detail', mobileAllowed ? 'Email or mobile number' : 'Email for the preview');
    field('area', 'Location', 'Town or areas served');
    field('website', 'Website_or_social_page', 'Public website or social profile');
  }

  const choices = new Map();
  if (dialog) {
    for (const [index, key] of ['businessType', 'goal'].entries()) {
      const step = form.querySelectorAll('[data-step]')[index];
      const options = new Map([...step.querySelectorAll('button[type=button][data-choice]')]
        .map(button => [button.textContent.trim(), button]));
      choices.set(key, options);
      properties[key] = { type: 'string', enum: [...options.keys()] };
    }
  }

  function validate(key, value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    if (choices.has(key)) return choices.get(key).has(value);
    const input = fields.get(key);
    if (!input || value.length > input.maxLength) return false;
    if (input.tagName !== 'TEXTAREA' && /[\r\n]/.test(value)) return false;
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (key === 'email' && !validEmail) return false;
    if (key === 'contact' && !validEmail && !(/^[+()\d\s.-]+$/.test(value) && value.replace(/\D/g,'').length >= 10)) return false;
    if (key === 'menuUrl') {
      if (!URL.canParse(value)) return false;
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password) return false;
    }
    const probe = input.cloneNode();
    probe.value = value;
    return probe.validity.valid;
  }

  const purpose = photo ? 'Prepare a menu photo enquiry. The customer must attach their own menu image or PDF.'
    : menu ? 'Prepare an online menu setup enquiry. Leave the package choice and any attachments to the customer.'
    : 'Prepare a free MadeReal homepage preview enquiry.';
  await context.registerTool({
    name: photo ? 'prepareMenuPhotoEnquiry' : menu ? 'prepareMenuSetup' : 'prepareFreePreview',
    description: purpose + ' Use only details the customer supplied. Opens a draft for manual review; never sends or purchases anything.',
    inputSchema: schema(properties),
    async execute(args = {}) {
      if (form.hidden || form.querySelector('[type=submit]').disabled) return 'Form unavailable. Nothing changed.';
      const entries = Object.entries(args);
      if (!entries.every(([key, value]) => validate(key, value))) throw new Error('Check the supplied fields. No draft changes made.');
      if (dialog && !dialog.open) document.querySelector('header a[href="#preview"]').click();
      if (dialog && !dialog.open) return 'Open the free preview form to continue. Nothing sent.';
      for (const [key, value] of entries) {
        const input = fields.get(key);
        if (!input || input.value || input.disabled || input.readOnly) continue;
        input.value = value.trim();
        input.dispatchEvent(new Event('input', { bubbles: true }));
        const details = input.closest('details');
        if (details) details.open = true;
      }
      if (dialog) {
        // Advance only via the existing non-submit buttons for explicitly supplied choices.
        for (const [key, options] of choices) {
          const button = options.get(args[key]);
          const step = button?.closest('[data-step]');
          if (step && !step.hidden && !step.querySelector('input').value) button.click();
        }
      } else {
        form.scrollIntoView({ block: 'start' });
        form.querySelector('input:not([type=hidden]):not([tabindex="-1"])')?.focus({ preventScroll: true });
      }
      return 'Nothing sent. Existing entries kept. Ask the customer to check and complete the form' +
        (photo ? ', attach a menu photo or PDF (up to 6 MB)' : '') + ' and press submit themselves.';
    }
  });
  if (demo) await runDemo();
})().catch(() => {
  // A disabled trial or a changed browser API must leave the normal form usable.
});
