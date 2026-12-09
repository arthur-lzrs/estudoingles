import './style.css';
import { lessons } from './content.js';

const STORAGE_KEY = 'stiebler-study-v1';
const app = document.querySelector('#app');
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
let saved;
try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { saved = {}; }
let state = { lesson: saved.lesson || lessons[0].id, answers: saved.answers || {} };
if (!lessons.some(lesson => lesson.id === state.lesson)) state.lesson = lessons[0].id;
// Keep answers made with the first Portuguese version of this prototype.
const previousMeanings = {
  'uma carreira que combina com seus objetivos de vida': 'a career that feels right for your aims in life',
  'sentir inveja de algo que outra pessoa tem': 'unhappy because someone has something you want',
  'pessoa proprietária da casa onde mora': 'a person who owns a house or flat',
  'local que oferece refeições gratuitas a quem precisa': 'a place that serves free food to people in need',
  'pessoa que presencia um acontecimento': 'a person who sees an event happen',
  'em chamas': 'on fire',
  'pessoa que trabalha sem receber pagamento': 'a person who works without being paid',
};
const previousPriorities = ['Bom salário', 'Respeito das outras pessoas', 'Segurança no emprego', 'Pouco estresse', 'Boa formação', 'Satisfação em ajudar pessoas', 'Desafio mental ou físico'];
const newPriorities = lessons.find(lesson => lesson.id === 'trabalho').activities.find(activity => activity.id === 'p12-rank').items;
function migrateAnswers(answers) {
  if (answers['p9-match']) answers['p9-match'] = Object.fromEntries(Object.entries(answers['p9-match']).map(([word, meaning]) => [word, previousMeanings[meaning] || meaning]));
  if (Array.isArray(answers['p12-rank'])) answers['p12-rank'] = answers['p12-rank'].map(item => newPriorities[previousPriorities.indexOf(item)] || item);
  return answers;
}
migrateAnswers(state.answers);

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const status = document.querySelector('#save-status');
  if (status) status.textContent = 'Saved in this browser';
}

function answerFor(id) { return state.answers[id]; }
function isComplete(activity) {
  const answer = answerFor(activity.id);
  if (activity.type === 'match') return answer && Object.keys(answer).length === activity.pairs.length;
  if (activity.type === 'cloze') return Array.isArray(answer) && answer.every(value => String(value || '').trim());
  if (activity.type === 'rank') return Array.isArray(answer) && answer.length === activity.items.length;
  return typeof answer === 'number' || Boolean(String(answer || '').trim());
}

function feature(lesson) {
  if (lesson.feature === 'story') return `<div class="feature story"><span class="feature-label">THE PERSON BEHIND THE TALK</span><h2>Mark Bezos</h2><p>After many years in advertising, Mark began working for Robin Hood, a charity fighting poverty in New York City. He is also a volunteer firefighter in Westchester County.</p><p>The courage and generosity he sees around him inspire his message: even small acts of kindness matter.</p><div class="feature-bottom"><span>ADVERTISING</span><b>→</b><span>CHARITY WORK</span><b>+</b><span>VOLUNTEER FIREFIGHTING</span></div></div>`;
  if (lesson.feature === 'words') return `<div class="feature words"><span class="feature-label">LISTENING TIP</span><h2>Listen for repetition.</h2><p>Natural speech moves quickly and includes unfamiliar words. Listen for words the speaker stresses or repeats. They can help you understand the main message.</p><div class="sound-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`;
  if (lesson.feature === 'timeline') return `<div class="feature timeline"><span class="feature-label">THE STORY AT A GLANCE</span><div class="timeline-points"><div><strong>01</strong><span>A fire call</span></div><div><strong>02</strong><span>Two volunteers arrive</span></div><div><strong>03</strong><span>An unexpected task</span></div><div><strong>04</strong><span>A lesson about helping</span></div></div><p>Watch the talk in class to fill in the details.</p></div>`;
  if (lesson.feature === 'quote') return `<div class="feature quote"><span class="feature-label">THE MAIN MESSAGE</span><blockquote>Don’t wait.</blockquote><p>You can make a difference now, even if your contribution seems small.</p><div class="tip">PRESENTATION TIP <span>Use your own words · talk about what you know · let your personality show</span></div></div>`;
  return `<div class="feature career"><span class="feature-label">CAREER PROFILE</span><h2>Occupational therapist</h2><p>Occupational therapists help people with injuries or disabilities recover and manage everyday activities. They work in patients’ homes, clinics and hospitals.</p><div class="stat-grid"><div><strong>35,902</strong><span>occupational therapists in the UK in 2015</span></div><div><strong>3 years</strong><span>of training</span></div><div><strong>50%</strong><span>of their time, on average, in patients’ homes</span></div><div><strong>£21,388–£40,000</strong><span>salary range in the source material</span></div></div></div>`;
}

