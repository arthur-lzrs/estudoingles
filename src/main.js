import './style.css';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker } from 'tesseract.js';
import { getBook, putBook, getPage, putPage, getAllPages, importPages, clearAll } from './storage.js';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const app = document.querySelector('#app');
app.innerHTML = `
  <header class="topbar">
    <div class="brand"><span class="brand-mark">K</span><span><strong>Meu caderno de inglês</strong><small>Keynote Intermediate · espaço pessoal de estudo</small></span></div>
    <div class="top-actions"><span id="saveStatus" class="save-status">Pronto para estudar</span><button id="exportBtn" class="quiet" title="Exportar respostas e transcrições">Exportar backup</button><button id="menuBtn" class="quiet" aria-label="Abrir opções">⋯</button></div>
  </header>
  <main class="layout">
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-head"><span class="eyebrow">MATERIAL</span><button id="closeSidebar" class="icon-btn mobile-only" aria-label="Fechar menu">×</button></div>
      <h1>Seu livro, seu ritmo.</h1>
      <p class="muted">Abra o PDF para acompanhar a aula e responder direto na página.</p>
      <label class="primary file-button">Abrir livro em PDF<input id="pdfInput" type="file" accept="application/pdf,.pdf" hidden></label>
      <div id="bookInfo" class="book-info">Nenhum livro carregado neste navegador.</div>
      <div class="divider"></div>
      <label class="search-label" for="searchInput">Buscar nas transcrições</label>
      <div class="search-row"><input id="searchInput" type="search" placeholder="Palavra ou expressão"/><button id="searchBtn" aria-label="Buscar">⌕</button></div>
      <div id="searchResults" class="search-results"></div>
      <div class="divider"></div>
      <span class="eyebrow">PÁGINAS</span>
      <div id="pageList" class="page-list"><p class="muted">Importe o PDF para ver as páginas.</p></div>
      <div class="sidebar-bottom">Projeto pessoal de estudo. Material original: National Geographic Learning / Cengage. Sem afiliação com a editora.</div>
    </aside>
    <section class="workspace">
      <div id="emptyState" class="empty-state"><div class="empty-icon">✎</div><h2>Um lugar para estudar com o livro aberto</h2><p>As imagens do livro ficam no seu dispositivo. Suas respostas, marcas e transcrições são guardadas neste navegador.</p><label class="primary file-button">Selecionar PDF<input id="pdfInputEmpty" type="file" accept="application/pdf,.pdf" hidden></label><span>Para este livro, use a cópia local Keynote-estudo.pdf gerada pelo script do projeto.</span></div>
      <div id="reader" class="reader hidden">
        <div class="reader-top"><div><span class="eyebrow">LEITURA E EXERCÍCIOS</span><h2 id="pageTitle">Folha 1</h2></div><div class="page-nav"><button id="prevBtn" aria-label="Página anterior">‹</button><label><span>Folha</span><input id="pageInput" type="number" min="1" value="1" aria-label="Número da folha"></label><span id="totalPages">/ 92</span><button id="nextBtn" aria-label="Próxima página">›</button></div></div>
        <div class="tool-row" role="toolbar" aria-label="Ferramentas para responder"><button data-tool="answer" class="tool active" title="Adicionar resposta escrita" aria-label="Resposta escrita">✎ <span>Resposta</span></button><button data-tool="pen" class="tool" title="Escrever ou marcar à mão" aria-label="Caneta">⌁ <span>Caneta</span></button><button data-tool="marker" class="tool" title="Destacar conteúdo" aria-label="Marca-texto">▰ <span>Marca-texto</span></button><button data-tool="line" class="tool" title="Ligar itens" aria-label="Ligar itens">╱ <span>Ligar</span></button><button data-tool="check" class="tool" title="Marcar opção" aria-label="Marcar opção">✓ <span>Marcar</span></button><span class="tool-spacer"></span><button id="undoBtn" class="quiet" title="Desfazer última marca">↶ <span>Desfazer</span></button><button id="leftView" class="icon-btn" title="Ver página esquerda" aria-label="Ver página esquerda">◧</button><button id="spreadView" class="icon-btn" title="Ver as duas páginas" aria-label="Ver as duas páginas">▣</button><button id="rightView" class="icon-btn" title="Ver página direita" aria-label="Ver página direita">◨</button><button id="zoomOut" class="icon-btn" title="Reduzir">−</button><span id="zoomValue">100%</span><button id="zoomIn" class="icon-btn" title="Ampliar">+</button></div>
        <div id="notice" class="notice hidden" role="status"></div>
        <div id="pageScroll" class="page-scroll"><div id="pageStage" class="page-stage"><canvas id="pdfCanvas"></canvas><svg id="drawingLayer" aria-label="Marcas sobre a página"></svg><div id="answerLayer"></div></div></div>
        <div class="reader-footer">Clique na página com <strong>Resposta</strong> para criar um campo. Use <strong>Ligar</strong> para associar itens. As alterações são salvas automaticamente.</div>
      </div>
    </section>
    <aside class="study-panel" id="studyPanel"><div class="panel-tabs"><button id="tabActivities" class="active">Atividades</button><button id="tabText">Texto OCR</button></div><div id="activityView" class="panel-body"><div class="panel-intro"><span class="panel-icon">◎</span><h3>Enquanto você estuda</h3><p>Use as ferramentas sobre a página para preencher lacunas, assinalar alternativas, ligar palavras e anotar respostas abertas.</p></div><div id="detectedTypes" class="detected-types"></div><button id="ocrPageBtn" class="secondary">Transcrever esta folha</button><button id="ocrAllBtn" class="quiet full">Transcrever o livro inteiro</button><div id="ocrProgress" class="ocr-progress"></div><p class="small muted">O OCR roda no seu navegador. Confira o resultado: páginas escaneadas podem gerar erros, especialmente perto da dobra e em textos pequenos.</p></div><div id="textView" class="panel-body hidden"><h3>Texto desta folha</h3><p class="small muted">Você pode corrigir o reconhecimento abaixo. O texto corrigido entra na busca.</p><textarea id="ocrText" placeholder="Transcreva a folha para criar texto pesquisável..." spellcheck="false"></textarea><button id="saveTextBtn" class="secondary">Salvar texto</button></div></aside>
  </main>
  <div id="menu" class="menu hidden"><button id="importBtn">Importar backup</button><button id="replaceBtn">Trocar PDF</button><button id="clearBtn">Apagar dados deste navegador</button><input id="backupInput" type="file" accept="application/json,.json" hidden></div>
  <div id="toast" class="toast hidden" role="status"></div>
`;

