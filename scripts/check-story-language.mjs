import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const ids = ['decisions-title','challenge-title','approach-title','outcome-title','evidence-title','features-title','video-title','next-steps'];
for (const project of ['firdaws','linkme','lastthread']) {
  for (const lang of ['en','ar']) {
    const home = lang === 'ar' ? '/ar/' : '/';
    const other = lang === 'ar' ? '/' : '/ar/';
    const html = await readFile(`dist${home}projects/${project}/index.html`, 'utf8');
    for (const id of ids) assert.equal(html.split(`id="${id}"`).length, 2, `${home}${project}: unique shared anchor ${id}`);
    assert(html.includes(`href="${other}projects/${project}/" data-story-language="${lang === 'ar' ? 'en' : 'ar'}"`), 'language control works as an ordinary link');
  }
}
console.log('PASS bilingual study section parity and native language links on all six routes');
