// Slide navigation: arrow keys / space / page keys, plus side dots.
const slides = [...document.querySelectorAll('.slide')];
const dots = document.querySelector('.dots');
slides.forEach((s, i) => { const a = document.createElement('a'); a.href = '#'; a.setAttribute('aria-label', 'slide ' + (i + 1)); a.onclick = e => { e.preventDefault(); go(i); }; dots.append(a); });
let idx = 0;
function go(i) { idx = Math.max(0, Math.min(slides.length - 1, i)); slides[idx].scrollIntoView({ behavior: 'smooth' }); }
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { idx = slides.indexOf(e.target); [...dots.children].forEach((d, j) => d.classList.toggle('on', j === idx)); } }), { threshold: 0.55 });
slides.forEach(s => io.observe(s));
addEventListener('keydown', e => {
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(idx + 1); }
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(idx - 1); }
});
