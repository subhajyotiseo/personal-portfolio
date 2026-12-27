const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-nav');
const header = document.querySelector('.site-header');
const form = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

function closeMenu() {
  const tools = navigation.querySelector('.free-tools-menu');
  if (tools) tools.open = false;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation menu');
  navigation.classList.remove('open');
  document.body.classList.remove('menu-open');
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
  navigation.classList.toggle('open', !isOpen);
  document.body.classList.toggle('menu-open', !isOpen);
});

navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

window.addEventListener('resize', () => {
  if (window.innerWidth > 980) closeMenu();
});

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 12);
  if (header.getBoundingClientRect().bottom <= 0) {
    const tools = navigation.querySelector('.free-tools-menu');
    if (tools) tools.open = false;
  }
}
document.addEventListener('click', event => {
  const tools = navigation.querySelector('.free-tools-menu');
  if (tools && !tools.contains(event.target)) tools.open = false;
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

document.querySelector('#current-year').textContent = new Date().getFullYear();

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = encodeURIComponent(`Professional opportunity from ${data.get('name')}`);
  const body = encodeURIComponent(
    `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nCompany: ${data.get('company') || 'Not provided'}\n\n${data.get('message')}`
  );

  formStatus.textContent = 'Opening your email app…';
  window.location.href = `mailto:hello@subhajyoti.com?subject=${subject}&body=${body}`;
});
