import './style.css';
import { pages } from './content.js';
import { STORAGE_KEY, RECOVERY_KEY, normalizeProgress, reviewParts, backupPayload } from './progress.js';

const app = document.querySelector('#app');
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const imageUrl = name => `${import.meta.env.BASE_URL}images/${name}`;
let stored;
try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { stored = {}; }
const state = normalizeProgress(stored, pages.map(page => page.page));
let markTool = 'repeat';
let reviewMode = false;

function save() {
  const status = document.querySelector('#save-status');
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (status) status.textContent = 'Saved in this browser';
  } catch {
    if (status) status.textContent = 'Storage unavailable — export a backup now';
  }
}

function saveRecovery() {
  try { localStorage.setItem(RECOVERY_KEY, JSON.stringify(backupPayload(state))); return true; }
  catch { return false; }
}
function hasRecovery() {
  try { return Boolean(localStorage.getItem(RECOVERY_KEY)); } catch { return false; }
}

function downloadBackup(payload = backupPayload(state), prefix = 'stiebler-backup') {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${prefix}-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const exerciseId = (page, block) => `p${page}-ex${block.number}`;
const answer = id => state.answers[id];
function completed(page, block) {
  if (block.type !== 'exercise') return false;
  const value = answer(exerciseId(page, block));
  if (block.mode === 'choice') return Boolean(value);
  if (block.mode === 'matching') return value && block.sentences.every(item => value[item.label]);
  if (block.mode === 'word-mark') return value && block.questions.every(item => Object.keys(value).some(key => key.startsWith(`${item.label}:`)));
  if (block.mode === 'paired-choice' || block.mode === 'cloze') return value && block.questions.every(item => String(value[item.label] || '').trim());
  if (block.mode === 'rank') return Array.isArray(value) && value.length === block.items.length;
  if (block.questions) return value && block.questions.every(item => String(value[item.label] || '').trim());
  return Boolean(String(value || '').trim());
}

function highlighted(text, bold) {
  if (!bold) return esc(text);
  const at = text.indexOf(bold);
  if (at === -1) return esc(text);
  return `${esc(text.slice(0, at))}<strong>${esc(bold)}</strong>${esc(text.slice(at + bold.length))}`;
}

function numberedList(items, style = 'source-list') {
  return `<ol class="${style}">${items.map(item => `<li><span class="source-label">${esc(item.label)}</span><span>${highlighted(item.text, item.bold)}</span></li>`).join('')}</ol>`;
}

function textResponse(id, label, value = '') {
  return `<label class="response-label" for="${esc(id)}">${esc(label)}</label><textarea id="${esc(id)}" data-answer="${esc(id)}" placeholder="Write here…">${esc(value)}</textarea>`;
}

function reviewAnswer(block, original, key) {
  if (original == null) return 'No answer recorded';
  if (block.mode === 'choice') return block.options.find(item => item.label === original)?.text || original;
  if (block.mode === 'matching') {
    const letter = original[key];
    return letter ? `${letter} · ${block.definitions.find(item => item.label === letter)?.text || ''}` : 'No answer recorded';
  }
  if (block.mode === 'paired-choice') return original[key] == null ? 'No answer recorded' : block.questions.find(item => item.label === key)?.options[Number(original[key])] || 'No answer recorded';
  if (block.mode === 'word-mark') {
    const sentence = block.questions.find(item => item.label === key);
    const marked = sentence.text.split(/(\s+)/).flatMap((token, index) => (original[`${key}:${index}`] || []).map(mark => `${token} (${mark === 'repeat' ? 'underlined' : 'circled'})`));
    return marked.join(', ') || 'No words marked';
  }
  if (block.mode === 'rank') return original.map((letter, index) => `${index + 1}. ${letter} ${block.items.find(item => item.label === letter)?.text || ''}`).join(' · ');
  return String((block.questions ? original[key] : original) || 'No answer recorded');
}

function renderReview(id, block) {
  if (!reviewMode) return '';
  const review = state.reviews[id];
  if (!review) return `<div class="review-intro"><p>Save a copy of your answers to check them in class. Your answers will remain unchanged.</p><button data-action="start-review" data-id="${id}">Start checking</button></div>`;
  return `<section class="review-panel"><h3>Checking</h3><p class="review-hint">Original answers saved ${esc(new Date(review.startedAt).toLocaleDateString('en-GB'))}. Mark each part manually after discussing it in class.</p>${reviewParts(block).map(part => {
    const verdict = review.verdicts?.[part.key] || '';
    return `<div class="review-item"><div class="review-label">${esc(part.label)}</div><div class="review-original"><strong>Original answer</strong><span>${esc(reviewAnswer(block, review.original, part.key))}</span></div><div class="review-actions"><button data-action="verdict" data-id="${id}" data-key="${part.key}" data-value="correct" class="${verdict === 'correct' ? 'correct selected' : ''}" aria-pressed="${verdict === 'correct'}">✓ Correct</button><button data-action="verdict" data-id="${id}" data-key="${part.key}" data-value="incorrect" class="${verdict === 'incorrect' ? 'incorrect selected' : ''}" aria-pressed="${verdict === 'incorrect'}">✕ Incorrect</button><button data-action="verdict" data-id="${id}" data-key="${part.key}" data-value="" aria-label="Clear check for ${esc(part.label)}">Clear</button></div><label class="response-label">Correction / class notes<textarea data-review-note="${id}" data-key="${part.key}" placeholder="Write what you learned…">${esc(review.notes?.[part.key] || '')}</textarea></label></div>`;
  }).join('')}</section>`;
}

function renderExercise(page, block) {
  const id = exerciseId(page, block);
  const current = answer(id);
  let interaction = '';
  if (block.mode === 'choice') {
    interaction = `<div class="choice-list">${block.options.map(option => `<button data-action="choice" data-id="${id}" data-value="${esc(option.label)}" class="choice ${current === option.label ? 'selected' : ''}" aria-pressed="${current === option.label}"><span>${esc(option.label)}</span>${esc(option.text)}</button>`).join('')}</div>`;
  } else if (block.mode === 'matching') {
    interaction = `<div class="source-subhead">Sentences</div>${numberedList(block.sentences)}<div class="source-subhead">Definitions</div>${numberedList(block.definitions)}<div class="answer-group"><div class="response-label">Your matches</div><div class="matching-grid">${block.sentences.map(item => `<label><strong>${esc(item.bold)}</strong><select data-match="${id}" data-key="${esc(item.label)}"><option value="">Choose a letter</option>${block.definitions.map(def => `<option value="${esc(def.label)}" ${current?.[item.label] === def.label ? 'selected' : ''}>${esc(def.label)} · ${esc(def.text)}</option>`).join('')}</select></label>`).join('')}</div></div>`;
  } else if (block.mode === 'paired-choice') {
    interaction = `<div class="question-list">${block.questions.map(item => `<div class="question"><p><span class="source-label">${esc(item.label)}</span>${esc(item.before)}<em>${esc(item.options.join(' / '))}</em>${esc(item.after)}</p><div class="pair-options">${item.options.map((option, index) => `<button data-action="pair" data-id="${id}" data-key="${item.label}" data-value="${index}" class="mini-choice ${current?.[item.label] === String(index) ? 'selected' : ''}" aria-pressed="${current?.[item.label] === String(index)}">${esc(option)}</button>`).join('')}</div></div>`).join('')}</div>`;
  } else if (block.mode === 'word-mark') {
    interaction = `<div class="mark-toolbar"><button data-action="mark-tool" data-value="repeat" data-id="${id}" class="${markTool === 'repeat' ? 'active' : ''}" aria-pressed="${markTool === 'repeat'}">Underline repeated words</button><button data-action="mark-tool" data-value="stress" data-id="${id}" class="${markTool === 'stress' ? 'active' : ''}" aria-pressed="${markTool === 'stress'}">Circle stressed words</button></div><div class="mark-sentences">${block.questions.map(item => `<div class="mark-sentence"><span class="source-label">${esc(item.label)}</span><span>${item.text.split(/(\s+)/).map((token, index) => /^\s+$/.test(token) ? esc(token) : `<button data-action="mark-word" data-id="${id}" data-key="${item.label}:${index}" class="mark-word ${(current?.[`${item.label}:${index}`] || []).join(' ')}" aria-label="Mark ${esc(token)}">${esc(token)}</button>`).join('')}</span></div>`).join('')}</div>`;
  } else if (block.mode === 'cloze') {
    interaction = `<div class="question-list">${block.questions.map(item => {
      const [before, after] = item.text.split('________');
      return `<label class="cloze-row"><span class="source-label">${esc(item.label)}</span><span>${esc(before)}<input data-cloze="${id}" data-key="${item.label}" type="text" value="${esc(current?.[item.label] || '')}" aria-label="Exercise ${esc(block.number)}, sentence ${esc(item.label)}" autocomplete="off">${esc(after)}</span></label>`;
    }).join('')}</div>`;
  } else if (block.mode === 'rank') {
    const order = Array.isArray(current) ? current : block.items.map(item => item.label);
    interaction = `<div class="answer-group"><div class="response-label">Your order</div><ol class="rank-list">${order.map((letter, index) => { const item = block.items.find(part => part.label === letter); return `<li draggable="true" data-rank-index="${index}"><span class="rank-index">${index + 1}</span><span><b>${esc(letter)}</b> ${esc(item?.text || '')}</span><span class="rank-controls"><button data-action="up" data-id="${id}" data-index="${index}" aria-label="Move ${esc(letter)} up" ${index === 0 ? 'disabled' : ''}>↑</button><button data-action="down" data-id="${id}" data-index="${index}" aria-label="Move ${esc(letter)} down" ${index === order.length - 1 ? 'disabled' : ''}>↓</button></span></li>`; }).join('')}</ol></div>`;
  } else if (block.questions) {
    interaction = `<div class="question-list">${block.questions.map(item => `<div class="question"><p><span class="source-label">${esc(item.label)}</span>${esc(item.text)}</p>${textResponse(`${id}-${item.label}`, 'Your answer', current?.[item.label] || '')}</div>`).join('')}</div>`;
  } else {
    interaction = textResponse(id, 'Your answer', current || '');
  }
  const grammar = block.grammar ? `<div class="source-box"><h4>${esc(block.grammar.heading)}</h4>${block.grammar.sentences.map((sentence, index) => `<p><em>${highlighted(sentence, block.grammar.bold?.[index])}</em></p>`).join('')}</div>` : '';
  const support = block.support ? `<div class="source-box comment"><h4>${esc(block.support.heading)}</h4><p>${esc(block.support.text)}</p><small>${esc(block.support.note)}</small></div>` : '';
  const reviewed = state.reviews[id];
  const judged = reviewed ? reviewParts(block).filter(part => reviewed.verdicts?.[part.key]).length : 0;
  return `<article class="activity" id="${id}"><div class="activity-top"><span class="activity-number">${esc(block.number)}</span>${block.media ? `<span class="media-tag">◧ ${esc(block.media)}</span>` : ''}<span class="completion ${completed(page, block) ? 'done' : ''}">${completed(page, block) ? '✓ Answered' : 'To do'}${reviewed ? ` · Checked ${judged}/${reviewParts(block).length}` : ''}</span><button class="reset-exercise" data-action="reset-exercise" data-id="${id}" aria-label="Reset exercise ${esc(block.number)}">Reset</button></div><p class="instruction">${esc(block.instruction)}</p>${block.quote ? `<blockquote>${esc(block.quote)}</blockquote>` : ''}${grammar}<fieldset class="response-area" ${reviewMode ? 'disabled' : ''}>${interaction}</fieldset>${support}${block.note ? `<p class="source-note">${esc(block.note)}</p>` : ''}${renderReview(id, block)}</article>`;
}

function renderBlock(page, block) {
  if (block.type === 'heading') return `<h2 class="book-heading">${esc(block.text)}${block.subtitle ? ` <span>${esc(block.subtitle)}</span>` : ''}</h2>`;
  if (block.type === 'image') return `<figure class="source-image ${esc(block.presentation || '')}"><button data-action="image" data-src="${esc(block.src)}" aria-label="Enlarge original image"><img src="${imageUrl(block.src)}" alt="${esc(block.alt)}" loading="lazy"></button>${block.caption ? `<figcaption>${esc(block.caption)}</figcaption>` : ''}${block.transcript ? `<details><summary>Read the infographic text</summary>${block.transcript.map(line => `<p>${esc(line)}</p>`).join('')}</details>` : ''}</figure>`;
  if (block.type === 'reading') return `<section class="reading"><h2 class="book-heading">${esc(block.heading)}</h2><div class="reading-body"><div>${block.paragraphs.map(text => `<p>${esc(text)}</p>`).join('')}</div><img src="${imageUrl(block.image)}" alt="Mark Bezos in firefighter clothing" loading="lazy"></div></section>`;
  if (block.type === 'box') return `<aside class="source-box tips">${block.heading ? `<h3>${esc(block.heading)}</h3>` : ''}${block.paragraphs.map(text => `<p>${esc(text)}</p>`).join('')}${block.bullets ? `<ul>${block.bullets.map(text => `<li>${esc(text)}</li>`).join('')}</ul>` : ''}${block.numbered ? `<ol>${block.numbered.map(text => `<li>${esc(text)}</li>`).join('')}</ol>` : ''}</aside>`;
  if (block.type === 'exercise') return renderExercise(page, block);
  return '';
}

function render() {
  const currentPage = pages.find(page => page.page === state.page);
  const index = pages.indexOf(currentPage);
  const exercises = pages.flatMap(page => page.blocks.filter(block => block.type === 'exercise').map(block => [page.page, block]));
  const count = exercises.filter(([page, block]) => completed(page, block)).length;
  app.innerHTML = `<div class="shell"><aside class="sidebar"><div class="brand"><span class="brand-glyph">S<span>.</span></span><span><strong>STIEBLER</strong><small>English Studio</small></span></div><div class="side-section"><span class="side-label">UNIT 1</span><h2>Working life</h2><p>Faithful digital edition · pages 8–12</p></div><div class="progress-card"><div><span>Your progress</span><strong>${count}/${exercises.length}</strong></div><div class="progress-track"><span style="width:${Math.round(count / exercises.length * 100)}%"></span></div><small>Exercises answered</small></div><nav class="lesson-nav" aria-label="Book pages"><span class="side-label">PAGES</span>${pages.map(page => `<button data-action="page" data-page="${page.page}" class="lesson-link ${page.page === state.page ? 'active' : ''}" ${page.page === state.page ? 'aria-current="page"' : ''}><span class="nav-count">${page.page}</span><span><strong>${esc(page.title)}</strong><small>${page.blocks.filter(block => block.type === 'exercise' && completed(page.page, block)).length}/${page.blocks.filter(block => block.type === 'exercise').length} answered</small></span></button>`).join('')}</nav><div class="side-footer"><button data-action="review-mode" class="side-control review-toggle ${reviewMode ? 'active' : ''}" aria-pressed="${reviewMode}">✓ ${reviewMode ? 'Leave checking mode' : 'Checking mode'}</button><button data-action="export" class="side-control">↓ Download backup</button><button data-action="import" class="side-control">↑ Restore from file</button><button data-action="restore-recent" class="side-control" ${hasRecovery() ? '' : 'disabled'}>↶ Undo last reset / import</button><input id="import-file" type="file" accept="application/json,.json" hidden><small>Progress stays on this computer. Download a backup file regularly; browser data can be cleared.</small></div></aside><main class="main"><header class="topbar"><button class="mobile-menu" data-action="menu" aria-label="Open pages">☰</button><span>STIEBLER <b>/</b> UNIT 1</span><span id="save-status">Saved in this browser</span></header><div class="lesson-wrap"><div class="lesson-heading"><div><span class="eyebrow">STIEBLER / UNIT 1</span><h1>Page ${currentPage.page}</h1></div></div><div class="book-content">${currentPage.blocks.map(block => renderBlock(currentPage.page, block)).join('')}</div><div class="lesson-bottom"><button data-action="previous" ${index === 0 ? 'disabled' : ''}>← Previous page</button><button data-action="next" ${index === pages.length - 1 ? 'disabled' : ''}>Next page →</button></div><footer>Text follows the scanned source. Layout and response controls have been adapted for study. Original images are cropped from the scanned copy.</footer></div></main></div><dialog id="image-dialog"><button data-action="close-image" class="dialog-close" aria-label="Close image">×</button><img alt="Enlarged original image"></dialog>`;
  document.title = `Page ${currentPage.page} · ${currentPage.title} · Stiebler`;
}

function setAnswer(id, value) { state.answers[id] = value; save(); }
function setPart(id, key, value) { setAnswer(id, { ...(answer(id) || {}), [key]: value }); }
function move(id, from, to) {
  const items = [...(answer(id) || pages.find(page => page.page === 12).blocks.find(block => block.mode === 'rank').items.map(item => item.label))];
  if (to < 0 || to >= items.length) return;
  items.splice(to, 0, items.splice(from, 1)[0]);
  setAnswer(id, items); render(); document.getElementById(id)?.scrollIntoView({ block: 'center' });
}

app.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'page' || action === 'previous' || action === 'next') {
    const index = pages.findIndex(page => page.page === state.page);
    state.page = action === 'page' ? Number(button.dataset.page) : pages[index + (action === 'next' ? 1 : -1)].page;
    save(); render(); window.scrollTo(0, 0);
  } else if (action === 'menu') document.querySelector('.sidebar').classList.toggle('open');
  else if (action === 'review-mode') { reviewMode = !reviewMode; render(); }
  else if (action === 'start-review') {
    state.reviews[id] = { startedAt: new Date().toISOString(), original: structuredClone(answer(id) ?? null), verdicts: {}, notes: {} };
    save(); render(); document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }
  else if (action === 'verdict') {
    const review = state.reviews[id];
    if (!review) return;
    const key = button.dataset.key;
    if (button.dataset.value) review.verdicts[key] = button.dataset.value;
    else delete review.verdicts[key];
    save(); render(); document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }
  else if (action === 'reset-exercise') {
    if (!Object.hasOwn(state.answers, id) && !Object.hasOwn(state.reviews, id)) return;
    if (!window.confirm('Reset this exercise? Its answers and checking notes will be removed. You can undo the last reset from the sidebar.')) return;
    if (!saveRecovery()) { alert('Could not create a recovery copy. Download a backup before resetting.'); return; }
    delete state.answers[id]; delete state.reviews[id]; save(); render(); document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }
  else if (action === 'choice') { setAnswer(id, button.dataset.value); render(); document.getElementById(id)?.scrollIntoView({ block: 'center' }); }
  else if (action === 'pair') { setPart(id, button.dataset.key, button.dataset.value); render(); document.getElementById(id)?.scrollIntoView({ block: 'center' }); }
  else if (action === 'mark-tool') { markTool = button.dataset.value; render(); document.getElementById(id)?.scrollIntoView({ block: 'center' }); }
  else if (action === 'mark-word') { const key = button.dataset.key; const marks = new Set(answer(id)?.[key] || []); if (marks.has(markTool)) marks.delete(markTool); else marks.add(markTool); const next = { ...(answer(id) || {}) }; if (marks.size) next[key] = [...marks]; else delete next[key]; setAnswer(id, next); render(); document.getElementById(id)?.scrollIntoView({ block: 'center' }); }
  else if (action === 'up' || action === 'down') { const from = Number(button.dataset.index); move(id, from, from + (action === 'up' ? -1 : 1)); }
  else if (action === 'image') { const dialog = document.querySelector('#image-dialog'); dialog.querySelector('img').src = imageUrl(button.dataset.src); dialog.showModal(); }
  else if (action === 'close-image') document.querySelector('#image-dialog').close();
  else if (action === 'export') downloadBackup();
  else if (action === 'import') document.querySelector('#import-file').click();
  else if (action === 'restore-recent') {
    try {
      const previous = JSON.parse(localStorage.getItem(RECOVERY_KEY));
      if (!previous?.answers || !previous?.reviews) throw new Error('Missing recovery data');
      if (!window.confirm('Restore the state from before the last reset or import? Your current state will be saved as the new undo copy.')) return;
      saveRecovery();
      const restored = normalizeProgress(previous, pages.map(page => page.page));
      Object.assign(state, restored); save(); render();
    } catch { alert('No usable recovery copy was found. Restore from a downloaded backup file.'); }
  }
});