const $ = id => document.getElementById(id);
const state = { pdf: null, book: null, number: 1, page: { marks: [], answers: [], text: '' }, tool: 'answer', zoom: window.innerWidth < 720 ? 2 : 1, side: window.innerWidth < 720 ? 'left' : 'spread', drawing: null, busy: false, renderSeq: 0, worker: null, ocrCancel: false };
const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.remove('hidden');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('toast').classList.add('hidden'), 4200);
}

function status(message) { $('saveStatus').textContent = message; }
function showNotice(message) { $('notice').textContent = message; $('notice').classList.remove('hidden'); }
function hideNotice() { $('notice').classList.add('hidden'); }

async function savePage(number = state.number, page = state.page) {
  if (!state.pdf) return;
  try {
    status('Salvando…');
    await putPage(number, page);
    status('Salvo neste navegador');
  } catch (error) {
    status('Erro ao salvar');
    toast(`Não foi possível salvar: ${error.message}`);
  }
}

async function loadPdf(blob, name, persist = true) {
  try {
    hideNotice();
    status('Abrindo livro…');
    const bytes = await blob.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
    state.pdf = pdf;
    state.book = { name, blob, count: pdf.numPages };
    const metadata = await pdf.getMetadata().catch(() => null);
    if (persist) {
      try { await putBook(state.book); }
      catch { toast('O livro abriu, mas o navegador não conseguiu guardá-lo. Reimporte o PDF na próxima visita.'); }
    }
    $('emptyState').classList.add('hidden');
    $('reader').classList.remove('hidden');
    $('bookInfo').textContent = `${name} · ${pdf.numPages} folhas escaneadas`;
    $('totalPages').textContent = `/ ${pdf.numPages}`;
    $('pageInput').max = pdf.numPages;
    buildPageList();
    await goTo(clamp(Number(localStorage.getItem('keynote-last-page')) || 1, 1, pdf.numPages));
    if (/xerox/i.test(metadata?.info?.Producer || '')) showNotice('Este escaneamento pode aparecer incompleto aqui. Gere e abra Keynote-estudo.pdf conforme o README.');
    status('Pronto para estudar');
    toast('Livro aberto. Suas alterações ficam salvas neste navegador.');
  } catch (error) {
    status('Não foi possível abrir o PDF');
    toast(`Erro ao abrir o PDF: ${error.message}`);
  }
}

