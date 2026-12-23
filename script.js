document.documentElement.classList.add('js');
// Organ selector
const organs = document.querySelectorAll('.organ');
const pins = document.querySelectorAll('.pins circle');
function selectOrgan(key) {
  organs.forEach(o => {
    const on = o.dataset.organ === key;
    o.classList.toggle('active', on);
    o.setAttribute('aria-selected', on);
  });
  pins.forEach(p => p.classList.toggle('on', p.dataset.organ === key));
}
organs.forEach(o => o.addEventListener('click', () => selectOrgan(o.dataset.organ)));
pins.forEach(p => { p.style.cursor = 'pointer'; p.addEventListener('click', () => selectOrgan(p.dataset.organ)); });
selectOrgan('lungs');

// Number formatting (Arabic digits)
const fmt = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 });
const fmt1 = new Intl.NumberFormat('ar-EG', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Counters
const counters = document.querySelectorAll('[data-count]');
const runCounter = el => {
  const target = parseFloat(el.dataset.count);
  const dec = el.dataset.dec ? fmt1 : fmt;
  const start = performance.now();
  const dur = 1400;
  const step = t => {
    const p = Math.min((t - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = dec.format(target * eased);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    if (e.target.dataset.count) runCounter(e.target);
    else e.target.classList.add('in');
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
counters.forEach(c => io.observe(c));
document.querySelectorAll('.timeline li').forEach((li, i) => {
  li.style.transitionDelay = (i * 70) + 'ms';
  io.observe(li);
});

// Cost calculator
const $ = id => document.getElementById(id);
function calc() {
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
['perDay', 'price', 'years'].forEach(id => $(id).addEventListener('input', calc));
calc();