function renderActivity(activity) {
  let body = '';
  const answer = answerFor(activity.id);
  if (activity.type === 'choice') {
    body = `<div class="choices">${activity.options.map((option, index) => `<button class="choice ${answer === index ? 'selected' : ''}" data-action="choose" data-id="${activity.id}" data-index="${index}" aria-pressed="${answer === index}"><span class="choice-index">${String.fromCharCode(65 + index)}</span>${esc(option)}</button>`).join('')}</div>${typeof answer === 'number' ? `<p class="feedback ${answer === activity.answer ? 'right' : 'try'}">${answer === activity.answer ? '✓ Correct. Well done.' : 'Not quite. Review the lesson or check with your teacher.'}</p>` : ''}`;
  } else if (activity.type === 'text') {
    body = `<label class="sr-only" for="answer-${activity.id}">Your answer to ${esc(activity.title)}</label><textarea id="answer-${activity.id}" data-id="${activity.id}" data-kind="text" placeholder="Write your answer here…">${esc(answer || '')}</textarea>${activity.hint ? `<p class="hint">${esc(activity.hint)}</p>` : ''}`;
  } else if (activity.type === 'match') {
    const definitions = [...activity.pairs.map(pair => pair[1])].sort((a, b) => a.localeCompare(b, 'en'));
    body = `<div class="match-grid">${activity.pairs.map(([word, definition], index) => `<div class="match-row"><strong>${esc(word)}</strong><label class="sr-only" for="match-${index}">Meaning of ${esc(word)}</label><select id="match-${index}" data-id="${activity.id}" data-kind="match" data-word="${esc(word)}"><option value="">Choose a meaning</option>${definitions.map(item => `<option value="${esc(item)}" ${answer?.[word] === item ? 'selected' : ''}>${esc(item)}</option>`).join('')}</select>${answer?.[word] ? `<span class="match-result ${answer[word] === definition ? 'right' : 'try'}">${answer[word] === definition ? '✓' : '↻'}</span>` : ''}</div>`).join('')}</div><p class="hint">The symbol on the right shows whether your match is correct.</p>`;
  } else if (activity.type === 'cloze') {
    body = `<div class="cloze-list">${activity.lines.map((line, index) => `<label><span>${esc(line)}</span><input type="text" data-id="${activity.id}" data-kind="cloze" data-index="${index}" value="${esc(answer?.[index] || '')}" placeholder="Word ${index + 1}" autocomplete="off"></label>`).join('')}</div><p class="hint">Check your answers against the video and with your teacher.</p>`;
  } else if (activity.type === 'rank') {
    const items = Array.isArray(answer) ? answer : activity.items;
    body = `<ol class="rank-list">${items.map((item, index) => `<li draggable="true" data-rank-index="${index}"><span class="rank-number">${index + 1}</span><span>${esc(item)}</span><span class="rank-actions"><button data-action="rank-up" data-id="${activity.id}" data-index="${index}" aria-label="Move ${esc(item)} up" ${index === 0 ? 'disabled' : ''}>↑</button><button data-action="rank-down" data-id="${activity.id}" data-index="${index}" aria-label="Move ${esc(item)} down" ${index === items.length - 1 ? 'disabled' : ''}>↓</button></span></li>`).join('')}</ol>`;
  }
  return `<article class="activity" id="${activity.id}"><div class="activity-top"><span class="activity-number">${activity.number}</span><span class="activity-tag">${esc(activity.tag)}</span><span class="completion ${isComplete(activity) ? 'done' : ''}">${isComplete(activity) ? '✓ Done' : 'To do'}</span></div><h3>${esc(activity.title)}</h3><p class="prompt">${esc(activity.prompt)}</p>${body}</article>`;
}

