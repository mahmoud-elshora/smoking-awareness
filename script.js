document.documentElement.classList.add('js');

/* ---------- mobile menu ---------- */
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  });
  nav.addEventListener('click', e => {
    if (e.target.tagName === 'A') {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ---------- organ selector ---------- */
const tabs = Array.from(document.querySelectorAll('.organ'));
const pins = Array.from(document.querySelectorAll('.pins circle'));
const titleEl = document.getElementById('organTitle');
const detailEl = document.getElementById('organDetail');

function selectOrgan(key, focus) {
  const active = tabs.find(t => t.dataset.organ === key) || tabs[0];
  tabs.forEach(t => {
    const on = t === active;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  pins.forEach(p => p.classList.toggle('on', p.dataset.organ === active.dataset.organ));
  if (titleEl) titleEl.textContent = active.dataset.title;
  if (detailEl) detailEl.textContent = active.dataset.text;
  if (focus) active.focus();
}

if (tabs.length) {
  tabs.forEach(t => t.addEventListener('click', () => selectOrgan(t.dataset.organ)));
  pins.forEach(p => {
    p.addEventListener('click', () => selectOrgan(p.dataset.organ));
    p.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectOrgan(p.dataset.organ); }
    });
  });
  document.querySelector('.organ-list')?.addEventListener('keydown', e => {
    const i = tabs.findIndex(t => t.classList.contains('active'));
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const dir = e.key === 'ArrowLeft' ? 1 : -1; // RTL
      const next = (i + dir + tabs.length) % tabs.length;
      selectOrgan(tabs[next].dataset.organ, true);
    }
  });
  selectOrgan('lungs');
}

/* ---------- numbers ---------- */
const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const fmt1 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const counters = document.querySelectorAll('[data-count]');
// The real figure ships in the HTML, so the page is correct without JS.
// The count-up is only an enhancement: it starts from zero and always
// finishes on the real value, even if a frame throws or motion is reduced.
function runCounter(el) {
  const target = parseFloat(el.dataset.count);
  if (!isFinite(target)) return;
  const nf = el.dataset.dec ? fmt1 : fmt;
  const finalText = nf.format(target);
  if (reduce) { el.textContent = finalText; return; }
  const start = performance.now();
  const dur = 1200;
  const step = t => {
    const p = Math.min((t - start) / dur, 1);
    try {
      if (p < 1) {
        el.textContent = nf.format(target * (1 - Math.pow(1 - p, 3)));
        requestAnimationFrame(step);
        return;
      }
    } catch (err) { /* fall through to the real value */ }
    el.textContent = finalText;
  };
  requestAnimationFrame(step);
}

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target.dataset.count !== undefined) runCounter(e.target);
      else e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  counters.forEach(c => io.observe(c));
  document.querySelectorAll('.timeline li').forEach(li => io.observe(li));
} else {
  counters.forEach(c => {
    const v = parseFloat(c.dataset.count);
    if (isFinite(v)) c.textContent = (c.dataset.dec ? fmt1 : fmt).format(v);
  });
  document.querySelectorAll('.timeline li').forEach(li => li.classList.add('in'));
}

/* ---------- cost calculator ---------- */
const $ = id => document.getElementById(id);
function calc() {
  if (!$('perDay')) return;
  const perDay = Math.max(0, +$('perDay').value || 0);
  const price = Math.max(0, +$('price').value || 0);
  const years = Math.max(0, +$('years').value || 0);
  const daily = perDay / 20 * price;
  const egp = v => fmt.format(Math.round(v)) + ' جنيه';
  $('oMonth').textContent = egp(daily * 30.4);
  $('oYear').textContent = egp(daily * 365);
  $('oTotal').textContent = egp(daily * 365 * years);
  $('oCigs').textContent = fmt.format(Math.round(perDay * 365 * years)) + ' سيجارة';
}
['perDay', 'price', 'years'].forEach(id => { if ($(id)) $(id).addEventListener('input', calc); });
calc();

/* ---------- scrollspy ---------- */
const links = Array.from(document.querySelectorAll('#nav a[href^="#"]'));
const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window && sections.length) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));
}
