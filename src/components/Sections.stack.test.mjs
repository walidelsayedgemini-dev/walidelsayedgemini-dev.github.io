import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const component = await readFile(new URL("./Sections.tsx", import.meta.url), "utf8");
const data = await readFile(new URL("../data/projects.ts", import.meta.url), "utf8");

assert.match(component, /STACK_PREVIEW_COUNT\s*=\s*2/);
assert.match(component, /<details className="skill-group__more" data-stack-more>/);
assert.match(component, /data-stack-preview/);
assert.match(component, /Show \$\{num\(remainder\.length\)\} more tools/);
assert.match(component, /عرض \$\{num\(remainder\.length\)\} أدوات أخرى/);

const groups = [...data.matchAll(/items:\s*\[([^\]]+)\]/g)];
assert.equal(groups.length, 6, "the stack preview contract covers all six groups");
for (const [, items] of groups) {
  assert.ok(items.split(",").length > 2, "each group has remainder items for the disclosure");
}

console.log("Sections stack contract: six groups, two-item previews, localized native disclosures");