function buildPageList() {
  const list = $('pageList');
  list.innerHTML = '';
  for (let n = 1; n <= state.pdf.numPages; n++) {
    const button = document.createElement('button');
    button.className = 'page-item';
    button.dataset.page = n;
    button.innerHTML = `<span>Folha ${n}</span><small>${n > 2 ? `Livro ${n * 2 - 4}–${n * 2 - 3}` : 'Capa e início'}</small>`;
    button.addEventListener('click', () => goTo(n));
    list.append(button);
  }
}

async function goTo(number) {
  if (!state.pdf || number < 1 || number > state.pdf.numPages) return;
  state.number = number;
  localStorage.setItem('keynote-last-page', String(number));
  state.page = (await getPage(number)) || { marks: [], answers: [], text: '' };
  state.page.marks ||= [];
  state.page.answers ||= [];
  state.page.text ||= '';
  $('pageTitle').textContent = number > 2 ? `Folha ${number} · livro ${number * 2 - 4}–${number * 2 - 3}` : `Folha ${number}`;
  $('pageInput').value = number;
  $('prevBtn').disabled = number === 1;
  $('nextBtn').disabled = number === state.pdf.numPages;
  document.querySelectorAll('.page-item').forEach(el => el.classList.toggle('selected', Number(el.dataset.page) === number));
  document.querySelector('.page-item.selected')?.scrollIntoView({ block: 'nearest' });
  $('ocrText').value = state.page.text;
  updateDetectedTypes();
  drawAnnotations();
  await renderPage();
  if (window.innerWidth < 1000) $('sidebar').classList.remove('open');
}

async function renderPage() {
  if (!state.pdf) return;
  const seq = ++state.renderSeq;
  const number = state.number;
  const pdfPage = await state.pdf.getPage(number);
  const viewport = pdfPage.getViewport({ scale: 1 });
  const scroll = $('pageScroll');
  const available = Math.max(300, scroll.clientWidth - 48);
  const displayWidth = Math.min(available, 1400) * state.zoom;
  const displayScale = displayWidth / viewport.width;
  const pixelScale = displayScale * Math.min(window.devicePixelRatio || 1, 1.5);
  const output = pdfPage.getViewport({ scale: pixelScale });
  const canvas = $('pdfCanvas');
  const stage = $('pageStage');
  const displayHeight = viewport.height * displayScale;
  stage.style.width = `${displayWidth}px`;
  stage.style.height = `${displayHeight}px`;
  canvas.style.width = `${displayWidth}px`;
  canvas.style.height = `${displayHeight}px`;
  canvas.width = Math.ceil(output.width);
  canvas.height = Math.ceil(output.height);
  $('drawingLayer').setAttribute('viewBox', `0 0 ${viewport.width} ${viewport.height}`);
  $('drawingLayer').setAttribute('width', displayWidth);
  $('drawingLayer').setAttribute('height', displayHeight);
  state.pageWidth = viewport.width;
  state.pageHeight = viewport.height;
  drawAnnotations();
  try {
    await pdfPage.render({ canvasContext: canvas.getContext('2d'), canvas, viewport: output }).promise;
    if (seq !== state.renderSeq) return;
    $('zoomValue').textContent = `${Math.round(state.zoom * 100)}%`;
    if (state.side === 'left') scroll.scrollLeft = 0;
    if (state.side === 'right') scroll.scrollLeft = scroll.scrollWidth - scroll.clientWidth;
  } catch (error) {
    if (seq === state.renderSeq) toast(`Não foi possível renderizar a folha: ${error.message}`);
  }
}