app.addEventListener('input', event => {
  const element = event.target;
  if (element.dataset.answer) {
    const [id, part] = element.dataset.answer.match(/^(p\d+-ex\w+)(?:-(.+))?$/)?.slice(1) || [];
    if (part) setPart(id, part, element.value); else setAnswer(id, element.value);
  }
  if (element.dataset.cloze) setPart(element.dataset.cloze, element.dataset.key, element.value);
  if (element.dataset.reviewNote) { state.reviews[element.dataset.reviewNote].notes[element.dataset.key] = element.value; save(); }
});
app.addEventListener('change', async event => {
  const element = event.target;
  if (element.dataset.match) setPart(element.dataset.match, element.dataset.key, element.value);
  if (element.id === 'import-file' && element.files?.[0]) {
    try {
      const file = JSON.parse(await element.files[0].text());
      if (![1, 2].includes(file.version) || !file.answers || typeof file.answers !== 'object' || Array.isArray(file.answers)) throw new Error('Invalid backup');
      if (!window.confirm('Restore this backup? Current answers will be replaced, with an undo copy kept in this browser.')) return;
      if (!saveRecovery()) { alert('Could not create a recovery copy. Download a backup before importing.'); return; }
      Object.assign(state, normalizeProgress(file, pages.map(page => page.page)));
      save(); render(); alert('Backup restored.');
    } catch { alert('This answer file could not be imported.'); }
  }
});
let dragged = null;
app.addEventListener('dragstart', event => { const item = event.target.closest('[data-rank-index]'); if (item) dragged = Number(item.dataset.rankIndex); });
app.addEventListener('dragover', event => { if (event.target.closest('[data-rank-index]')) event.preventDefault(); });
app.addEventListener('drop', event => { const item = event.target.closest('[data-rank-index]'); if (item && dragged !== null) { event.preventDefault(); move('p12-ex1', dragged, Number(item.dataset.rankIndex)); dragged = null; } });
render();
