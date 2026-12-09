import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { pages } from '../src/content.js';

const expected = new Map([
  [8, ['1']],
  [9, ['2', '3a', '3b']],
  [10, ['1', '2', '3']],
  [11, ['4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15']],
  [12, ['1', '2', '3', '4']],
]);
assert.deepEqual(pages.map(page => page.page), [...expected.keys()], 'Printed pages must remain in order.');
for (const page of pages) {
  assert.deepEqual(page.blocks.filter(block => block.type === 'exercise').map(block => block.number), expected.get(page.page), `Exercise order changed on page ${page.page}.`);
  for (const block of page.blocks) {
    if (block.type === 'image') assert.ok(existsSync(`public/images/${block.src}`), `Missing original image: ${block.src}`);
    if (block.type === 'exercise') assert.ok(block.instruction?.trim(), `Missing instruction on page ${page.page}, exercise ${block.number}.`);
  }
}
console.log('Source pages, exercise order and image files: OK. Text still requires visual comparison with the scan.');
