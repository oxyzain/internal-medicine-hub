import { specialties, revision } from './syllabus.js';
import { TOTAL, STAGES, PROGRESS_KEY, THEME_KEY, blank, count, stats, toggle,
         encode, decode, normalize, matches, passes } from './progress.js';

const $ = id => document.getElementById(id);
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const groups = [];
const subjects = [];
const inputs = new Map();
const collapsed = new Set();
const filter = { subject: '', status: 'all', query: '' };
let state = blank();
let toastTimer, revTimer;
let lastAction = null;
let diskOK = true;
let fileVersion = 0;

function storageProblem(message) {
  diskOK = false;
  $('warning').textContent = message;
  $('warning').hidden = false;
  $('storageNote').querySelector('span').textContent = 'الحفظ المحلي غير متاح. صدّر نسخة من تقدّمك.';
  $('storeExplain').textContent = message;
}

try {
  const stored = localStorage.getItem(PROGRESS_KEY);
  if (stored !== null) state = decode(stored);
} catch {
  storageProblem('تعذّر فتح التقدّم المحفوظ. احتفظ بنسخة من تقدّمك بالتصدير قبل إغلاق الصفحة.');
}

function save() {
  if (!diskOK) return;
  try { localStorage.setItem(PROGRESS_KEY, encode(state)); }
  catch { storageProblem('تعذّر الحفظ في المتصفّح. صدّر نسخة من تقدّمك قبل إغلاق الصفحة.'); }
}

function updateTheme(theme) {
  document.documentElement.classList.add('switching');
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('switching')));
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  $('theme').setAttribute('aria-pressed', String(dark));
  $('theme').title = dark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#10222b' : '#ffffff';
}
$('theme').onclick = () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  updateTheme(theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* Apply for this session. */ }
};
updateTheme(document.documentElement.dataset.theme);

// Only the bundled syllabus and icon names are used to build markup.
// Search text, imported data and messages never enter an HTML template.
const icon = (name, cls = '') =>
  `<svg aria-hidden="true" class="${cls}"><use href="./icons/symbols.svg#${name}"/></svg>`;
const fraction = total => `<bdi class="frac" dir="ltr"><b>0</b> / ${total}</bdi>`;
const track = '<span class="track" aria-hidden="true"><i></i></span>';
function meter(parent, n, total) {
  parent.querySelector('.frac b').textContent = n;
  parent.querySelector('.track i').style.width = 100 * n / total + '%';
}

function makeCard(item, number) {
  const [id, ar, en] = item;
  const label = document.createElement('label');
  label.className = 'lecture';
  label.htmlFor = id;
  label.innerHTML = `
    <input type="checkbox" class="sr" id="${id}" autocomplete="off">
    ${number ? `<span class="sr">محاضرة </span><bdi class="order" dir="ltr">${String(number).padStart(2, '0')}</bdi>` : ''}
    <span class="titles"><strong>${ar}</strong><span class="en" dir="ltr" lang="en">${en}</span></span>
    <span class="box" aria-hidden="true">${icon('check')}</span>`;
  const input = label.querySelector('input');
  inputs.set(id, input);
  input.addEventListener('change', () => handleCheck(id));
  label.addEventListener('animationend', () => label.classList.remove('pop'));
  return label;
}

