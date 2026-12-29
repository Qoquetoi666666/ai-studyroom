'use strict';
(() => {
  const D = window.STUDY_DATA;
  if (!D) { document.getElementById('results').textContent = 'Chưa tải được dữ liệu học tập. Hãy tải lại trang khi có mạng.'; return; }
  const PATHS = {
    book:'<path d="M3 4h6a4 4 0 0 1 3 1.5A4 4 0 0 1 15 4h6v15h-6a4 4 0 0 0-3 1.5A4 4 0 0 0 9 19H3z"/><path d="M12 5.5v15"/>',
    checklist:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m7 8 1 1 2-2m-3 7 1 1 2-2m3-5h4m-4 6h4"/>',
    pen:'<path d="m14 4 6 6M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14z"/><path d="M4 14l5 5"/>',
    folder:'<path d="M3 7V4h6l2 3h10v13H3z"/>',
    calc:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h1m3 0h1m3 0h0m-8 4h1m3 0h1m3 0h0m-8 4h1m3 0h1m3 0h0"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .6-1.5 1-1.5 2m0 4h.01"/>',
    arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    moon:'<path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
    'wifi-off':'<path d="m3 3 18 18M8 8a11 11 0 0 0-5 3m9-5a13 13 0 0 1 9 4m-10 0a9 9 0 0 1 6 2M7 15a7 7 0 0 1 5-2m0 6h.01"/>',
    print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/>',
    star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    reload:'<path d="M20 8V3l-3 3a8 8 0 1 0 3 10M20 8h-5"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || PATHS.book}</svg>`;
  function hydrateIcons(root = document) { root.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); }); }
  const $ = id => document.getElementById(id);
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
  const plain = s => String(s || '').replace(/<[^>]*>/g,' ').replace(/&[^;]+;/g,' ');
  const KEY = 'ai-studyroom-web-v1';
  const ALL = [...D.lessons,...D.quiz,...D.essays];
  const byId = Object.fromEntries(ALL.map(x => [x.id,x]));
  const idSet = new Set(ALL.map(x => x.id));
  const initial = () => ({version:1,read:{},quiz:{},seenEssay:{},stars:{},known:{},notes:{},theme:'light',large:false});
  function validState(raw) {
    if (!raw || typeof raw !== 'object' || raw.version !== 1) throw Error('Phiên bản tiến độ không phù hợp.');
    const v = initial();
    for (const key of ['read','seenEssay','stars','known']) {
      for (const [id,val] of Object.entries(raw[key] || {})) if (idSet.has(id) && val === true) v[key][id] = true;
    }
    for (const [id,val] of Object.entries(raw.quiz || {})) {
      const item = D.quiz.find(x => x.id === id);
      if (!item || !val || typeof val !== 'object') continue;
      const choice = Number.isInteger(val.choice) && val.choice >= 0 && val.choice < item.options.length ? val.choice : null;
      v.quiz[id] = {choice,revealed:!!val.revealed,helped:!!val.helped};
    }
    for (const [id,val] of Object.entries(raw.notes || {})) if (idSet.has(id) && typeof val === 'string') v.notes[id] = val.slice(0,10000);
    v.theme = raw.theme === 'dark' ? 'dark' : 'light'; v.large = raw.large === true;
    return v;
  }
  let S = initial(), storageOK = true;
  try { const saved = localStorage.getItem(KEY); if (saved) S = validState(JSON.parse(saved)); } catch { storageOK = false; }
  let toastTimer;
  function toast(msg) { $('toast').textContent = msg; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'),3500); }
  function save() { try { localStorage.setItem(KEY,JSON.stringify(S)); storageOK = true; } catch { storageOK = false; toast('Trình duyệt không cho lưu tiến độ. Bạn có thể xuất bản sao lưu ở mục Cách học.'); } }
  function theme() { document.body.classList.toggle('dark',S.theme === 'dark'); document.body.classList.toggle('large',S.large); $('theme-button').innerHTML = icon(S.theme === 'dark'?'sun':'moon'); }
  const tabFromHash = () => ({'#kien-thuc':'lessons','#trac-nghiem':'quiz','#tu-luan':'essays'}[location.hash] || 'lessons');
  const hashes = {lessons:'#kien-thuc',quiz:'#trac-nghiem',essays:'#tu-luan'};
  let tab = tabFromHash(), page = 1, modalItem = null, shuffle = null;
  let F = {area:'all',source:'all',status:'all',search:'',priority:false};
  const openEssays = new Set();
  const AREAS = ['ML','DL','CV','LLM','Thực tế','Bổ sung'];
  const areaLabels = {ML:'Machine Learning',DL:'Deep Learning',CV:'Computer Vision',LLM:'LLMs & Transformer','Thực tế':'AI thực tế','Bổ sung':'Đọc thêm'};
  const tabInfo = {lessons:['01 / ĐỀ CƯƠNG ÔN THI · CẬP NHẬT 29.12.2026','Kiến thức trọng tâm','Khái niệm · Nguyên lý · Công thức & cách làm · Khung tự luận · Tự kiểm tra'],quiz:['02 / THỬ SỨC & KIỂM TRA','Luyện trắc nghiệm','Chọn một phương án để xem kết quả và lời giải ngay bên dưới.'],essays:['03 / HIỂU CÁCH LÀM','Luyện tự luận','Tự trả lời trước, rồi mở đáp án để đối chiếu từng bước.']};
  function docsIn(source) { const ids = new Set(); for (const m of source.matchAll(/\bBT\s*(\d+(?:\s*,\s*\d+)*)/g)) for (const id of m[1].split(',')) ids.add(Number(id.trim())); return ids; }
  ALL.forEach(item => { item.docIds = docsIn(item.source); item.searchIndex = norm(plain([item.title,item.lead,item.body,item.example,item.pitfall,item.source,...(item.options || [])].join(' '))); });
  const tag = area => `<span class="area-tag" data-area="${esc(area)}">${esc(area === 'LLM'?'LLMs':area)}</span>`;
  const starred = item => `<button class="star-button ${S.stars[item.id]?'starred':''}" data-action="star" data-id="${item.id}" aria-label="${S.stars[item.id]?'Bỏ đánh dấu':'Đánh dấu ôn lại'}" aria-pressed="${!!S.stars[item.id]}" title="Đánh dấu ôn lại">${icon('star')}</button>`;
  const knownButton = item => `<button class="button subtle small known-button" data-action="known" data-id="${item.id}" aria-pressed="${!!S.known[item.id]}">${icon('check')}${S.known[item.id]?'Đã hiểu bài này':'Đánh dấu đã hiểu'}</button>`;
  function imagesHTML(item) { return item.images?.length ? `<div class="source-images">${item.images.map((p,i)=>`<a href="${esc(encodeURI(p))}" target="_blank" rel="noopener" title="Mở hình gốc kích thước lớn"><figure><img src="${esc(encodeURI(p))}" alt="Hình đề gốc: ${esc(item.title)}${item.images.length>1?' · hình '+(i+1):''}" loading="lazy"><figcaption>Hình từ đề gốc · Nhấn để phóng lớn</figcaption></figure></a>`).join('')}</div>` : ''; }
  function seen(item) { return !!(S.read[item.id] || S.quiz[item.id]?.revealed || S.seenEssay[item.id]); }
  function syncStats() {
    const attempted = D.quiz.filter(x=>Number.isInteger(S.quiz[x.id]?.choice));
    const scored = attempted.filter(x=>!S.quiz[x.id].helped);
    const correct = scored.filter(x=>S.quiz[x.id].choice === x.answer).length;
    const read = D.lessons.filter(x=>S.read[x.id]).length, essays = D.essays.filter(x=>S.seenEssay[x.id]).length;
    const totalSeen = ALL.filter(seen).length;
    $('stat-read').textContent = `${read} đã mở`;
    $('stat-score').textContent = scored.length ? `${correct}/${scored.length} đúng · lần làm gần nhất` : attempted.length ? 'Đã xem lời giải' : 'Chưa trả lời';
    $('stat-essay-seen').textContent = `${essays} đã xem`;
    $('side-progress').textContent = `${totalSeen} / ${ALL.length}`;
    $('side-progress-bar').style.width = `${totalSeen/ALL.length*100}%`;
    for (const t of ['lessons','quiz','essays']) for (const prefix of ['nav-','stat-','tab-count-']) $(prefix+t).textContent = D[t].length;
  }
  function itemsFiltered() {
    let arr = D[tab].filter(x => (F.area === 'all' || x.area === F.area) && (!F.priority || x.priority) && (F.source === 'all' || (F.source === 'extra' ? x.source.startsWith('Bổ sung') : x.docIds.has(Number(F.source)))) && (!F.search || F.search.split(/\s+/).every(w=>x.searchIndex.includes(w))) && (F.status === 'all' || (F.status === 'star' && S.stars[x.id]) || (F.status === 'new' && !seen(x)) || (F.status === 'known' && S.known[x.id]) || (F.status === 'wrong' && tab === 'quiz' && Number.isInteger(S.quiz[x.id]?.choice) && !S.quiz[x.id].helped && S.quiz[x.id].choice !== x.answer)));
    if (shuffle) arr = arr.slice().sort((a,b)=>shuffle[a.id]-shuffle[b.id]);
    return arr;
  }
  function lessonCard(item) {
    return `<article class="lesson-card"><div class="card-top">${tag(item.area)}${starred(item)}</div><h3><button class="card-title" data-action="lesson" data-id="${item.id}">${esc(item.title)}</button></h3><p>${esc(item.lead)}</p>${item.examGoals?`<div class="card-exam-goals">${item.examGoals.slice(0,2).map(x=>`<span>${icon('check')}${esc(x)}</span>`).join('')}<small>Đề cương ôn thi · khoảng ${item.readingMinutes} phút</small></div>`:''}<div class="card-bottom"><span class="${seen(item)?'read-indicator':'card-priority'}">${seen(item)?'✓ Đã mở bài':item.priority?icon('spark')+' Trọng tâm ôn thi':'Đọc thêm'}</span><button class="text-button" data-action="lesson" data-id="${item.id}">Đọc bài ${icon('arrow')}</button></div></article>`;
  }
  function quizCard(item) {
    const q = S.quiz[item.id] || {choice:null,revealed:false};
    const hasChoice = Number.isInteger(q.choice), reveal = q.revealed;
    const correct = hasChoice && q.choice === item.answer;
    const label = hasChoice ? correct?'Chính xác.':'Chưa đúng — cùng xem lại cách giải.' : 'Đáp án & giải thích';
    return `<article class="question-card" id="card-${item.id}"><div class="question-meta"><span class="question-number">${item.id.toUpperCase()}</span>${tag(item.area)}<button class="question-source" data-action="sources" data-source="${esc(item.source)}">${esc(item.source)}</button>${starred(item)}</div><h3>${esc(item.title)}</h3><div class="options" role="group" aria-label="Các lựa chọn: ${esc(item.title)}">${item.options.map((o,i)=>`<button class="option ${reveal && i === item.answer?'correct':''} ${reveal && hasChoice && i === q.choice && !correct?'wrong':''}" data-action="choose" data-id="${item.id}" data-choice="${i}" ${reveal?'disabled':''}><span class="option-letter">${String.fromCharCode(65+i)}</span><span>${esc(o)}</span>${reveal && i === item.answer?icon('check'):''}</button>`).join('')}</div><div class="question-actions"><button class="button ${reveal?'subtle':'primary'} small" data-action="reveal-quiz" data-id="${item.id}" aria-expanded="${reveal}" aria-controls="answer-${item.id}">${icon(reveal?'reload':'eye')}${reveal?'Làm lại câu này':'Xem đáp án & lời giải'}</button>${reveal?knownButton(item):''}</div>${reveal?`<div class="answer" id="answer-${item.id}" tabindex="-1"><div class="answer-label ${hasChoice&&!correct?'incorrect':''}">${icon(hasChoice&&!correct?'close':'check')}${label}</div><div class="answer-body"><p><b>Đáp án ${String.fromCharCode(65+item.answer)}: ${esc(item.options[item.answer])}</b></p>${item.body}</div>${item.note?`<div class="note-box"><b>Lưu ý về đề:</b> ${esc(item.note)}</div>`:''}${q.helped?'<p class="reader-source">Bạn đã mở lời giải trước khi chọn. Câu này không tính vào tỉ lệ đúng.</p>':''}</div>`:''}</article>`;
  }
  function essayCard(item) {
    const open = openEssays.has(item.id);
    return `<article class="question-card" id="card-${item.id}"><div class="question-meta"><span class="question-number">${item.id.toUpperCase()}</span>${tag(item.area)}<button class="question-source" data-action="sources" data-source="${esc(item.source)}">${esc(item.source)}</button>${starred(item)}</div><h3>${esc(item.title)}</h3>${item.statement?`<div class="answer-body statement">${item.statement}</div>`:''}${imagesHTML(item)}<details class="essay-input"><summary>Tự viết câu trả lời của bạn</summary><textarea data-note="${item.id}" aria-label="Câu trả lời của bạn cho ${esc(item.title)}" maxlength="10000" placeholder="Thử tự giải hoặc ghi vài ý chính trước khi mở đáp án…">${esc(S.notes[item.id] || '')}</textarea><span class="note-save-label">Lưu tự động trên thiết bị · tối đa 10.000 ký tự/câu</span></details><div class="question-actions"><button class="button ${open?'subtle':'primary'} small" data-action="reveal-essay" data-id="${item.id}" aria-expanded="${open}" aria-controls="answer-${item.id}">${icon(open?'book':'eye')}${open?'Thu gọn đáp án':'Xem đáp án & lời giải'}</button>${open?knownButton(item):''}</div>${open?`<div class="answer" id="answer-${item.id}" tabindex="-1"><div class="answer-label">${icon('pen')}Gợi ý trình bày & lời giải</div><div class="answer-body">${item.body}</div>${item.note?`<div class="note-box">${esc(item.note)}</div>`:''}</div>`:''}</article>`;
  }
  function renderResults() {
    const arr = itemsFiltered(), size = tab === 'lessons' ? 9 : 6;
    const pages = Math.max(1,Math.ceil(arr.length/size)); page = Math.min(page,pages);
    const start = (page-1)*size, part = arr.slice(start,start+size);
    $('results').className = tab === 'lessons' ? 'cards-grid' : 'question-list';
    $('results').setAttribute('aria-labelledby','tab-'+tab);
    if (!arr.length) { $('results').className = ''; $('results').innerHTML = `<div class="empty-state">${icon(F.status === 'wrong'?'check':'search')}<h3>${F.status === 'wrong'?'Chưa có câu trả lời sai':'Chưa tìm thấy nội dung phù hợp'}</h3><p>${F.status === 'wrong'?'Làm vài câu trắc nghiệm; các câu chọn sai sẽ được lưu tại đây.':'Thử từ khóa khác hoặc bỏ bớt bộ lọc.'}</p><button class="button subtle small" data-action="clear-filters">Xem tất cả nội dung</button></div>`; }
    else $('results').innerHTML = part.map(tab === 'lessons'?lessonCard:tab === 'quiz'?quizCard:essayCard).join('');
    $('result-count').textContent = arr.length ? `Hiển thị ${start+1}–${start+part.length} / ${arr.length} ${tab === 'lessons'?'bài':'câu'}${F.priority?' trọng tâm':''}` : '0 kết quả';
    const visiblePages = pages<=6 ? Array.from({length:pages},(_,i)=>i+1) : [...new Set([1,page-1,page,page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
    const pageButtons = visiblePages.map((n,i)=>`${i && n-visiblePages[i-1]>1?'<span class="page-gap">…</span>':''}<button class="page-button ${n===page?'active':''}" data-action="page" data-page="${n}" aria-label="Trang ${n}" ${n===page?'aria-current="page"':''}>${n}</button>`).join('');
    $('pagination').innerHTML = pages>1 ? `<button class="text-button" data-action="page" data-page="${page-1}" ${page===1?'disabled':''}>← Trước</button>${pageButtons}<button class="text-button" data-action="page" data-page="${page+1}" ${page===pages?'disabled':''}>Sau →</button>` : '';
    $('wrong-button').hidden = tab !== 'quiz'; $('shuffle-button').hidden = tab === 'lessons';
    $('shuffle-button').textContent = shuffle?'Về thứ tự gốc':'Trộn thứ tự';
    syncStats();
  }
  function renderTopics() {
    const counts = Object.fromEntries(AREAS.map(a=>[a,D[tab].filter(x=>x.area===a).length]));
    $('topic-filters').innerHTML = `<button class="topic-chip ${F.area==='all'&&!F.priority?'active':''}" data-action="area" data-area="all" aria-pressed="${F.area==='all'&&!F.priority}">Tất cả <span>${D[tab].length}</span></button>${AREAS.filter(a=>counts[a]).map(a=>`<button class="topic-chip ${F.area===a&&!F.priority?'active':''}" data-action="area" data-area="${esc(a)}" aria-pressed="${F.area===a&&!F.priority}" title="${esc(areaLabels[a])}">${esc(a==='LLM'?'LLMs':a)}<span>${counts[a]}</span></button>`).join('')}${tab === 'lessons'?`<button class="topic-chip ${F.priority?'active':''}" data-action="priority" aria-pressed="${F.priority}">★ Trọng tâm</button>`:''}`;
  }
  function render() {
    const info=tabInfo[tab]; $('section-kicker').textContent=info[0]; $('section-title').textContent=info[1]; $('section-description').textContent=info[2];
    document.querySelectorAll('[data-tab]').forEach(el=>{ const active=el.dataset.tab===tab; el.classList.toggle('active',active); if(el.getAttribute('role')==='tab'){el.setAttribute('aria-selected',active);el.tabIndex=active?0:-1;} });
    $('status-filter').querySelector('[value=wrong]').disabled=tab!=='quiz';
    $('source-filter').value=F.source; $('status-filter').value=F.status; $('search').value=F.search ? $('search').value : '';
    renderTopics(); renderResults();
  }
  function setTab(next,scroll=false) {
    if (!D[next]) return;
    tab=next; page=1; shuffle=null; F={area:'all',source:'all',status:'all',search:'',priority:false};
    if(location.hash !== hashes[tab]) location.hash=hashes[tab];
    closeMenu(); render(); if(scroll) $('study-content').scrollIntoView({behavior:'smooth'});
  }
  function closeMenu() { $('sidebar').classList.remove('mobile-open'); $('mobile-shade').classList.remove('active'); }
  function showModal(title,kicker,body) {
    $('reader-kicker').textContent=kicker; $('reader-body').innerHTML=`<h2 id="reader-title">${esc(title)}</h2>${body}`;
    hydrateIcons($('reader')); if(!$('reader').open) $('reader').showModal(); $('reader').scrollTop=0;
  }
  function lesson(item) {
    modalItem=item; S.read[item.id]=true; save(); renderResults();
    const overview=item.examGoals?`<div class="exam-edition">ĐỀ CƯƠNG ÔN THI · 29/12/2026 <span>Khoảng ${item.readingMinutes} phút</span></div><div class="exam-goals"><h3>Thi cần nắm</h3><ul>${item.examGoals.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><nav class="reader-toc" aria-label="Đi đến phần trong bài"><button data-action="reader-jump" data-target="exam-content">Lý thuyết & công thức</button><button data-action="reader-jump" data-target="exam-example">Ví dụ</button><button data-action="reader-jump" data-target="exam-answer">Khung tự luận</button><button data-action="reader-jump" data-target="exam-selfcheck">Tự kiểm tra</button></nav>`:'';
    const exam=item.examAnswer?`<section id="exam-answer" tabindex="-1"><div class="reader-section-label">KHUNG TRẢ LỜI TỰ LUẬN</div><div class="exam-answer"><p>${esc(item.examAnswer)}</p></div></section>`:'';
    const questions=item.examQuestions?.length?`<section id="exam-selfcheck" tabindex="-1"><div class="reader-section-label">TỰ KIỂM TRA SAU KHI HỌC</div><p class="selfcheck-hint">Thử trả lời trước, nhấn từng câu để đối chiếu.</p>${item.examQuestions.map(q=>`<details class="exam-selftest"><summary>${esc(q.question)}</summary><p>${esc(q.answer)}</p></details>`).join('')}</section>`:'';
    showModal(item.title,(areaLabels[item.area] || item.area)+' · Ôn thi',`<p class="lead">${esc(item.lead)}</p>${overview}<div id="exam-content" class="answer-body" tabindex="-1">${item.body}</div><section id="exam-example" tabindex="-1"><div class="reader-section-label">HIỂU QUA VÍ DỤ</div><div class="example-box"><strong>VÍ DỤ ÁP DỤNG</strong>${esc(item.example)}</div></section><div class="note-box"><b>Điểm dễ nhầm:</b> ${esc(item.pitfall)}</div>${exam}${questions}<p class="reader-source"><b>Nguồn:</b> ${esc(item.source)}<br><button class="text-button" data-action="sources" data-source="${esc(item.source)}">Đối chiếu tài liệu nguồn ↗</button></p><div class="reader-actions">${knownButton(item)}<button class="text-button" data-action="practice-area" data-area="${esc(item.area)}">Luyện trắc nghiệm chủ đề này ${icon('arrow')}</button>${starred(item)}</div>`);
  }
  function sources(context='') {
    modalItem=null; const relevant=docsIn(context);
    const docs=relevant.size?D.docs.filter(x=>relevant.has(x.num)):D.docs;
    showModal('Tài liệu tham chiếu','10 FILE WORD · 19 BÀI GIẢNG',`<p class="lead">Nội dung ôn tập được biên soạn theo tài liệu môn học. Các câu luyện thêm có nhãn “Bổ sung”; câu thiếu dữ kiện có ghi rõ giả thiết.</p>${context?`<div class="note-box"><b>Đang đối chiếu:</b> ${esc(context)} <button class="text-button" data-action="sources">Xem tất cả tài liệu</button></div>`:''}<div class="reader-section-label">BÀI TẬP THAM CHIẾU</div>${docs.map(d=>`<div class="source-row"><strong>${esc(d.name)}</strong><div class="source-row-links"><button class="text-button" data-action="doc-practice" data-doc="${d.num}">Luyện câu trong file ${icon('arrow')}</button></div>${d.num===4||d.num===5?'<p>BT4 và BT5 trùng nội dung, đã gộp khi luyện.</p>':''}</div>`).join('')}<div class="reader-section-label">BÀI GIẢNG THAM CHIẾU</div>${D.slides.map(d=>`<div class="source-row"><strong>${esc(d.name)}</strong></div>`).join('')}<p class="reader-source">Các tệp Word/PowerPoint/PDF nguyên bản được giữ trong bộ tài liệu trên máy. Bản web gồm toàn bộ phần ôn tập, lời giải và hình cần cho bài tính.</p>`);
  }
  function guide() {
    modalItem=null;
    showModal('Học và giữ lại tiến độ','HƯỚNG DẪN & SAO LƯU',`<p class="lead">Mở đường link là học được ngay. Sau khi trạng thái báo “Sẵn sàng học offline”, bạn có thể quay lại trang trên cùng trình duyệt khi mất mạng.</p><div class="guide-step"><span>1</span><div><strong>Ôn kiến thức trọng tâm</strong><p>Học ML/DL/CV/LLMs; đọc ví dụ và điểm dễ nhầm. Đánh dấu đã hiểu hoặc lưu sao để ôn lại.</p></div></div><div class="guide-step"><span>2</span><div><strong>Tự làm trước khi xem lời giải</strong><p>Trắc nghiệm: chọn phương án để chấm ngay. Câu mở lời giải trước không tính điểm. “Làm lại” lưu lần chọn gần nhất; “Ôn câu sai” lọc các câu đang sai.</p></div></div><div class="guide-step"><span>3</span><div><strong>Tự luận: viết ý chính, đối chiếu từng bước</strong><p>Vùng tự viết lưu tự động. Hình đề có thể nhấn để phóng to. Mở lời giải sau khi thử tự giải.</p></div></div><div class="guide-step"><span>4</span><div><strong>Tìm và lọc nội dung</strong><p>Lọc chủ đề, tài liệu, câu chưa xem/đã đánh dấu/đã hiểu. Ctrl K để tìm; Esc để đóng bài đọc. “Đã xem” chỉ đếm số nội dung đã mở.</p></div></div><div class="note-box"><b>Lưu tiến độ:</b> dữ liệu nằm trên trình duyệt của thiết bị này. Không đồng bộ tự động giữa điện thoại và máy tính. Xuất JSON để chuyển tiến độ; xóa dữ liệu trang có thể làm mất tiến độ và bản lưu offline. ${storageOK?'':'<b>Trình duyệt hiện chưa cho phép lưu tự động.</b>'}</div><div class="backup-actions"><button class="button primary" data-action="export">${icon('download')}Xuất tiến độ (.json)</button><button class="button subtle" data-action="import">Nhập & gộp tiến độ</button></div><p class="reader-source">Bản nhập gộp trạng thái đã xem, đánh dấu, đã hiểu; đáp án và ghi chú trùng ID được lấy từ bản nhập. Có thể nhập bản sao lưu từ app offline trên máy.</p><div class="reader-section-label">VỀ NỘI DUNG</div><div class="answer-body"><p>50 bài kiến thức, 62 câu trắc nghiệm, 96 câu tự luận. BT4/BT5 lặp nội dung; các phần LLM/Transformer được bổ sung theo lời nhắc ôn thi. Lời giải phục vụ học tập, không phải đáp án chính thức của giảng viên.</p></div>`);
  }
  function formulas() {
    modalItem=null;
    showModal('Sổ tay công thức','TRA NHANH · TỰ KIỂM TRA BÀI TÍNH',`<p class="lead">Chọn giả thiết trước khi thay số. Các máy tính dưới đây chạy hoàn toàn trên thiết bị.</p><div class="calculator" data-calculator="metrics"><h3>Confusion Matrix → các chỉ số</h3><div class="calc-fields">${[['tp','TP',8],['fp','FP',2],['fn','FN',4],['tn','TN',86]].map(([n,l,v])=>`<label>${l}<input name="${n}" type="number" min="0" step="1" value="${v}" aria-label="${l}"></label>`).join('')}</div><div class="calc-output" aria-live="polite"></div></div><div class="calculator" data-calculator="conv"><h3>Conv vuông → output, params và FLOPs</h3><div class="calc-fields">${[['i','Input I',28,1],['k','Kernel K',3,1],['s','Stride S',1,1],['p','Padding P',1,0],['d','Dilation d',1,1],['ci','Cin',3,1],['co','Cout',16,1]].map(([n,l,v,min])=>`<label>${l}<input name="${n}" type="number" min="${min}" step="1" value="${v}" aria-label="${l}"></label>`).join('')}</div><div class="calc-output" aria-live="polite"></div><p class="reader-source">Giả sử có bias, dilation giống nhau hai chiều; FLOPs chỉ tính conv theo 2 FLOPs/MAC, chưa tính bias/activation.</p></div><div class="calculator" data-calculator="gd"><h3>Một bước Gradient Descent</h3><div class="calc-fields">${[['w','Tham số θ',2],['g','Gradient',-3],['lr','Learning rate η',0.1]].map(([n,l,v])=>`<label>${l}<input name="${n}" type="number" step="any" ${n==='lr'?'min="0"':''} value="${v}" aria-label="${l}"></label>`).join('')}</div><div class="calc-output" aria-live="polite"></div></div><div class="formula-index"><h3>1. Đánh giá</h3><div class="formula">P=TP/(TP+FP) · R=TP/(TP+FN)\nF1=2TP/(2TP+FP+FN)\nAccuracy=(TP+TN)/(TP+TN+FP+FN)\nIoU=TP/(TP+FP+FN) · Dice=2TP/(2TP+FP+FN)\nMAE=Σ|y−ŷ|/N · MSE=Σ(y−ŷ)²/N · RMSE=√MSE</div><h3>2. Neural Network & CNN</h3><div class="formula">FC params=(nin+1)nout\nConv params=(KhKwCin+1)Cout\nKeff=d(K−1)+1\nO=floor((I+2P−Keff)/S)+1\nTransposed: O=(I−1)S−2P+d(K−1)+output_padding+1\nMACs=HoWoCoutKhKwCin · FLOPs≈2MACs\nIterations=epochs×ceil(N/batch) [không bỏ batch cuối]\nTime lý tưởng=FLOPs / FLOPS của thiết bị</div><h3>3. Transformer</h3><div class="formula">Attention(Q,K,V)=softmax(QKᵀ/√dk)V</div><h3>4. Khoảng cách & HOG</h3><div class="formula">Euclid=√Σ(xi−zi)² · Manhattan=Σ|xi−zi|\nHOG: Nblocks,x×Nblocks,y×Ncells/block×Nbins/cell\nNblocks=floor((I−B)/stride)+1</div></div>`);
    $('reader').querySelectorAll('[data-calculator]').forEach(calculate);
  }
  function calculate(el) {
    const values=Object.fromEntries([...el.querySelectorAll('input')].map(x=>[x.name,x.value===''?NaN:Number(x.value)]));
    const out=el.querySelector('.calc-output'), type=el.dataset.calculator;
    const fmt=n=>Number.isFinite(n)?n.toLocaleString('vi-VN',{maximumFractionDigits:6}):'—';
    if(Object.values(values).some(x=>!Number.isFinite(x))) {out.textContent='Nhập đầy đủ các số hợp lệ.';return;}
    if(type==='gd') { if(values.lr<0){out.textContent='Learning rate phải không âm.';return;} out.textContent=`θ mới = ${fmt(values.w)} − ${fmt(values.lr)} × (${fmt(values.g)}) = ${fmt(values.w-values.lr*values.g)}`;return; }
    if(Object.values(values).some(x=>!Number.isSafeInteger(x)||x<0)) {out.textContent='Nhập các số nguyên không âm trong phạm vi an toàn.';return;}
    if(type==='metrics') {
      const {tp,fp,fn,tn}=values,ratio=(a,b)=>b?fmt(100*a/b)+'%':'không xác định (mẫu số 0)';
      out.textContent=`Precision: ${ratio(tp,tp+fp)} · Recall: ${ratio(tp,tp+fn)} · F1: ${ratio(2*tp,2*tp+fp+fn)} · Accuracy: ${ratio(tp+tn,tp+fp+fn+tn)}`;
    } else {
      const {i,k,s,p,d,ci,co}=values;
      if([i,k,s,d,ci,co].some(x=>x<1)){out.textContent='I, K, S, d, Cin, Cout phải ≥ 1.';return;}
      const ke=d*(k-1)+1,o=Math.floor((i+2*p-ke)/s)+1,params=(k*k*ci+1)*co,mac=o*o*co*k*k*ci;
      if(o<1){out.textContent='Kernel hiệu dụng lớn hơn input có padding: không tạo được output hợp lệ.';return;}
      if(!Number.isSafeInteger(2*mac)||!Number.isSafeInteger(params)){out.textContent='Số quá lớn để tính chính xác trong máy tính này.';return;}
      out.textContent=`Keff=${fmt(ke)} · Output=${fmt(o)}×${fmt(o)}×${fmt(co)} · Params=${fmt(params)} · MACs=${fmt(mac)} · FLOPs≈${fmt(2*mac)}`;
    }
  }
  function exportProgress() {
    const payload={app:'AI Studyroom',version:1,exportedAt:new Date().toISOString(),state:S};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='tien-do-ai-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Đã tạo bản sao lưu tiến độ.');
  }
  function updateMarkers() {
    document.querySelectorAll('[data-action=star]').forEach(b=>{const on=!!S.stars[b.dataset.id];b.classList.toggle('starred',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Bỏ đánh dấu':'Đánh dấu ôn lại');});
    document.querySelectorAll('[data-action=known]').forEach(b=>{const on=!!S.known[b.dataset.id];b.setAttribute('aria-pressed',on);b.innerHTML=icon('check')+(on?'Đã hiểu bài này':'Đánh dấu đã hiểu');});
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button'); if(!b||b.disabled)return;
    if(b.dataset.tab){setTab(b.dataset.tab,true);return;}
    const action=b.dataset.action,item=byId[b.dataset.id];
    if(!action)return;
    switch(action){
      case 'menu':$('sidebar').classList.toggle('mobile-open');$('mobile-shade').classList.toggle('active');break;
      case 'close-modal':$('reader').close();break;
      case 'theme':S.theme=S.theme==='dark'?'light':'dark';save();theme();break;
      case 'font':S.large=!S.large;save();theme();toast(S.large?'Đã bật cỡ chữ lớn.':'Đã về cỡ chữ tiêu chuẩn.');break;
      case 'lesson':lesson(item);break;
      case 'reader-jump':{const target=$(b.dataset.target);target?.scrollIntoView({behavior:'smooth',block:'start'});target?.focus({preventScroll:true});break;}
      case 'sources':closeMenu();sources(b.dataset.source||'');break;
      case 'guide':closeMenu();guide();break;
      case 'formulas':closeMenu();formulas();break;
      case 'priority':if(tab!=='lessons')setTab('lessons');F.area='all';F.priority=!F.priority;page=1;renderTopics();renderResults();$('study-content').scrollIntoView({behavior:'smooth'});break;
      case 'area':F.area=b.dataset.area;F.priority=false;page=1;renderTopics();renderResults();break;
      case 'clear-filters':F={area:'all',source:'all',status:'all',search:'',priority:false};page=1;render();break;
      case 'star':if(S.stars[item.id])delete S.stars[item.id];else S.stars[item.id]=true;save();updateMarkers();if(F.status==='star')renderResults();break;
      case 'known':if(S.known[item.id])delete S.known[item.id];else S.known[item.id]=true;save();updateMarkers();if(F.status==='known')renderResults();toast(S.known[item.id]?'Đã đánh dấu: bạn đã hiểu nội dung này.':'Đã bỏ trạng thái đã hiểu.');break;
      case 'choose':if(!S.quiz[item.id]?.revealed){S.quiz[item.id]={choice:Number(b.dataset.choice),revealed:true,helped:false};save();renderResults();$('answer-'+item.id)?.focus({preventScroll:true});}break;
      case 'reveal-quiz':if(S.quiz[item.id]?.revealed){delete S.quiz[item.id];save();renderResults();}else{S.quiz[item.id]={choice:null,revealed:true,helped:true};save();renderResults();$('answer-'+item.id)?.focus({preventScroll:true});}break;
      case 'reveal-essay':if(openEssays.has(item.id))openEssays.delete(item.id);else{openEssays.add(item.id);S.seenEssay[item.id]=true;}save();renderResults();if(openEssays.has(item.id))$('answer-'+item.id)?.focus({preventScroll:true});break;
      case 'page':page=Number(b.dataset.page);renderResults();$('study-content').scrollIntoView({behavior:'smooth'});break;
      case 'shuffle':shuffle=shuffle?null:Object.fromEntries(D[tab].map(x=>[x.id,Math.random()]));page=1;renderResults();break;
      case 'wrong':F.status='wrong';$('status-filter').value='wrong';page=1;renderResults();break;
      case 'practice-area':$('reader').close();setTab('quiz',true);F.area=b.dataset.area;renderTopics();renderResults();break;
      case 'doc-practice':$('reader').close();setTab('essays',true);F.source=b.dataset.doc;render();break;
      case 'export':exportProgress();break;
      case 'import':$('import-file').click();break;
      case 'print':$('reader').close();window.print();break;
      case 'modal-print':window.print();break;
    }
  });
  let searchTimer;
  $('search').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{F.search=norm($('search').value.trim());page=1;renderResults();},150);});
  $('source-filter').addEventListener('change',e=>{F.source=e.target.value;page=1;renderResults();});
  $('status-filter').addEventListener('change',e=>{F.status=e.target.value;page=1;renderResults();});
  document.addEventListener('input',e=>{
    if(e.target.matches('[data-note]')){S.notes[e.target.dataset.note]=e.target.value;save();}
    const calculator=e.target.closest('[data-calculator]');if(calculator)calculate(calculator);
  });
  $('import-file').addEventListener('change',async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    try{
      if(f.size>2*1024*1024)throw Error('File vượt quá 2 MB.');
      const payload=JSON.parse(await f.text());if(payload.app!=='AI Studyroom'||payload.version!==1)throw Error('Đây không phải bản sao lưu của AI Studyroom.');
      const imported=validState(payload.state);
      for(const k of ['read','quiz','seenEssay','stars','known','notes'])Object.assign(S[k],imported[k]);
      save();render();toast('Đã gộp tiến độ và ghi chú từ bản sao lưu.');
    }catch(err){toast('Không nhập được: '+err.message);}
  });
  $('mobile-shade').addEventListener('click',closeMenu);
  $('reader').addEventListener('click',e=>{if(e.target===$('reader')){const r=$('reader').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('reader').close();}});
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if($('reader').open)$('reader').close();$('search').focus();}
    if(e.key==='Escape')closeMenu();
    const active=document.activeElement;
    if(active?.getAttribute('role')==='tab'&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();const tabs=['lessons','quiz','essays'];let idx=tabs.indexOf(active.dataset.tab);idx=e.key==='Home'?0:e.key==='End'?2:(idx+(e.key==='ArrowRight'?1:2))%3;setTab(tabs[idx]);$('tab-'+tabs[idx]).focus();
    }
  });
  window.addEventListener('hashchange',()=>{const next=tabFromHash();if(next!==tab)setTab(next);});
  $('source-filter').innerHTML += D.docs.map(d=>`<option value="${d.num}">Bài tập phần ${d.num}</option>`).join('')+'<option value="extra">Câu bổ sung</option>';
  hydrateIcons();theme();render();
  if(!storageOK)setTimeout(()=>toast('Tiến độ chưa lưu được. Dùng “Xuất tiến độ” để giữ lại kết quả.'),1000);
})();
