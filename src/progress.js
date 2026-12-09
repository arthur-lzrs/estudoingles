// Keep this key stable: pages 8–12 already have user answers stored under it.
export const STORAGE_KEY = 'stiebler-faithful-v1';
export const RECOVERY_KEY = 'stiebler-faithful-recovery-v1';

export function normalizeProgress(raw, validPages) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    ...source,
    page: validPages.includes(source.page) ? source.page : validPages[0],
    answers: source.answers && typeof source.answers === 'object' && !Array.isArray(source.answers) ? source.answers : {},
    reviews: source.reviews && typeof source.reviews === 'object' && !Array.isArray(source.reviews) ? source.reviews : {},
  };
}

export function reviewParts(block) {
  if (block.mode === 'matching') return block.sentences.map(item => ({ key: item.label, label: item.label }));
  if (block.mode === 'rank' || block.mode === 'choice' || !block.questions) return [{ key: 'whole', label: 'Exercise' }];
  return block.questions.map(item => ({ key: item.label, label: item.label }));
}

export function backupPayload(progress) {
  return { version: 2, exportedAt: new Date().toISOString(), ...progress };
}