for (const s of specialties) {
  const lectures = s.teachers.flatMap(t => t.lectures);
  const btn = document.createElement('button');
  btn.className = 'subject';
  btn.dataset.subject = s.id;
  btn.title = 'تصفية حسب ' + s.ar;
  btn.setAttribute('aria-controls', 'groups');
  btn.innerHTML = `
    <span class="subject-icon">${icon(s.icon)}</span>
    <span><strong>${s.ar}</strong><span class="en" lang="en" dir="ltr">${s.en}</span></span>
    ${fraction(lectures.length)}${track}`;
  btn.onclick = () => {
    filter.subject = filter.subject === s.id ? '' : s.id;
    filter.status = 'all';
    applyFilters();
  };
  $('subjects').append(btn);
  subjects.push({ s, btn, lectures });

  for (const t of s.teachers) {
    const section = document.createElement('section');
    section.className = 'teacher';
    section.dataset.subject = s.id;
    section.setAttribute('aria-labelledby', 'head-' + t.id);
    section.innerHTML = `
      <h2><button class="teacher-head" id="head-${t.id}" aria-controls="cards-${t.id}" aria-expanded="true">
        <span class="faculty">${icon('grad')}${s.ar}</span><span class="name">${t.name}</span>
        <span class="teacher-meter">${track}${fraction(t.lectures.length)}</span>${icon('chev', 'chev')}
      </button></h2>
      <div class="cards" id="cards-${t.id}"></div>`;
    const head = section.querySelector('button');
    const cards = section.querySelector('.cards');
    const rows = t.lectures.map((item, i) => {
      const label = makeCard(item, i + 1);
      cards.append(label);
      const searchText = normalize([...item.slice(1), s.ar, s.en, t.name].join(' '));
      return { id: item[0], label, searchText };
    });
    head.onclick = () => {
      if (collapsed.has(t.id)) collapsed.delete(t.id);
      else collapsed.add(t.id);
      cards.hidden = collapsed.has(t.id);
      head.setAttribute('aria-expanded', String(!cards.hidden));
    };
    groups.push({ s, t, section, rows, head, cards });
    $('groups').append(section);
  }
}
for (const item of revision) $('revision').append(makeCard(item));

// Derive the visible total and the accessible progress range from the same syllabus.
for (const label of document.querySelectorAll('[data-lecture-count]')) label.textContent = TOTAL;
$('totalTrack').setAttribute('aria-valuemax', TOTAL);

function refresh() {
  const { completed, remaining, percent } = stats(state.done);
  $('totalDone').textContent = $('dockDone').textContent = completed;
  $('totalPct').textContent = $('dockPct').textContent = percent + '%';
  $('dockTodo').textContent = remaining;
  $('totalTrack').setAttribute('aria-valuenow', completed);
  $('totalTrack').setAttribute('aria-valuetext', `${completed} من ${TOTAL} محاضرة، ${percent}%`);
  $('totalTrack').querySelector('i').style.width = 100 * completed / TOTAL + '%';
  $('arc').style.strokeDashoffset = 100 - 100 * completed / TOTAL;
  $('arc').style.opacity = completed ? '1' : '0';

  for (const { btn, lectures, s } of subjects) {
    const n = count(lectures, state.done);
    meter(btn, n, lectures.length);
    btn.setAttribute('aria-label', `${s.ar}، ${s.en}، ${n} من ${lectures.length}`);
  }
  for (const { t, section } of groups) meter(section, count(t.lectures, state.done), t.lectures.length);
  for (const [id, input] of inputs) input.checked = state.done.has(id) || state.revision.has(id);
  const rev = state.revision.size;
  $('revCount').textContent = $('dockRev').textContent = rev + ' / ' + revision.length;
  $('dockRev').hidden = !rev;
  $('revTrack').firstChild.style.width = 100 * rev / revision.length + '%';
  $('badges').innerHTML = STAGES.map(p => {
    const won = state.celebrated.has(p);
    return `<span class="${won ? 'won' : ''}">${icon(p === 100 ? 'award' : 'badge')}
      <bdi dir="ltr">${p}%</bdi><span class="sr">${won ? 'مكتسب' : 'لم يتحقق بعد'}</span></span>`;
  }).join('');
  applyFilters(false);
}

