// Follow-up UI regression against pnpm preview. The translation case is a DOM
// simulation that honors HTML translate=no, not a test of Chrome Translate itself.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.PREVIEW_ORIGIN || 'http://127.0.0.1:3000';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
const results=[];
const names={en:'WALID SAYED',ar:'وليد سيد'};
await mkdir('research',{recursive:true});
try {
  for (const [width,lang,reducedMotion] of [[1454,'en','no-preference'],[390,'ar','no-preference'],[1454,'ar','reduce'],[390,'en','reduce']]) {
    const ctx = await browser.newContext({viewport:{width,height:785},reducedMotion});
    await ctx.addInitScript(l=>{ if(!sessionStorage.getItem('identity-seeded')){localStorage.setItem('lang',l);sessionStorage.setItem('identity-seeded','1');} },lang);
    const page = await ctx.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await ctx.route('**/*',r=>new URL(r.request().url()).origin===base ? r.continue() : r.abort());
    await page.goto(base+(lang==='ar'?'/ar/':'/')+'?view=identity#top');
    await page.waitForFunction(l=>document.documentElement.lang===l && document.querySelector('h1.name')?.textContent===({en:'WALID SAYED',ar:'وليد سيد'})[l],lang);
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(1500);
    const check=async l=>{
      const copied = await page.locator('h1.name').evaluate(h=>{const r=document.createRange();r.selectNodeContents(h);const selection=getSelection();selection.removeAllRanges();selection.addRange(r);const text=selection.toString().replace(/\s+/g,' ').trim();selection.removeAllRanges();return text;});
      assert.equal(copied,names[l],'selected/copyable name has two complete words');
      const state=await page.locator('h1.name').evaluate(h=>({text:h.textContent,label:h.getAttribute('aria-label'),lang:h.lang,dir:h.dir,protected:!h.translate && [...h.querySelectorAll('.ch')].every(e=>!e.translate),characters:[...h.querySelectorAll('.ch')].map(e=>e.textContent),transforms:[...h.querySelectorAll('.ch')].map(e=>getComputedStyle(e).transform),overflow:document.documentElement.scrollWidth>innerWidth+1}));
      assert.equal(state.text,names[l]);assert.equal(state.label,names[l]);assert.equal(state.lang,l);assert.equal(state.dir,l==='ar'?'rtl':'ltr');assert(state.protected);assert(!state.overflow);
      assert.deepEqual(state.characters,l==='ar'?['وليد','سيد']:[...'WALID',...'SAYED']);
      assert(state.transforms.every(t=>t==='none' || t==='matrix(1, 0, 0, 1, 0, 0)'),'entrance settles without clipping');
      assert.equal(await page.locator('.nav-language span').textContent(),l==='en'?'عربي':'EN');
      assert.equal(await page.locator('.logo').textContent(),'walid.sayed');return state;
    };
    const original=await check(lang);
    if(reducedMotion==='no-preference') await page.screenshot({path:`/tmp/walid-identity-${lang}-${width}.png`});
    for (const next of [lang==='en'?'ar':'en',lang]) {
      if(width<641){await page.locator('.burger').click();await page.locator('.sheet-action[translate="no"]').click();}
      else await page.locator('.nav-language').click();
      await page.waitForFunction(l=>document.documentElement.lang===l && document.querySelector('h1.name')?.textContent===({en:'WALID SAYED',ar:'وليد سيد'})[l],next);
      await page.waitForTimeout(1200);await check(next);
      if(width<641){assert.equal(await page.locator(".burger").getAttribute("aria-expanded"),"false");assert(!await page.evaluate(()=>document.body.classList.contains("locked") || document.querySelector("main")?.inert));}
      assert.equal(new URL(page.url()).searchParams.get('view'),'identity');assert.equal(new URL(page.url()).hash,'#top');
    }
    assert.deepEqual(errors,[]);results.push({width,lang,reducedMotion,name:original.text,nativeToggle:'passed',runtimeErrors:errors});await ctx.close();
  }
  // Deliberately rewrite translatable server text before its deferred island
  // hydrates. Identity boundaries must survive; selecting the native language
  // must show fresh native content instead of a stale foreign DOM snapshot.
  const ctx=await browser.newContext({viewport:{width:1454,height:785},reducedMotion:'reduce'});
  await ctx.addInitScript(()=>{if(!sessionStorage.getItem('identity-seeded')){localStorage.setItem('lang','en');sessionStorage.setItem('identity-seeded','1');}});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await ctx.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  await page.goto(base+'/');await page.waitForFunction(()=>document.querySelector('h1.name')?.textContent==='WALID SAYED');
  const simulation=await page.evaluate(()=>{
    const island=[...document.querySelectorAll('[data-deferred-island]')].find(e=>e.dataset.islandState==='ssr' && e.dataset.deferredIsland==='services');
    if(!island) throw new Error('Need an actually unhydrated services island for this test');
    const root=document.querySelector('.hero-copy');const targets=[];
    for(const area of [root,island]){
      const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);let node;
      while((node=walker.nextNode()))if(node.textContent.trim() && !node.parentElement.closest('[translate="no"],.notranslate,script,style,svg'))targets.push(node);
    }
    for(const node of targets){const font=document.createElement('font');font.dataset.translationSimulation='true';font.textContent='نص مترجم تجريبي';node.replaceWith(font);}
    return {island:island.dataset.deferredIsland,state:island.dataset.islandState,rewrittenNodes:targets.length};
  });
  assert(simulation.rewrittenNodes>0);assert.equal(await page.locator('h1.name').textContent(),names.en);
  assert.equal(await page.locator('.nav-language span').textContent(),'عربي');
  await page.locator('.nav-language').click();
  await page.waitForFunction(()=>document.documentElement.lang==='ar' && document.querySelector('h1.name')?.textContent==='وليد سيد' && document.querySelector('[data-deferred-island="services"]')?.dataset.islandLang==='ar');
  assert.equal(new URL(page.url()).pathname,'/ar/');
  assert.equal(await page.locator('[data-deferred-island="services"] font[data-translation-simulation]').count(),0);
  assert(!await page.locator('[data-deferred-island="services"]').textContent().then(t=>t.includes('نص مترجم تجريبي')));
  assert.deepEqual(errors,[]);results.push({scenario:'simulated translator DOM replacement, then native Arabic',...simulation,runtimeErrors:errors});await ctx.close();
  for (const storageBlocked of [false,true]) {
    const ctx=await browser.newContext({viewport:{width:1280,height:785},reducedMotion:'reduce'});
    await ctx.addInitScript(blocked=>{
      if(blocked) Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled for regression test','SecurityError');}});
      else if(!sessionStorage.getItem('identity-seeded')){localStorage.setItem('lang','ar');sessionStorage.setItem('identity-seeded','1');}
    },storageBlocked);
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await ctx.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
    await page.goto(base+'/?q=LinkMe&work=all#project-linkme');
    const initial=storageBlocked?'en':'ar';
    await page.waitForFunction(l=>document.documentElement.lang===l && document.querySelector('h1.name')?.textContent===({en:'WALID SAYED',ar:'وليد سيد'})[l],initial);
    await page.locator('.nav-language').click();
    const next=initial==='en'?'ar':'en';
    await page.waitForFunction(l=>document.documentElement.lang===l && document.querySelector('h1.name')?.textContent===({en:'WALID SAYED',ar:'وليد سيد'})[l],next);
    await page.locator('#work input[type=search]').waitFor();
    await page.waitForFunction(()=>document.querySelectorAll('#work article[id^="project-"]').length===1 && document.querySelector('#project-linkme'));
    const url=new URL(page.url());assert.equal(url.searchParams.get('q'),'LinkMe');assert.equal(url.searchParams.get('work'),'all');assert.equal(url.hash,'#project-linkme');
    assert.deepEqual(errors,[]);results.push({scenario:'native language retains search/card context',storageBlocked,preferredLanguage:initial,nativeLanguage:next,runtimeErrors:errors});await ctx.close();
  }
  for(const lang of ['en','ar']){
    const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:785}}),page=await ctx.newPage();await page.goto(base+(lang==='ar'?'/ar/':'/'));
    assert.equal(await page.locator('h1.name').textContent(),names[lang]);assert.equal(await page.locator('h1.name').getAttribute('translate'),'no');assert.equal(await page.locator('h1.name .ch').count(),lang==='ar'?2:10);await ctx.close();
  }
  await writeFile('research/identity-translation-browser.json',JSON.stringify({scope:'Chromium local UI; extension behavior simulated, actual Chrome Translate not exercised',results,noJavaScript:['en','ar']},null,2)+'\n');
  console.log('PASS identity: desktop/mobile, Full/reduced, native toggles, copy/accessibility, scoped translator simulation and no-JS');
} finally { await browser.close(); }
