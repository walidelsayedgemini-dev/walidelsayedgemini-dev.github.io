import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

for (const [route, lang, first, last, direction] of [['','en','WALID','SAYED','ltr'],['ar/','ar','وليد','سيد','rtl']]) {
  const html = await readFile(`dist/${route}index.html`,'utf8');
  const title = html.match(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/);
  assert(title, `hero heading on ${route || '/'}`);
  const [,attrs,body]=title;
  assert.match(attrs,/\bclass="[^"]*\bnotranslate\b/);
  assert.match(attrs,/\btranslate="no"/);
  assert(attrs.includes(`lang="${lang}"`) && attrs.includes(`dir="${direction}"`));
  assert(attrs.includes(`aria-label="${first} ${last}"`), 'one complete accessible name');
  assert.equal(body.replace(/<[^>]*>/g,'').trim(),`${first} ${last}`, 'whole name contains a real word separator for copy/text tools');
  const letters=[...body.matchAll(/<span class="ch"[^>]*>([^<]+)<\/span>/g)].map(m=>m[1]);
  assert.deepEqual(letters,lang==='ar' ? [first,last] : [...first,...last], 'Arabic stays connected; original Latin character animation stays intact');
  const buttons = [...html.matchAll(/<button\b([^>]*\btranslate="no"[^>]*)>([\s\S]*?)<\/button>/g)].filter(([,a])=>a.includes('notranslate'));
  assert.equal(buttons.length,2,'desktop and mobile language controls protected');
  for (const [,attrs,label] of buttons) {
    assert.match(label,new RegExp(`lang="${lang==='en'?'ar':'en'}" dir="${lang==='en'?'rtl':'ltr'}"`));
    assert.equal(label.replace(/<[^>]*>/g,'').trim(),lang==='en'?'عربي':'EN');
  }
  assert.match(html,/<span class="notranslate" translate="no" lang="en" dir="ltr">walid\.sayed<\/span>/);
  assert.doesNotMatch(html,/<(?:html|body)\b[^>]*(?:translate="no"|notranslate)/,'do not disable translation for the entire page');
  assert.doesNotMatch(html,/<meta\b[^>]+name="google"[^>]+content="notranslate"/);
  for (const project of ['linkme','firdaws','lastthread']) {
    const story=await readFile(`dist/${route}projects/${project}/index.html`,'utf8');
    assert.match(story,/<h1 id="story-title" translate="no" class="notranslate">/);
    assert.match(story,/<a\b[^>]+data-story-language="(?:en|ar)" translate="no" class="notranslate"/);
  }
}
console.log('PASS localized identity, copying, preserved animation, scoped translation protection and native language labels on 8 pages');