function applyFilters(userAction = true) {
  if (userAction) collapsed.clear();
  const terms = normalize(filter.query).split(' ').filter(Boolean);
  let n = 0;
  for (const { section, rows, t, s, head, cards } of groups) {
    let found = 0;
    for (const row of rows) {
      row.label.hidden = Boolean(filter.subject && filter.subject !== s.id) ||
        !passes(filter.status, state.done.has(row.id)) || !matches(terms, row.searchText);
      if (!row.label.hidden) found++;
    }
    section.hidden = !found;
    cards.hidden = collapsed.has(t.id);
    head.setAttribute('aria-expanded', String(!cards.hidden));
    n += found;
  }
  for (const { s, btn } of subjects) btn.setAttribute('aria-pressed', String(filter.subject === s.id));
  for (const el of $('statuses').children) {
    el.setAttribute('aria-pressed', String(el.dataset.filter === filter.status));
  }
  $('clearQuery').hidden = !filter.query;
  $('search').dir = filter.query ? 'auto' : 'rtl';
  const filtered = filter.query || filter.subject || filter.status !== 'all';
  $('filterLine').hidden = !filtered || n === 0;
  $('empty').hidden = n !== 0;
  const part = specialties.find(s => s.id === filter.subject);
  const summary = (part ? part.ar + ' · ' : '') + `النتائج ${n} من ${TOTAL}`;
  $('summary').textContent = summary;
  if (userAction) $('announcer').textContent = summary;
  if (!n) {
    let title = 'ما لقينا محاضرة مطابقة';
    let detail = 'جرّب كلمة ثانية أو امسح الفلاتر.';
    if (!terms.length && filter.status === 'todo') {
      title = 'عاشت إيدك، ما بقت محاضرات!';
      detail = 'كل المحاضرات ضمن هالاختيار مكتملة.';
    } else if (!terms.length && filter.status === 'done') {
      title = 'ماكو محاضرات مكتملة بعد';
      detail = 'أوّل محاضرة تأشّرها ضمن هالاختيار تظهر هنا.';
    }
    $('empty').querySelector('h2').textContent = title;
    $('empty').querySelector('p').textContent = detail;
  }
}

$('search').addEventListener('input', e => {
  filter.query = e.target.value;
  applyFilters();
});
$('clearQuery').onclick = () => {
  filter.query = $('search').value = '';
  applyFilters();
  $('search').focus();
};
for (const btn of $('statuses').children) {
  btn.onclick = () => {
    filter.status = btn.dataset.filter;
    if (filter.status === 'all') filter.subject = '';
    applyFilters();
  };
}
function clearFilters() {
  filter.subject = filter.query = $('search').value = '';
  filter.status = 'all';
  applyFilters();
}
$('clearFilters').onclick = $('showAll').onclick = () => {
  clearFilters();
  $('lectures').focus({ preventScroll: true });
};

const praise = [
  'عاشت إيدك، محاضرة أقل!', 'خطوة أقرب للنجاح!', 'ممتاز، استمر بهالوتيرة!',
  'كفو، تقدّمك واضح!', 'محاضرة ورا محاضرة، توصل!'
];
const milestones = new Map([
  [25, '25% • كمّلت ربع الطريق!'],
  [50, '50% • عاشت إيدك، وصلت للنص!'],
  [75, '75% • ما بقى غير الربع!']
]);

function hideToast() {
  clearTimeout(toastTimer);
  $('toast').hidden = true;
  lastAction = null;
}

function notify(text, id = null, award = false) {
  hideToast();
  lastAction = id;
  $('toast').classList.toggle('win', award);
  $('toast').querySelector('use').setAttribute('href', './icons/symbols.svg#' + (award ? 'badge' : 'done'));
  $('toastText').textContent = text;
  $('undo').hidden = !id;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => {
    const hovered = matchMedia('(hover: hover)').matches && $('toast').matches(':hover');
    if (!$('toast').matches(':focus-within') && !hovered) hideToast();
  }, award ? 6200 : 4800);
}
$('toast').addEventListener('focusout', () => { if (!$('toast').hidden) hideToast(); });
$('toast').addEventListener('mouseleave', () => {
  if (!$('toast').matches(':focus-within')) {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 2500);
  }
});

