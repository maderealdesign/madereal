// Run after a production-mode build. Requires Chrome and Playwright.
// All traffic (including the real-origin URL needed for Chrome's token check)
// is fulfilled from this build or blocked. No real enquiries are sent.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const origin = 'https://madereal.uk';
const root = path.resolve('dist');
const forms = {
  '/': ['prepareFreePreview', {business:'Demo Cafe', email:'qa@example.com', area:'Colne', businessType:'Food & drink', goal:'Bookings'}, '#business'],
  '/free-preview/': ['prepareFreePreview', {business:'Demo Cafe', contact:'qa@example.com'}, '#business-name'],
  '/197/': ['prepareFreePreview', {business:'Demo Cafe',email:'qa@example.com'}, '#home-business'],
  '/menus/': ['prepareMenuPhotoEnquiry', {email:'qa@example.com'}, '#mf-email'],
  '/menus/start/': ['prepareMenuSetup', {business:'Demo Cafe',email:'qa@example.com',menuUrl:'https://example.com/menu'}, '#menu-business']
};

async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? {width:390,height:844} : {width:1440,height:900},
    isMobile:mobile, hasTouch:mobile, reducedMotion:'reduce', serviceWorkers:'block'
  });
  const errors = [], posts = [];
  page.on('pageerror', e => errors.push(e.message));
  let noToken = false;
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (request.method() === 'POST') {
      posts.push(request.postData());
      return route.fulfill({status:200, body:'Simulated receipt'});
    }
    const file = path.resolve(root, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
    if (request.method() !== 'GET' || !file.startsWith(root+path.sep) || !fs.existsSync(file)) return route.abort();
    if (noToken && file.endsWith('.html')) return route.fulfill({contentType:'text/html',body:fs.readFileSync(file,'utf8').replace(/<meta http-equiv="origin-trial"[^>]*>/g,'')});
    return route.fulfill({path:file});
  });
  const open = route => page.goto(origin + route, {waitUntil:'domcontentloaded'});
  const names = () => page.evaluate(async () => (await document.modelContext?.getTools() ?? []).map(t=>t.name));
  const call = data => page.evaluate(async args => {
    const ctx=document.modelContext;
    return ctx.executeTool((await ctx.getTools())[0],args);
  }, data);
  for (const [route,[name,args,selector]] of Object.entries(forms)) {
    await open(route);
    assert.deepEqual(await names(),[name],route);
    const field = page.locator(selector);
    const invalid = [ {...args, 'website-url':'bot'}, {...args, package:'menu-and-website'},
      {...args, [args.contact ? 'contact' : 'email']:'invalid'}, {...args, menu_file:'fake.pdf'} ];
    for (const data of invalid) {
      await assert.rejects(call(data));
      assert.equal(await field.inputValue(),'');
    }
    const result = await call(args);
    assert.match(result,/Nothing sent/);
    assert(!result.includes('qa@example.com'));
    assert.equal(await field.inputValue(),args.business || args.email);
    assert(await field.isVisible());
    assert.equal(await page.locator('input[name="website-url"]').inputValue(),'');
    assert.equal(await page.evaluate(()=>window.dataLayer?.some(e=>e.event==='generate_lead')||false),false);
    assert.equal(posts.length,0);
    await field.fill(route==='/menus/'?'changed@example.com':'Edited business');
    await call(args);
    assert.equal(await field.inputValue(),route==='/menus/'?'changed@example.com':'Edited business');
    if (route==='/') {
      assert.equal(await page.locator('#request-step').innerText(),'Step 3 of 3');
      assert.equal(await page.locator('#preview-town').inputValue(),'Colne');
      await page.locator('#request [type=submit]').click();
      await page.locator('.request-received').waitFor({state:'visible',timeout:4000});
      assert.equal(posts.length,1);
      const body=new URLSearchParams(posts.pop());
      assert.equal(body.get('form-name'),'Quick Preview Lead');
      assert.equal(body.get('Business_Name'),'Edited business');
      assert.match(body.get('Business_Details'),/Food & drink\nGoal: Bookings\nArea: Colne/);
    }
    if (route.startsWith('/menus/')) assert.equal(await page.locator('input[type=file]').inputValue(),'');
    if (route==='/menus/start/') assert.equal(await page.locator('[name=package]:checked').inputValue(),'menu-only');
    if (route==='/menus/') {
      const file=page.locator('#mf-file');
      assert(await file.evaluate(el=>el.validity.valueMissing));
      await file.setInputFiles({name:'test.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 mock')});
      assert.equal(posts.length,0);
      await page.locator('[data-menu-photo-form] [type=submit]').click();
      await page.locator('[data-mf-success]').waitFor({state:'visible',timeout:4000});
      assert.equal(posts.length,1);
      assert.match(posts.pop(),/Menu Photo Enquiry/);
    }
    console.log(mobile?'mobile':'desktop',route,name,'OK');
  }
  await open('/free-preview/?demo=webmcp');
  assert(await page.locator('#start-preview [type=submit]').isHidden());
  await page.getByRole('button',{name:'Try sample details'}).click({timeout:3500});
  await page.getByText(/WebMCP worked/).waitFor({timeout:3500});
  assert.equal(await page.locator('#business-name').inputValue(),'Colne Coffee');
  assert(await page.locator('#business-details').isVisible());
  await page.locator('#start-preview').evaluate(form=>form.requestSubmit());
  assert.equal(posts.length,0);
  for (const medium of ['reel','reply']) {
    await open('/free-preview/?utm_source=facebook&utm_medium='+medium+'&utm_campaign=free_3d');
    const contact=page.locator('#contact-detail');
    assert.equal(await page.locator('header .header-cta').getAttribute('href'),'#start-preview');
    assert.equal(await contact.inputValue(),'');
    const send=page.locator('#start-preview [type=submit]');
    const box=await send.boundingBox();
    assert(box.y+box.height <= page.viewportSize().height, 'CTA below fold: '+(box.y+box.height));
    await contact.fill('invalid');
    await send.click();
    assert.equal(posts.length,0);
    await contact.fill(medium==='reply'?'07700 900123':'qa@example.com');
    await send.click();
    await page.waitForURL(origin+'/preview-received/',{timeout:3500});
    assert.equal(posts.length,1);
    const fields=new URLSearchParams(posts.pop());
    assert.equal(fields.get('form-name'),'Quick Preview Lead');
    assert.equal(fields.get('UTM_Source'),'facebook');
    assert.equal(fields.get('UTM_Medium'),medium);
    assert.equal(fields.get('UTM_Campaign'),'free_3d');
  }
  console.log('WebMCP rehearsal, mobile/email submit and attribution OK');
  await open('/menus/browse/');
  assert.deepEqual(await names(),['findLocalMenus']);
  const matches = JSON.parse(await call({query:'Alma Colne'}));
  assert(matches.menus.some(m=>m.url==='https://alma.madereal.uk/'));
  assert.equal(JSON.parse(await call({query:'unlisted-venue-for-qa'})).total,0);
  assert.equal(await page.locator('[data-menu-search]').inputValue(),'');
  assert.equal(posts.length,0);
  noToken=true;
  await open('/free-preview/?demo=webmcp');
  assert(await page.getByText(/WebMCP unavailable/).isVisible());
  assert(await page.locator('#start-preview [type=submit]').isHidden());
  await open('/');
  assert.deepEqual(await names(),[]);
  await page.locator('header a[href="#preview"]').first().click();
  await page.getByRole('button',{name:'Food & drink'}).click();
  await page.getByRole('button',{name:'Bookings',exact:true}).click();
  assert(await page.locator('#business').isVisible());
  await open('/menus/');
  assert.deepEqual(await names(),[]);
  assert(await page.locator('#mf-email').isEditable());
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Public menu search and no-token fallback OK');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    console.log('Chrome',browser.version());
    await check(browser,false);
    await check(browser,true);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
