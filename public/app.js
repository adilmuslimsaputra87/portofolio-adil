const header = document.querySelector('header');
const menu = document.querySelector('#menu');
const hero = document.querySelector('.hero');
const footer = document.querySelector('footer');
const clock = document.querySelector('#jam');

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
}
menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(max-width:760px)').addEventListener('change', () => setMenu(false));

const links = Array.from(document.querySelectorAll('#nav a'));
const sections = links.map(link => document.querySelector(link.hash));
const progress = document.querySelector('.progress');
let current = -1;
function updateHeader() {
  const bar = header.offsetHeight;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  const heroEnd = hero.getBoundingClientRect().bottom;
  const footerStart = footer.getBoundingClientRect().top;
  const active = sections.findLastIndex(section =>
    section.getBoundingClientRect().top <= bar + innerHeight * 0.2
  );
  header.classList.toggle('shaded', y > bar);
  header.classList.toggle('paper', heroEnd <= bar + 1);
  header.classList.toggle('inverse', footerStart < bar / 2);
  if (current !== active) {
    links[current]?.removeAttribute('aria-current');
    links[active]?.setAttribute('aria-current','location');
    current = active;
  }
  progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, y / (max || 1))) + ')';
}
let pendingFrame;
function scheduleUpdate() {
  if (pendingFrame) return;
  pendingFrame = requestAnimationFrame(() => {
    pendingFrame = null;
    updateHeader();
  });
}
window.addEventListener('scroll', scheduleUpdate, {passive:true});
window.addEventListener('resize', scheduleUpdate);
new ResizeObserver(scheduleUpdate).observe(document.body);
updateHeader();

const jakarta = new Intl.DateTimeFormat('en-GB', {
  timeZone:'Asia/Jakarta', hour:'2-digit', minute:'2-digit', second:'2-digit'
});
function tick() {
  const localTime = jakarta.format(new Date());
  clock.dateTime = localTime;
  clock.textContent = localTime + ' WIB';
}
tick();
setInterval(tick, 1000);