function confetti(parent, total) {
  if (prefersReducedMotion.matches) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  box.setAttribute('aria-hidden','true');
  const colors = ['#42d8b8', '#f5ba53', '#9c8af3', '#61b9e8', '#f8849c'];
  for (let i = 0; i < total; i++) {
    const piece = document.createElement('i');
    piece.style.background = colors[i % colors.length];
    piece.style.left = Math.random() * 100 + '%';
    piece.style.setProperty('--drift', (Math.random() - 0.5) * 130 + 'px');
    piece.style.animationDelay = Math.random() * 0.5 + 's';
    piece.style.animationDuration = 1.05 + Math.random() * 0.85 + 's';
    box.append(piece);
  }
  parent.append(box);
  setTimeout(() => box.remove(), 2500);
}

function undo(id) {
  if (!id) return;
  toggle(state, id);
  save();
  refresh();
  hideToast();
  $('revFeedback').hidden = true;
  const input = inputs.get(id);
  if (input.parentElement.getClientRects().length) {
    input.focus({ preventScroll: true });
    input.parentElement.scrollIntoView({ block: 'nearest' });
  }
  if (!$('reviewPanel').open) notify('رجعنا آخر تغيير');
}

function handleCheck(id) {
  const input = inputs.get(id);
  const hadFocus = document.activeElement === input;
  const { checked, isLecture, milestone } = toggle(state, id);
  const card = input.parentElement;
  card.classList.toggle('pop', checked && !prefersReducedMotion.matches);
  save();
  refresh();
  if (!isLecture) {
    clearTimeout(revTimer);
    $('revFeedback').hidden = false;
    $('revFeedback').querySelector('span').textContent = !checked ? 'ألغيت التأشير' :
      state.revision.size === revision.length ? 'عاشت إيدك، خلّصت المراجعة!' : 'كمّلت مهمة مراجعة!';
    $('revFeedback').querySelector('button').onclick = () => undo(id);
    revTimer = setTimeout(() => {
      if (!$('revFeedback').matches(':focus-within')) $('revFeedback').hidden = true;
    }, 5500);
    return;
  }
  const n = state.done.size;
  if (hadFocus && card.hidden) {
    const visible = Array.from(document.querySelectorAll('.cards .lecture')).filter(l => l.getClientRects().length);
    const next = visible.find(label => card.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING);
    (next?.querySelector('input') || visible.at(-1)?.querySelector('input') || $('showAll')).focus({ preventScroll:true });
  }
  if (n === TOTAL && checked) {
    hideToast();
    $('undoLast').onclick = () => { $('finished').close(); undo(id); };
    $('finished').showModal();
    if (milestone) confetti($('finished'), 56);
  } else if (milestone) {
    notify(milestones.get(milestone), id, true);
    confetti($('fx'), 32);
  } else {
    notify(checked ? praise[(n - 1) % praise.length] : 'رجّعنا المحاضرة للمتبقية', id);
  }
}
$('undo').onclick = () => undo(lastAction);

// Native modal dialogs provide focus trapping, background inertness and Escape.
for (const dialog of document.querySelectorAll('dialog')) {
  for (const btn of dialog.querySelectorAll('.close')) btn.onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
}
$('review').onclick = () => {
  hideToast();
  $('revFeedback').hidden = true;
  $('reviewPanel').showModal();
  $('reviewPanel').scrollTop = 0;
};
$('finishReview').onclick = () => { $('finished').close(); $('review').click(); };
function openAbout(manage = false) {
  hideToast();
  $('fileMessage').hidden = true;
  $('aboutPanel').showModal();
  $('aboutPanel').scrollTop = 0;
  if (manage) $('export').focus();
}
$('about').onclick = () => openAbout();
$('manage').onclick = () => openAbout(true);
$('aboutPanel').addEventListener('close', () => { fileVersion++; });

