import './style.css';
import { lessons } from './content.js';

const STORAGE_KEY = 'stiebler-study-v1';
const app = document.querySelector('#app');
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
let saved;
try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { saved = {}; }
let state = { lesson: saved.lesson || lessons[0].id, answers: saved.answers || {} };
if (!lessons.some(lesson => lesson.id === state.lesson)) state.lesson = lessons[0].id;

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const status = document.querySelector('#save-status');
  if (status) status.textContent = 'Salvo neste navegador';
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
  if (lesson.feature === 'story') return `<div class="feature story"><span class="feature-label">A PESSOA POR TRÁS DA PALESTRA</span><h2>Mark Bezos</h2><p>Depois de uma carreira em publicidade, ele passou a trabalhar na Robin Hood, organização de combate à pobreza em Nova York. Também é bombeiro voluntário em Westchester County.</p><p>Ao observar atos de coragem e generosidade, ele concluiu que até as pequenas contribuições podem ter grande valor.</p><div class="feature-bottom"><span>PUBLICIDADE</span><b>→</b><span>TRABALHO SOCIAL</span><b>+</b><span>BOMBEIRO VOLUNTÁRIO</span></div></div>`;
  if (lesson.feature === 'words') return `<div class="feature words"><span class="feature-label">DICA DE ESCUTA</span><h2>Escute o que se repete.</h2><p>Na fala natural, palavras novas aparecem em ritmo rápido. Preste atenção às palavras enfatizadas e repetidas; elas ajudam a identificar a ideia principal.</p><div class="sound-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`;
  if (lesson.feature === 'timeline') return `<div class="feature timeline"><span class="feature-label">A HISTÓRIA EM CENA</span><div class="timeline-points"><div><strong>01</strong><span>Um chamado de incêndio</span></div><div><strong>02</strong><span>Dois voluntários chegam</span></div><div><strong>03</strong><span>Uma tarefa inesperada</span></div><div><strong>04</strong><span>Uma lição sobre ajudar</span></div></div><p>Acompanhe o vídeo com o professor para preencher os detalhes.</p></div>`;
  if (lesson.feature === 'quote') return `<div class="feature quote"><span class="feature-label">MENSAGEM CENTRAL</span><blockquote>Don’t wait.</blockquote><p>O momento de oferecer ajuda pode ser agora, mesmo que a contribuição pareça pequena.</p><div class="tip">PARA FALAR EM PÚBLICO <span>Use suas palavras · fale sobre o que conhece · deixe sua personalidade aparecer</span></div></div>`;
  return `<div class="feature career"><span class="feature-label">PROFISSÃO EM FOCO</span><h2>Occupational therapist</h2><p>Ajuda pessoas com lesões ou deficiências a recuperar habilidades e realizar tarefas do dia a dia. Pode atender em casa, clínica ou hospital.</p><div class="stat-grid"><div><strong>35.902</strong><span>profissionais no Reino Unido em 2015</span></div><div><strong>3 anos</strong><span>de formação</span></div><div><strong>50%</strong><span>do tempo, em média, nas casas dos pacientes</span></div><div><strong>£21.388–40.000</strong><span>faixa salarial indicada no material</span></div></div></div>`;
}

function renderActivity(activity) {
  let body = '';
  const answer = answerFor(activity.id);
  if (activity.type === 'choice') {
    body = `<div class="choices">${activity.options.map((option, index) => `<button class="choice ${answer === index ? 'selected' : ''}" data-action="choose" data-id="${activity.id}" data-index="${index}" aria-pressed="${answer === index}"><span class="choice-index">${String.fromCharCode(65 + index)}</span>${esc(option)}</button>`).join('')}</div>${typeof answer === 'number' ? `<p class="feedback ${answer === activity.answer ? 'right' : 'try'}">${answer === activity.answer ? '✓ Correto. Pode seguir.' : 'Ainda não. Releia o conteúdo ou confirme com o professor.'}</p>` : ''}`;
  } else if (activity.type === 'text') {
    body = `<label class="sr-only" for="answer-${activity.id}">Sua resposta para ${esc(activity.title)}</label><textarea id="answer-${activity.id}" data-id="${activity.id}" data-kind="text" placeholder="Escreva sua resposta aqui…">${esc(answer || '')}</textarea>${activity.hint ? `<p class="hint">${esc(activity.hint)}</p>` : ''}`;
  } else if (activity.type === 'match') {
    const definitions = [...activity.pairs.map(pair => pair[1])].sort((a, b) => a.localeCompare(b, 'pt'));
    body = `<div class="match-grid">${activity.pairs.map(([word, definition], index) => `<div class="match-row"><strong>${esc(word)}</strong><label class="sr-only" for="match-${index}">Significado de ${esc(word)}</label><select id="match-${index}" data-id="${activity.id}" data-kind="match" data-word="${esc(word)}"><option value="">Escolha o significado</option>${definitions.map(item => `<option value="${esc(item)}" ${answer?.[word] === item ? 'selected' : ''}>${esc(item)}</option>`).join('')}</select>${answer?.[word] ? `<span class="match-result ${answer[word] === definition ? 'right' : 'try'}">${answer[word] === definition ? '✓' : '↻'}</span>` : ''}</div>`).join('')}</div><p class="hint">O símbolo ao lado mostra se a associação está correta.</p>`;
  } else if (activity.type === 'cloze') {
    body = `<div class="cloze-list">${activity.lines.map((line, index) => `<label><span>${esc(line)}</span><input type="text" data-id="${activity.id}" data-kind="cloze" data-index="${index}" value="${esc(answer?.[index] || '')}" placeholder="Palavra ${index + 1}" autocomplete="off"></label>`).join('')}</div><p class="hint">Compare as respostas com o áudio e com seu professor.</p>`;
  } else if (activity.type === 'rank') {
    const items = Array.isArray(answer) ? answer : activity.items;
    body = `<ol class="rank-list">${items.map((item, index) => `<li draggable="true" data-rank-index="${index}"><span class="rank-number">${index + 1}</span><span>${esc(item)}</span><span class="rank-actions"><button data-action="rank-up" data-id="${activity.id}" data-index="${index}" aria-label="Mover ${esc(item)} para cima" ${index === 0 ? 'disabled' : ''}>↑</button><button data-action="rank-down" data-id="${activity.id}" data-index="${index}" aria-label="Mover ${esc(item)} para baixo" ${index === items.length - 1 ? 'disabled' : ''}>↓</button></span></li>`).join('')}</ol>`;
  }
  return `<article class="activity" id="${activity.id}"><div class="activity-top"><span class="activity-number">${activity.number}</span><span class="activity-tag">${esc(activity.tag)}</span><span class="completion ${isComplete(activity) ? 'done' : ''}">${isComplete(activity) ? '✓ Feito' : 'Pendente'}</span></div><h3>${esc(activity.title)}</h3><p class="prompt">${esc(activity.prompt)}</p>${body}</article>`;
}