function render() {
  const lesson = lessons.find(item => item.id === state.lesson);
  const lessonIndex = lessons.indexOf(lesson);
  const all = lessons.flatMap(item => item.activities);
  const completed = all.filter(isComplete).length;
  app.innerHTML = `<div class="shell"><aside class="sidebar"><a class="brand" href="#home" aria-label="Stiebler, home"><span class="brand-glyph">S<span>.</span></span><span><strong>STIEBLER</strong><small>English Studio</small></span></a><div class="side-section"><span class="side-label">YOUR COURSE</span><h2>Working life<span class="title-dot">.</span></h2><p>Unit 01 · digital study preview</p></div><div class="progress-card"><div><span>Your progress</span><strong>${completed}/${all.length}</strong></div><div class="progress-track"><span style="width:${Math.round(completed / all.length * 100)}%"></span></div><small>Activities answered</small></div><nav class="lesson-nav" aria-label="Digital lessons"><span class="side-label">LESSONS</span>${lessons.map((item, index) => `<button data-action="lesson" data-id="${item.id}" class="lesson-link ${item.id === lesson.id ? 'active' : ''}" ${item.id === lesson.id ? 'aria-current="page"' : ''}><span class="nav-count">${String(index + 1).padStart(2, '0')}</span><span><strong>${esc(item.title)}</strong><small>Page ${item.page} · ${item.activities.filter(isComplete).length}/${item.activities.length} answered</small></span></button>`).join('')}</nav><div class="side-footer"><button data-action="export" class="side-control">↓ Export answers</button><button data-action="import" class="side-control">↑ Import answers</button><input id="import-file" type="file" accept="application/json,.json" hidden><small>Your answers stay in this browser. Export a backup to use them on another device.</small></div></aside><main class="main"><header class="topbar"><button class="mobile-menu" data-action="menu" aria-label="Open lessons">☰</button><span>STIEBLER <b>/</b> UNIT 01</span><span id="save-status">Saved in this browser</span></header><div class="lesson-wrap"><div class="lesson-heading"><div><span class="eyebrow">${esc(lesson.chapter)} <b>•</b> PAGE ${lesson.page}</span><h1>${esc(lesson.title)}<span>.</span></h1><p>${esc(lesson.intro)}</p></div><span class="duration">◷ ${esc(lesson.duration)}</span></div>${feature(lesson)}<div class="section-head"><div><span class="eyebrow">PRACTISE</span><h2>Activities on this page</h2></div><span>${lesson.activities.filter(isComplete).length} of ${lesson.activities.length} answered</span></div><div class="activities">${lesson.activities.map(renderActivity).join('')}</div><div class="lesson-bottom"><button data-action="prev" ${lessonIndex === 0 ? 'disabled' : ''}>← Previous page</button><button data-action="next" ${lessonIndex === lessons.length - 1 ? 'disabled' : ''}>Next page →</button></div><footer>Independent study adaptation of pages 8–12 of <em>Keynote Intermediate Student’s Book</em>. This site is not affiliated with the publisher. Scanned pages are not published here.</footer></div></main></div>`;
  document.title = `${lesson.title} · Stiebler English Studio`;
}

function updateAnswer(id, value) {
  state.answers[id] = value;
  persist();
}
function moveRank(id, from, to) {
  const activity = lessons.flatMap(item => item.activities).find(item => item.id === id);
  const items = [...(answerFor(id) || activity.items)];
  if (to < 0 || to >= items.length) return;
  items.splice(to, 0, items.splice(from, 1)[0]);
  updateAnswer(id, items);
  render();
  document.querySelector(`#${id}`)?.scrollIntoView({ block: 'center' });
}
app.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'lesson' || action === 'prev' || action === 'next') {
    const current = lessons.findIndex(item => item.id === state.lesson);
    state.lesson = action === 'lesson' ? id : lessons[current + (action === 'next' ? 1 : -1)].id;
    persist(); render(); window.scrollTo(0, 0);
  } else if (action === 'choose') {
    updateAnswer(id, Number(button.dataset.index)); render();
    document.querySelector(`#${id}`)?.scrollIntoView({ block: 'center' });
  } else if (action === 'rank-up' || action === 'rank-down') {
    const from = Number(button.dataset.index); moveRank(id, from, from + (action === 'rank-up' ? -1 : 1));
  } else if (action === 'menu') {
    document.querySelector('.sidebar')?.classList.toggle('open');
  } else if (action === 'export') {
    const blob = new Blob([JSON.stringify({ version: 1, ...state }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = 'stiebler-answers.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } else if (action === 'import') document.querySelector('#import-file').click();
});
app.addEventListener('input', event => {
  const { id, kind, index } = event.target.dataset;
  if (kind === 'text') updateAnswer(id, event.target.value);
  if (kind === 'cloze') {
    const activity = lessons.flatMap(item => item.activities).find(item => item.id === id);
    const words = [...(answerFor(id) || Array(activity.lines.length).fill(''))];
    words[Number(index)] = event.target.value; updateAnswer(id, words);
  }
});
app.addEventListener('change', async event => {
  if (event.target.dataset.kind === 'match') {
    const { id, word } = event.target.dataset;
    updateAnswer(id, { ...(answerFor(id) || {}), [word]: event.target.value });
    render(); document.querySelector(`#${id}`)?.scrollIntoView({ block: 'center' });
  }
  if (event.target.id === 'import-file') {
    try {
      const data = JSON.parse(await event.target.files[0].text());
      if (data.version !== 1 || !data.answers || typeof data.answers !== 'object') throw new Error('Invalid backup');
      state = { lesson: lessons.some(item => item.id === data.lesson) ? data.lesson : lessons[0].id, answers: migrateAnswers(data.answers) };
      persist(); render(); alert('Answers imported.');
    } catch { alert('This answer file could not be imported.'); }
  }
});
let dragIndex = null;
app.addEventListener('dragstart', event => { const row = event.target.closest('[data-rank-index]'); if (row) dragIndex = Number(row.dataset.rankIndex); });
app.addEventListener('dragover', event => { if (event.target.closest('[data-rank-index]')) event.preventDefault(); });
app.addEventListener('drop', event => { const row = event.target.closest('[data-rank-index]'); if (row && dragIndex !== null) { event.preventDefault(); moveRank('p12-rank', dragIndex, Number(row.dataset.rankIndex)); dragIndex = null; } });
render();
