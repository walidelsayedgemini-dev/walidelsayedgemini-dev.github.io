// Against a built preview (pnpm preview). Optional Playwright, not a production dependency:
// PLAYWRIGHT_MODULE=/path/to/playwright-core/index.mjs CHROMIUM_PATH=/usr/bin/chromium node scripts/check-visitor-flows.mjs
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PREVIEW_ORIGIN || 'http://127.0.0.1:3000';
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox']});
const errors = [];
async function make(width, javaScriptEnabled = true) {
  const ctx = await browser.newContext({viewport: {width, height: 844}, javaScriptEnabled, reducedMotion:'reduce'});
  const p = await ctx.newPage();
  p.setDefaultTimeout(10000);
  p.on('pageerror', e => errors.push(e.message));
  await ctx.route('**/*', r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  return [ctx, p];
}
const pdf = (role,lang) => `/cv/Walid-Sayed-CV${({frontend:'-Frontend',fullstack:'',mobile:'-Mobile'})[role]}-${lang.toUpperCase()}.pdf`;
try {
  for (const [home,lang,width,id,filter] of [['/ar/','ar',390,'firdaws','mobile'],['/','en',1280,'linkme','live']]) {
    const [ctx,p] = await make(width);
    const query = id === "linkme" ? "link" : id;
    const qs = `?work=${filter}&q=${query}`;
    await p.goto(origin+home+qs+'#work');
    await p.waitForFunction(id => document.querySelector('#work input[type=search]')?.value===id,query);
    const opener=p.locator(`#project-${id} button[aria-haspopup=dialog]`).first(), dialog=p.locator('[data-testid=project-modal]');
    await opener.focus(); await opener.press('Enter'); await dialog.waitFor();
    assert.equal(new URL(p.url()).hash,`#p/${id}`);
    assert.equal(await dialog.locator('img').count(),1); assert.equal(await dialog.locator('.quick-look-role').count(),1);
    assert.equal(await dialog.locator('video,[data-image-viewer],.study-overview,.study-next').count(),0);
    assert.equal(await dialog.locator('a').count(),2);
    await p.waitForFunction(()=>document.querySelector('.quick-look-media img')?.naturalWidth>0);
    assert((await dialog.locator('img').evaluate(e=>e.currentSrc)).includes(width<760?`shotm-${id}.webp`:`shot-${id}.webp`));
    const study=dialog.locator('[data-testid=project-modal-story-link]');
    assert(await study.evaluate(a=>a.getBoundingClientRect().bottom<=innerHeight),'study action visible without scrolling');
    await p.keyboard.press('Shift+Tab'); assert(await study.evaluate(a=>document.activeElement===a));
    await p.keyboard.press('Tab'); await p.keyboard.press('Escape'); await dialog.waitFor({state:'detached'});
    await p.waitForFunction(id=>document.activeElement===document.querySelector(`#project-${id} button[aria-haspopup=dialog]`),id);
    await opener.click(); await dialog.waitFor(); await study.click();
    await p.waitForURL(origin+home+`projects/${id}/`+qs);
    const video=p.locator('video');assert(await video.evaluate(v=>v.paused && v.controls && !v.autoplay));
    assert.equal(await video.locator('track[kind=captions]').count(),2);
    const back=p.locator('.study-next [data-gallery-return]'); assert.equal(await back.getAttribute('href'),home+qs+'#project-'+id);
    await p.goBack(); await p.waitForFunction(id=>document.querySelector('#work input[type=search]')?.value===id,query);
    assert.equal(new URL(p.url()).hash,'#project-'+id);assert.equal(await dialog.count(),0);
    await p.goto(origin+home+'#proof');const links=p.locator('#proof .proof-row a');assert.equal(await links.count(),3);
    for (let i=0;i<3;i++) {
      const href=await links.nth(i).getAttribute('href'); await links.nth(i).click();await p.waitForURL(origin+href);
      assert.equal(await p.locator(new URL(p.url()).hash).count(),1);await p.goBack();
    }
    await p.goto(origin+home+'#contact');const ui=p.locator('[data-cv-selector]');await ui.waitFor();
    assert.equal(await ui.locator('select').inputValue(),lang);
    for (const role of ['frontend','fullstack','mobile']) {
      await ui.locator(`label[for=cv-downloads-role-${role}]`).click();
      for (const language of ['ar','en']) {
        await ui.locator('select').selectOption(language);
        assert.equal(await ui.locator('[data-cv-download]').getAttribute('href'),pdf(role,language));
        assert.equal(await p.locator('.cv-downloads a:visible').count(),1);
        assert.equal(await p.locator('html').getAttribute('lang'),lang);
      }
    }
    await p.goto(origin+home+'#p/cheese');await dialog.waitFor();assert.equal(await dialog.locator('img').count(),1);
    assert.equal(await dialog.locator('a[href*="/projects/"],video').count(),0);
    await p.keyboard.press('Escape');await dialog.waitFor({state:'detached'});assert(!new URL(p.url()).hash.startsWith('#p/'));
    await p.goto(origin+home+'#p/fit');await dialog.locator('a[href="#contact"]').click();await dialog.waitFor({state:'detached'});assert.equal(new URL(p.url()).hash,'#contact');
    console.log('OK',lang,width,'quick look, exact Back, evidence and all six CV choices');await ctx.close();
    const [staticCtx,s]=await make(width,false);await s.goto(origin+home+'#contact');const fallback=s.locator('[data-cv-fallback]');
    await fallback.locator('summary').click();const downloads=fallback.locator('a[download]');assert.equal(await downloads.count(),6);
    for (const a of await downloads.all()) {const r=await s.request.get(origin+await a.getAttribute('href'));assert(r.ok());assert((await r.body()).subarray(0,5).equals(Buffer.from('%PDF-')));}
    await s.locator('#proof .proof-row a').nth(1).click();assert.equal(await s.locator(new URL(s.url()).hash).count(),1);
    assert(await s.locator('.study-next [data-study-contact]').isVisible());await staticCtx.close();
  }
  assert.deepEqual(errors,[]);console.log('PASS: bilingual visitor flows and no-JS downloads');
} finally { await browser.close(); }
