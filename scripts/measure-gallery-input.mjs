// Run against a production preview: configure PLAYWRIGHT_MODULE / CHROMIUM_PATH if needed.
// Times the actual search input handler, executed with React's native input event, and
// its next animation-frame opportunity. This is a lab proxy, not field INP or paint time.
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PREVIEW_ORIGIN || 'http://127.0.0.1:3000';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined, args:['--no-sandbox']});
const runs=[];
try {
  for(let run=0;run<3;run++) {
    const ctx=await browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true,deviceScaleFactor:1,locale:'en-US'});
    const p=await ctx.newPage(); const cdp=await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin ? r.continue() : r.abort());
    await p.goto(origin+'/#work');
    const input=p.locator('#work input[type=search]');await input.scrollIntoViewIfNeeded();await input.fill('testwarmup');
    await p.locator('.work-discovery__empty').waitFor();await input.fill('');
    await p.waitForFunction(()=>document.querySelectorAll('#work article[id^="project-"]').length===9);
    assert.equal(await p.getByRole('radio',{name:'Full',exact:true}).getAttribute('aria-checked'),'true');
    await p.waitForTimeout(550);
    const entries=await input.evaluate(async el=>{
      const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
      const pause=()=>new Promise(done=>setTimeout(done,65));
      const seq=['j','jo','jou','jour','journal','','f','fi','fir','fird','firdaws','','ko','kot','kotlin','','link','link me',''];
      const samples=[];
      for (const query of seq) {
        await pause();setter.call(el,query);const start=performance.now();
        el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText'}));
        const handler=performance.now()-start;
        await new Promise(requestAnimationFrame);const nextFrame=performance.now()-start;
        samples.push({query,handler,nextFrame,ids:[...document.querySelectorAll('#work article[id^="project-"]')].map(c=>c.id)});
      }
      return samples;
    });
    for (const e of entries) {
      const id=({journal:'journal',firdaws:'firdaws',kotlin:'firdaws','link me':'linkme'})[e.query];
      if(id) assert.deepEqual(e.ids,['project-'+id]); else if(e.query==='')assert.equal(e.ids.length,9);
    }
    runs.push(entries);await ctx.close();
  }
  const samples=runs.flat();
  const quantile=(key,p)=>{const v=samples.map(x=>x[key]).sort((a,b)=>a-b);return Math.round(v[Math.ceil(v.length*p)-1]*10)/10;};
  const report={layout:'390x844 / Chromium / Full motion / 4x CPU / EN / three fresh contexts',observations:samples.length,handlerMedianMs:quantile('handler',.5),handlerP95Ms:quantile('handler',.95),nextFrameMedianMs:quantile('nextFrame',.5),nextFrameP95Ms:quantile('nextFrame',.95)};
  console.log(report);if(process.argv[2])await writeFile(process.argv[2],JSON.stringify({summary:report,runs},null,2)+'\n');
} finally { await browser.close(); }