function point(event) {
  const rect = $('pageStage').getBoundingClientRect();
  return { x: clamp((event.clientX - rect.left) / rect.width, 0, 1), y: clamp((event.clientY - rect.top) / rect.height, 0, 1) };
}

function svg(tag, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

function drawAnnotations() {
  const layer = $('drawingLayer');
  layer.replaceChildren();
  const width = state.pageWidth || 1191;
  const height = state.pageHeight || 842;
  for (const mark of state.page.marks) {
    if (mark.type === 'pen' || mark.type === 'marker') {
      if (!mark.points?.length) continue;
      const path = mark.points.map((p, i) => `${i ? 'L' : 'M'}${p.x * width} ${p.y * height}`).join(' ');
      layer.append(svg('path', { d: path, fill: 'none', stroke: mark.type === 'marker' ? '#f4d23b' : '#c51b36', 'stroke-width': mark.type === 'marker' ? 18 : 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: mark.type === 'marker' ? .48 : 1 }));
    } else if (mark.type === 'line') {
      layer.append(svg('line', { x1: mark.start.x * width, y1: mark.start.y * height, x2: mark.end.x * width, y2: mark.end.y * height, stroke: '#c51b36', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
    } else if (mark.type === 'check') {
      layer.append(svg('text', { x: mark.at.x * width, y: mark.at.y * height, fill: '#c51b36', 'font-size': 24, 'font-weight': 800, 'text-anchor': 'middle' })).textContent = '✓';
    }
  }
  const answers = $('answerLayer');
  answers.replaceChildren();
  for (const answer of state.page.answers) {
    const pageNumber = state.number;
    const pageData = state.page;
    const box = document.createElement('div');
    box.className = 'answer-box';
    box.style.left = `${answer.x * 100}%`;
    box.style.top = `${answer.y * 100}%`;
    box.innerHTML = `<textarea aria-label="Resposta escrita" placeholder="Sua resposta..."></textarea><button aria-label="Remover resposta" title="Remover resposta">×</button>`;
    const input = box.querySelector('textarea');
    input.value = answer.text || '';
    input.addEventListener('input', () => { answer.text = input.value; clearTimeout(input.saveTimer); input.saveTimer = setTimeout(() => savePage(pageNumber, pageData), 400); });
    box.querySelector('button').addEventListener('click', async event => { event.stopPropagation(); state.page.answers = state.page.answers.filter(item => item.id !== answer.id); drawAnnotations(); await savePage(); });
    answers.append(box);
  }
}

function setTool(tool) {
  state.tool = tool;
  document.querySelectorAll('[data-tool]').forEach(button => button.classList.toggle('active', button.dataset.tool === tool));
  $('pageStage').dataset.tool = tool;
}

function pointerDown(event) {
  if (event.target.closest?.('.answer-box')) return;
  if (!state.pdf || event.button !== 0) return;
  const at = point(event);
  if (state.tool === 'answer') {
    const answer = { id: crypto.randomUUID(), x: Math.min(at.x, .72), y: Math.min(at.y, .91), text: '' };
    state.page.answers.push(answer);
    drawAnnotations();
    savePage();
    [...$('answerLayer').querySelectorAll('textarea')].at(-1)?.focus();
  } else if (state.tool === 'check') {
    state.page.marks.push({ type: 'check', at });
    drawAnnotations();
    savePage();
  } else {
    state.drawing = state.tool === 'line' ? { type: 'line', start: at, end: at } : { type: state.tool, points: [at] };
    state.page.marks.push(state.drawing);
    $('pageStage').setPointerCapture(event.pointerId);
    drawAnnotations();
  }
}

function pointerMove(event) {
  if (!state.drawing) return;
  const at = point(event);
  if (state.drawing.type === 'line') state.drawing.end = at;
  else state.drawing.points.push(at);
  drawAnnotations();
}

async function pointerUp() {
  if (!state.drawing) return;
  state.drawing = null;
  await savePage();
}

function detectTypes(text) {
  const patterns = [
    ['Lacunas e escrita', /complete (the|these|each)|fill in|write (the|a|your)|\bblanks?\b|________/i],
    ['Múltipla escolha', /choose the (correct|best)|correct option|\([a-c]\)|true or false/i],
    ['Associação', /\bmatch\b|connect|pair (the|each)/i],
    ['Leitura', /\bread (the|this|these)\b|\breading\b/i],
    ['Áudio ou vídeo', /\blisten\b|\bwatch\b|TED talk/i],
    ['Conversa e apresentação', /discuss|work in pairs|work with a partner|presentation/i],
  ];
  return patterns.filter(([, regex]) => regex.test(text)).map(([name]) => name);
}

function updateDetectedTypes() {
  const types = detectTypes(state.page.text);
  $('detectedTypes').innerHTML = state.page.text
    ? `<span class="eyebrow">ENCONTRADO NESTA FOLHA</span>${types.length ? types.map(type => `<span class="type-chip">${esc(type)}</span>`).join('') : '<p class="small muted">Nenhum tipo identificado automaticamente.</p>'}`
    : '<p class="small muted">Transcreva a folha para localizar os tipos de atividade e encontrar palavras na busca.</p>';
}

async function ensureOcrWorker() {
  if (!state.worker) {
    status('Carregando OCR…');
    state.worker = await createWorker('eng', 1, { logger: m => {
      if (m.status === 'recognizing text') $('ocrProgress').textContent = `Reconhecendo texto: ${Math.round(m.progress * 100)}%`;
    }});
  }
  return state.worker;
}

async function recognizePage(number) {
  const pdfPage = await state.pdf.getPage(number);
  const viewport = pdfPage.getViewport({ scale: 1.7 });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await pdfPage.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise;
  const worker = await ensureOcrWorker();
  const texts = [];
  const start = number <= 2 ? [0] : [0, .5];
  for (const left of start) {
    const part = document.createElement('canvas');
    part.width = Math.ceil(canvas.width * (start.length === 1 ? 1 : .5));
    part.height = canvas.height;
    const context = part.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, part.width, part.height);
    context.filter = 'grayscale(1) contrast(1.8)';
    context.drawImage(canvas, Math.floor(canvas.width * left), 0, part.width, part.height, 0, 0, part.width, part.height);
    const result = await worker.recognize(part);
    texts.push(result.data.text.trim());
  }
  return texts.join('\n\n--- Próxima página do livro ---\n\n');
}

async function ocrOne(number) {
  if (!state.pdf || state.busy) return;
  state.busy = true;
  $('ocrPageBtn').disabled = true;
  try {
    showNotice(`Transcrevendo folha ${number}. Isso pode levar alguns minutos na primeira vez.`);
    const text = await recognizePage(number);
    const page = (await getPage(number)) || { marks: [], answers: [], text: '' };
    page.text = text;
    await putPage(number, page);
    if (state.number === number) { state.page.text = text; $('ocrText').value = text; updateDetectedTypes(); }
    toast(`Folha ${number} transcrita. Revise o texto na aba Texto OCR.`);
  } catch (error) { toast(`OCR falhou: ${error.message}`); }
  finally { state.busy = false; $('ocrPageBtn').disabled = false; hideNotice(); $('ocrProgress').textContent = ''; status('Pronto para estudar'); }
}

async function ocrAll() {
  if (!state.pdf || state.busy) return;
  state.busy = true;
  state.ocrCancel = false;
  $('ocrAllBtn').textContent = 'Parar após esta folha';
  try {
    for (let number = 1; number <= state.pdf.numPages; number++) {
      if (state.ocrCancel) break;
      const existing = await getPage(number);
      if (existing?.text?.trim()) continue;
      showNotice(`Transcrevendo folha ${number} de ${state.pdf.numPages}. Mantenha esta aba aberta.`);
      $('ocrProgress').textContent = `${number} / ${state.pdf.numPages}`;
      try {
        const text = await recognizePage(number);
        const page = existing || { marks: [], answers: [], text: '' };
        page.text = text;
        await putPage(number, page);
        if (state.number === number) { state.page.text = text; $('ocrText').value = text; updateDetectedTypes(); }
      } catch (error) { toast(`Folha ${number}: ${error.message}`); }
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    toast(state.ocrCancel ? 'Transcrição pausada. Você pode retomá-la depois.' : 'Transcrição concluída. Revise os textos.');
  } finally { state.busy = false; state.ocrCancel = false; $('ocrAllBtn').textContent = 'Transcrever o livro inteiro'; $('ocrProgress').textContent = ''; hideNotice(); status('Pronto para estudar'); }
}

async function search() {
  const query = $('searchInput').value.trim().toLocaleLowerCase();
  const results = $('searchResults');
  results.replaceChildren();
  if (!query) return;
  const pages = await getAllPages();
  const matches = Object.entries(pages).filter(([, page]) => page?.text?.toLocaleLowerCase().includes(query));
  if (!matches.length) { results.innerHTML = '<p class="small muted">Nenhum resultado nas folhas transcritas.</p>'; return; }
  for (const [number, page] of matches.slice(0, 30)) {
    const text = page.text;
    const index = text.toLocaleLowerCase().indexOf(query);
    const snippet = text.slice(Math.max(0, index - 42), Math.min(text.length, index + query.length + 58)).replace(/\s+/g, ' ');
    const button = document.createElement('button');
    button.className = 'search-result';
    button.innerHTML = `<strong>Folha ${number}</strong><span>${esc(snippet)}</span>`;
    button.addEventListener('click', () => goTo(Number(number)));
    results.append(button);
  }
}

async function exportBackup() {
  const pages = await getAllPages();
  const backup = { format: 'keynote-caderno-v1', exportedAt: new Date().toISOString(), bookName: state.book?.name || null, pages };
  const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `caderno-ingles-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  toast('Backup de respostas e transcrições exportado. Guarde o PDF separadamente.');
}

async function importBackup(file) {
  try {
    const backup = JSON.parse(await file.text());
    if (backup.format !== 'keynote-caderno-v1' || !backup.pages || typeof backup.pages !== 'object') throw new Error('Formato de backup inválido');
    await importPages(backup.pages);
    if (state.pdf) await goTo(state.number);
    toast('Respostas e transcrições importadas.');
  } catch (error) { toast(`Não foi possível importar: ${error.message}`); }
}

for (const input of [$('pdfInput'), $('pdfInputEmpty')]) input.addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (state.pdf && state.book?.name !== file.name) {
    if (!confirm('Trocar o PDF? As respostas existentes continuam associadas aos números das folhas. Exporte um backup antes se for outro livro.')) return;
  }
  await loadPdf(file, file.name);
  input.value = '';
});

document.querySelectorAll('[data-tool]').forEach(button => button.addEventListener('click', () => setTool(button.dataset.tool)));
$('pageStage').addEventListener('pointerdown', pointerDown);
$('pageStage').addEventListener('pointermove', pointerMove);
$('pageStage').addEventListener('pointerup', pointerUp);
$('pageStage').addEventListener('pointercancel', pointerUp);
$('prevBtn').addEventListener('click', () => goTo(state.number - 1));
$('nextBtn').addEventListener('click', () => goTo(state.number + 1));
$('pageInput').addEventListener('change', event => goTo(Number(event.target.value)));
$('pageInput').addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); goTo(Number(event.target.value)); event.target.blur(); } });
function setSide(side) {
  state.side = side;
  state.zoom = side === 'spread' ? 1 : 2;
  for (const [name, button] of [['left','leftView'],['spread','spreadView'],['right','rightView']]) $(button).classList.toggle('selected-view', name === side);
  renderPage();
}
$('leftView').addEventListener('click', () => setSide('left'));
$('spreadView').addEventListener('click', () => setSide('spread'));
$('rightView').addEventListener('click', () => setSide('right'));
$('zoomIn').addEventListener('click', () => { state.zoom = clamp(state.zoom + .2, .6, 2.4); renderPage(); });
$('zoomOut').addEventListener('click', () => { state.zoom = clamp(state.zoom - .2, .6, 2.4); renderPage(); });
$('undoBtn').addEventListener('click', async () => { if (state.page.marks.length) { state.page.marks.pop(); drawAnnotations(); await savePage(); } else toast('Nenhuma marca para desfazer. Respostas escritas podem ser removidas pelo ×.'); });
$('ocrPageBtn').addEventListener('click', () => ocrOne(state.number));
$('ocrAllBtn').addEventListener('click', () => state.busy ? state.ocrCancel = true : ocrAll());
$('saveTextBtn').addEventListener('click', async () => { state.page.text = $('ocrText').value; await savePage(); updateDetectedTypes(); toast('Texto da folha salvo.'); });
$('searchBtn').addEventListener('click', search);
$('searchInput').addEventListener('keydown', event => { if (event.key === 'Enter') search(); });
$('tabActivities').addEventListener('click', () => { $('activityView').classList.remove('hidden'); $('textView').classList.add('hidden'); $('tabActivities').classList.add('active'); $('tabText').classList.remove('active'); });
$('tabText').addEventListener('click', () => { $('textView').classList.remove('hidden'); $('activityView').classList.add('hidden'); $('tabText').classList.add('active'); $('tabActivities').classList.remove('active'); });
$('exportBtn').addEventListener('click', exportBackup);
$('menuBtn').addEventListener('click', () => $('menu').classList.toggle('hidden'));
$('importBtn').addEventListener('click', () => { $('menu').classList.add('hidden'); $('backupInput').click(); });
$('backupInput').addEventListener('change', event => { if (event.target.files?.[0]) importBackup(event.target.files[0]); event.target.value = ''; });
$('replaceBtn').addEventListener('click', () => { $('menu').classList.add('hidden'); $('pdfInput').click(); });
$('clearBtn').addEventListener('click', async () => { $('menu').classList.add('hidden'); if (confirm('Apagar o PDF, as respostas, marcas e transcrições salvos neste navegador? Esta ação não pode ser desfeita.')) { await clearAll(); localStorage.removeItem('keynote-last-page'); location.reload(); } });
$('closeSidebar').addEventListener('click', () => $('sidebar').classList.remove('open'));
$('pageTitle').addEventListener('click', () => { if (window.innerWidth < 1000) $('sidebar').classList.add('open'); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') { $('menu').classList.add('hidden'); $('sidebar').classList.remove('open'); } if (event.target.matches('input,textarea')) return; if (event.key === 'ArrowRight') goTo(state.number + 1); if (event.key === 'ArrowLeft') goTo(state.number - 1); });
new ResizeObserver(() => { if (state.pdf) { clearTimeout(renderPage.timer); renderPage.timer = setTimeout(renderPage, 150); } }).observe($('pageScroll'));
setSide(state.side);

getBook().then(book => { if (book?.blob) loadPdf(book.blob, book.name, false); }).catch(() => toast('O armazenamento local está indisponível. Abra o PDF para esta sessão.'));