function render() {
  const lesson = lessons.find(item => item.id === state.lesson);
  const lessonIndex = lessons.indexOf(lesson);
  const all = lessons.flatMap(item => item.activities);
  const completed = all.filter(isComplete).length;
  app.innerHTML = `<div class="shell"><aside class="sidebar"><a class="brand" href="#inicio" aria-label="Stiebler, início"><span class="brand-glyph">S<span>.</span></span><span><strong>STIEBLER</strong><small>English Studio</small></span></a><div class="side-section"><span class="side-label">SEU CURSO</span><h2>Working life<span class="title-dot">.</span></h2><p>Unidade 01 · protótipo digital</p></div><div class="progress-card"><div><span>Seu progresso</span><strong>${completed}/${all.length}</strong></div><div class="progress-track"><span style="width:${Math.round(completed / all.length * 100)}%"></span></div><small>Atividades respondidas</small></div><nav class="lesson-nav" aria-label="Páginas digitalizadas"><span class="side-label">LIÇÕES</span>${lessons.map((item, index) => `<button data-action="lesson" data-id="${item.id}" class="lesson-link ${item.id === lesson.id ? 'active' : ''}" ${item.id === lesson.id ? 'aria-current="page"' : ''}><span class="nav-count">${String(index + 1).padStart(2, '0')}</span><span><strong>${esc(item.title)}</strong><small>Página ${item.page} · ${item.activities.filter(isComplete).length}/${item.activities.length} feitas</small></span></button>`).join('')}</nav><div class="side-footer"><button data-action="export" class="side-control">↓ Exportar respostas</button><button data-action="import" class="side-control">↑ Importar respostas</button><input id="import-file" type="file" accept="application/json,.json" hidden><small>As respostas ficam neste navegador. Faça um backup para usá-las em outro dispositivo.</small></div></aside><main class="main"><header class="topbar"><button class="mobile-menu" data-action="menu" aria-label="Abrir lições">☰</button><span>STIEBLER <b>/</b> UNIT 01</span><span id="save-status">Salvo neste navegador</span></header><div class="lesson-wrap"><div class="lesson-heading"><div><span class="eyebrow">${esc(lesson.chapter)} <b>•</b> PÁGINA ${lesson.page}</span><h1>${esc(lesson.title)}<span>.</span></h1><p>${esc(lesson.intro)}</p></div><span class="duration">◷ ${esc(lesson.duration)}</span></div>${feature(lesson)}<div class="section-head"><div><span class="eyebrow">PRATIQUE</span><h2>Atividades desta página</h2></div><span>${lesson.activities.filter(isComplete).length} de ${lesson.activities.length} feitas</span></div><div class="activities">${lesson.activities.map(renderActivity).join('')}</div><div class="lesson-bottom"><button data-action="prev" ${lessonIndex === 0 ? 'disabled' : ''}>← Página anterior</button><button data-action="next" ${lessonIndex === lessons.length - 1 ? 'disabled' : ''}>Próxima página →</button></div><footer>Adaptação pessoal de estudo inspirada nas páginas 8–12 de <em>Keynote Intermediate Student’s Book</em>. Conteúdo e interface independentes da editora. O livro escaneado não é publicado aqui.</footer></div></main></div>`;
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
    link.href = url; link.download = 'stiebler-respostas.json'; link.click();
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
      if (data.version !== 1 || !data.answers || typeof data.answers !== 'object') throw new Error('Formato inválido');
      state = { lesson: lessons.some(item => item.id === data.lesson) ? data.lesson : lessons[0].id, answers: data.answers };
      persist(); render(); alert('Respostas importadas.');
    } catch { alert('Não foi possível importar este arquivo de respostas.'); }
  }
});
let dragIndex = null;
app.addEventListener('dragstart', event => { const row = event.target.closest('[data-rank-index]'); if (row) dragIndex = Number(row.dataset.rankIndex); });
app.addEventListener('dragover', event => { if (event.target.closest('[data-rank-index]')) event.preventDefault(); });
app.addEventListener('drop', event => { const row = event.target.closest('[data-rank-index]'); if (row && dragIndex !== null) { event.preventDefault(); moveRank('p12-rank', dragIndex, Number(row.dataset.rankIndex)); dragIndex = null; } });
render();
