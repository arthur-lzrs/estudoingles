import assert from 'node:assert/strict';
import { normalizeProgress, reviewParts, backupPayload, STORAGE_KEY } from '../src/progress.js';

assert.equal(STORAGE_KEY, 'stiebler-faithful-v1');
const legacy = { page: 9, answers: { 'p9-ex3a': { '1:0': ['repeat'] } } };
const migrated = normalizeProgress(legacy, [8, 9, 10, 11, 12]);
assert.deepEqual(migrated.answers, legacy.answers, 'Existing answers must survive an update.');
assert.deepEqual(migrated.reviews, {}, 'Older progress gets an empty review area.');
assert.deepEqual(reviewParts({ mode: 'matching', sentences: [{ label: '1' }, { label: '2' }] }).map(x => x.key), ['1', '2']);
assert.deepEqual(reviewParts({ mode: 'word-mark', questions: [{ label: '1' }, { label: '2' }] }).map(x => x.key), ['1', '2']);
assert.deepEqual(reviewParts({ mode: 'rank', items: [] }).map(x => x.key), ['whole']);
assert.equal(backupPayload(migrated).version, 2);
console.log('Existing progress, review parts and backup format: OK.');
