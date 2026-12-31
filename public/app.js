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
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(max-width:760px)').addEventListener('change', () => setMenu(false));

function updateHeader() {
  const halfBar = header.offsetHeight / 2;
  header.classList.toggle('paper', hero.getBoundingClientRect().bottom <= header.offsetHeight + 1);
  header.classList.toggle('inverse', footer.getBoundingClientRect().top < halfBar);
}
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('resize', updateHeader);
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
