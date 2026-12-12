// Browser integration check against the production preview. No external navigation is needed.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PREVIEW_ORIGIN || 'http://127.0.0.1:3000';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
try {
  for (const [home,other,width] of [['/ar/','/',390],['/','/ar/',1280]]) {
    const ctx=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
    const p=await ctx.newPage();await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    const study='projects/firdaws/',params='?work=mobile&q=Flutter';
    for(const section of ['decisions-title','evidence-title','video-title','next-steps']) {
      const from=origin+home+study+params+'#'+section, to=origin+other+study+params+'#'+section;
      await p.goto(from);const lang=p.locator('[data-story-language]');
      await p.waitForFunction(id=>{const r=document.getElementById(id)?.getBoundingClientRect();return r && r.top<innerHeight && r.bottom>0;},section);
      await lang.focus();assert.equal(await lang.evaluate(a=>a.href),to);await lang.press('Enter');await p.waitForURL(to);
      assert(await p.locator('#'+section).evaluate(e=>e.getBoundingClientRect().top<innerHeight));
      assert.equal(await p.locator('.study-next [data-gallery-return]').getAttribute('href'),other+params+'#project-firdaws');
    }
    // A reader may have scrolled beyond the URL's original hash.
    await p.goto(origin+home+study+params+'#decisions-title');
    await p.evaluate(()=>document.querySelector('#approach-title').scrollIntoView({block:'start',behavior:'instant'}));
    const lang=p.locator('[data-story-language]');await lang.hover();
    assert(await lang.evaluate(a=>a.getBoundingClientRect().top>=0 && a.getBoundingClientRect().bottom<=innerHeight));
    assert((await lang.getAttribute('href')).endsWith('#approach-title'));await lang.click();await p.waitForURL(origin+other+study+params+'#approach-title');
    await p.goBack();assert.equal(new URL(p.url()).pathname,home+study);
    await p.goto(origin+home+study+'?work=bad&q=no#not-a-reading-section');await lang.click();await p.waitForURL(origin+other+study);
    await ctx.close();console.log('PASS',width,'native language switch, explicit/current section, query validation, gallery context');
  }
} finally {await browser.close();}
