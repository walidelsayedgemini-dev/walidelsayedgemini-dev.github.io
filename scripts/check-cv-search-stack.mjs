// Against pnpm preview; optional PLAYWRIGHT_MODULE, CHROMIUM_PATH and PREVIEW_ORIGIN.
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.PREVIEW_ORIGIN || 'http://127.0.0.1:3000';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
try {
  for (const [width,home] of [[390,'/ar/'],[1280,'/']]) {
    const ctx=await b.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
    const p=await ctx.newPage(), errs=[],downloads=[];p.on('pageerror',e=>errs.push(e.message)); p.on('download',d=>downloads.push(d.suggestedFilename()));
    await ctx.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
    const homeReady=async()=>{await p.goto(base+home);await p.locator('[data-cv-selector]:not([hidden])').waitFor({state:'attached'});};
    const cv=()=>p.waitForFunction(()=>location.hash==='#cv-downloads' && document.activeElement?.id==='cv-downloads' && document.querySelector('[data-cv-selector]:not([hidden])'));
    await homeReady(); await p.locator('.hero-copy a[href="#cv-downloads"]').click();await cv();
    await homeReady();if(width<641){await p.locator('.burger').click();await p.locator('.sheet a[href="#cv-downloads"]').click();}else await p.locator('.nav-desktop-tools a[href="#cv-downloads"]').click();await cv();
    await homeReady();await p.keyboard.press('Control+k');const pal=p.locator('.pal input');await pal.waitFor();await pal.fill('#cv-downloads');await pal.press('Enter');await cv();
    assert.deepEqual(downloads,[]);const picker=p.locator('#cv-downloads');assert.equal(await picker.locator('a:visible').count(),1);
    await picker.locator('label[for="cv-downloads-role-mobile"]').click();await picker.locator('select').selectOption('en');const pending=p.waitForEvent('download');await picker.locator('[data-cv-download]').click();assert.equal((await pending).suggestedFilename(),'Walid-Sayed-CV-Mobile-EN.pdf');
    await p.goto(base+home+'#work');const q=p.locator('#work input[type=search]');await q.fill('لينك مي');await p.waitForFunction(()=>document.querySelectorAll('#work article[id^="project-"]').length===1 && document.querySelector('#project-linkme'));
    for(const [query,id] of [['LinkMe','linkme'],['Link Me','linkme'],['فلا','firdaws'],['فلاتر','firdaws'],['Flutter','firdaws'],['jour','journal']]) {
      await q.fill(query);await p.waitForFunction(id=>document.querySelectorAll('#work article[id^="project-"]').length===1 && document.getElementById('project-'+id),id);
      if(id!=='journal'){
        const url=await p.locator(`#project-${id} a[href*="/projects/"]`).evaluate(a=>a.href);
        assert.equal(new URL(url).searchParams.get('q'),query); // visible and copyable before click
      }
    }
    await q.fill('LinkMeee');await p.locator('.work-discovery__empty').waitFor();await p.waitForURL(u=>u.searchParams.get('q')==='LinkMeee');
    assert.deepEqual(errs,[]);await ctx.close();
    const sctx=await b.newContext({viewport:{width,height:844},javaScriptEnabled:false});const s=await sctx.newPage();await s.goto(base+home+'#stack');
    const groups=s.locator('#stack .skill-group');assert.equal(await groups.count(),6);
    for(const g of await groups.all()){
      const n=await g.locator('[data-stack-more] li').count();assert(n>0);const toggle=g.locator('summary');
      if(width<641){assert.equal(await g.locator('li:visible').count(),2);await toggle.focus();await toggle.press('Space');assert.equal(await g.locator('li:visible').count(),2+n);await toggle.press('Enter');assert.equal(await g.locator('li:visible').count(),2);}
      else{assert.equal(await g.locator('li:visible').count(),2+n);assert(!await toggle.isVisible());}
    }
    await s.locator('.hero-copy a[href="#cv-downloads"]').click();await s.waitForURL(base+home+'#cv-downloads');const fallback=s.locator('[data-cv-fallback]');await fallback.locator('summary').click();assert.equal(await fallback.locator('a:visible').count(),6);
    await sctx.close();console.log('PASS',width,home,'CV entry points, download intent, live aliases/native hrefs, no-JS stack and CV');
  }
}finally {await b.close();}