function confirmChange(title, text, label, next, reset = false) {
  $('confirmTitle').textContent = title;
  $('confirmText').textContent = text;
  $('confirm').textContent = label;
  $('confirm').className = reset ? 'danger' : 'primary';
  $('confirm').onclick = () => {
    state = next;
    save();
    $('confirmPanel').close();
    $('aboutPanel').close();
    clearFilters();
    refresh();
    notify(reset ? 'تم تصفير التقدّم' : 'تم استيراد التقدّم');
  };
  $('confirmPanel').showModal();
}
$('reset').onclick = () => confirmChange('تصفير التقدّم؟',
  'راح ينمسح إنجاز المحاضرات والمراجعة والأوسمة من هذا المتصفّح. ما تگدر تتراجع عن التصفير بدون نسخة محفوظة.',
  'نعم، صفّر التقدّم', blank(), true);

function fileMessage(text, error = false) {
  $('fileMessage').classList.toggle('error', error);
  $('fileMessage').textContent = text;
  $('fileMessage').hidden = false;
}
$('export').onclick = () => {
  const objectUrl = URL.createObjectURL(new Blob([encode(state)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = 'internal-medicine-progress-' + new Date().toISOString().slice(0,10) + '.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  fileMessage('احفظ ملف النسخة الاحتياطية في مكان يسهل عليك الوصول إليه.');
};
$('import').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (!file) return;
  const version = ++fileVersion;
  try {
    if (file.size > 65536) throw new Error('Oversized backup');
    const next = decode(await file.text());
    if (version !== fileVersion || !$('aboutPanel').open || $('confirmPanel').open) return;
    $('fileMessage').hidden = true;
    confirmChange('استيراد التقدّم؟',
      `تحتوي النسخة على ${next.done.size} من ${TOTAL} محاضرة و${next.revision.size} من ${revision.length} مهام مراجعة. راح تحلّ محلّ تقدّمك الحالي.`,
      'استبدال التقدّم', next);
  } catch {
    fileMessage('الملف غير صالح. اختَر نسخة صدّرتها من التطبيق. تقدّمك الحالي ما تغيّر.', true);
  }
};

window.addEventListener('storage', e => {
  if (e.key === THEME_KEY && ['dark','light'].includes(e.newValue)) updateTheme(e.newValue);
  if (e.key !== PROGRESS_KEY && e.key !== null) return;
  try {
    state = e.newValue ? decode(e.newValue) : blank();
    fileVersion++;
    $('confirmPanel').close();
    $('finished').close();
    $('revFeedback').hidden = true;
    hideToast();
    refresh();
  } catch {
    storageProblem('تعذّر قراءة التغيير من التبويب الآخر. صدّر نسخة من تقدّمك.');
  }
});
window.addEventListener('pageshow', event => {
  if (event.persisted && diskOK) {
    try {
      const stored = localStorage.getItem(PROGRESS_KEY);
      state = stored ? decode(stored) : blank();
    } catch { storageProblem('تعذّر تحديث التقدّم المحفوظ.'); }
  }
  filter.query = $('search').value;
  refresh();
});

// Account for wrapping, large text and iPhone safe areas when reserving space.
const dock = document.querySelector('.dock');
const updateDock = () => document.documentElement.style.setProperty('--measured-dock', Math.ceil(dock.getBoundingClientRect().height) + 'px');
if ('ResizeObserver' in window) new ResizeObserver(updateDock).observe(dock);
updateDock();
refresh();

function showOfflineStatus(text) { $('offlineStatus').textContent = text; }
if ('serviceWorker' in navigator && window.isSecureContext) {
  showOfflineStatus('جاري تجهيز التطبيق للعمل بدون إنترنت…');
  navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
    .then(() => navigator.serviceWorker.ready)
    .then(() => showOfflineStatus('التطبيق جاهز للعمل بدون إنترنت.'))
    .catch(() => showOfflineStatus('تعذّر تجهيز النسخة بدون إنترنت. أعد فتح التطبيق وأنت متصل.'));
} else showOfflineStatus('العمل بدون إنترنت غير متاح في هذا المتصفّح.');
