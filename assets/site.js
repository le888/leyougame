'use strict';
const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = find('#menu');
const nav = find('#nav');
const picker = find('.languages');
const {locale, requested, automatic} = siteLanguage.resolve();
const options = all('.languages button');
const labels = translations[locale];
document.documentElement.lang = locale;
find('.languages summary span').textContent = options.find(item => item.lang === locale).textContent;
if (labels) {
  all('[data-t]').forEach(el => { el.textContent = labels[el.dataset.t]; });
  all('[data-alt]').forEach(el => { el.alt = labels[el.dataset.alt]; });
}
// Keep automatic links language-neutral so recipients get their own browser language.
if (requested) {
  all('[data-local]').forEach(el => { el.search = '?lang=' + locale; });
  find('.policy').hash = locale;
}
options.forEach(item => {
  if (automatic ? !item.lang : item.lang === locale) item.setAttribute('aria-current', 'true');
  item.onclick = () => {
    picker.open = false;
    siteLanguage.save(item.lang);
    const url = new URL(location.href);
    if (item.lang) url.searchParams.set('lang', item.lang);
    else url.searchParams.delete('lang');
    if (url.href === location.href) location.reload();
    else location.href = url.href;
  };
});
addEventListener('pageshow', event => {
  if (!event.persisted) return;
  const current = siteLanguage.resolve();
  if (current.locale !== locale || current.automatic !== automatic) location.reload();
});
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!picker.contains(event.target)) picker.open = false;
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (picker.open) find('summary').focus();
    if (nav.classList.contains('open')) menu.focus();
    picker.open = false;
    toggleMenu(false);
  }
});
if (document.body.classList.contains('studio')) {
  const updateNav = () => {
    const at = id => find(id).getBoundingClientRect().top < innerHeight * .45;
    const active = at('#studio') ? '#studio' : at('#games') ? '#games' : '#top';
    all('nav a').forEach(link => link.classList.toggle('active', link.hash === active));
  };
  addEventListener('scroll', updateNav, {passive:true});
  updateNav();
}
const film = find('#film');
const video = find('video');
all('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
});
all('.trailer').forEach(link => link.onclick = e => {
  if (!film.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  film.showModal();
  video.play().catch(() => { /* Native playback controls remain available. */ });
});
if (film && video) film.onclose = () => video.pause();

const steps = all('.step');
const slides = all('.stage a');
function showStep(index) {
  slides.forEach((el,i) => {
    el.hidden = i !== index;
    steps[i].setAttribute('aria-pressed', String(i === index));
  });
}
steps.forEach((el,i) => el.onclick = () => showStep(i));
function swipe(el, move) {
  let origin;
  el.addEventListener('touchstart', e => {origin = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
  el.addEventListener('touchend', e => {
    if (!origin) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy)*1.6)) move(dx < 0 ? 1 : -1);
    origin = null;
  });
}
const viewer = find('#viewer');
if (viewer) {
  const images = all('.zoom img');
  let index = 0;
  function display(i) {
    index = (i + images.length) % images.length;
    const current = images[index];
    if (index < steps.length) showStep(index);
    const photo = viewer.querySelector('img');
    photo.src = current.src;
    photo.alt = current.alt;
    find('.viewer-nav span').textContent = (index + 1) + ' / ' + images.length;
  }
  images.forEach((img,i) => img.parentNode.onclick = e => {
    if (!viewer.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    display(i);
    viewer.showModal();
  });
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft') display(index - 1);
    if (e.key === 'ArrowRight') display(index + 1);
  };
  find('.prev').onclick = () => display(index - 1);
  find('.next').onclick = () => display(index + 1);
  swipe(viewer, delta => display(index + delta));
  swipe(find('.stage'), delta => showStep((slides.findIndex(el => !el.hidden) + delta + slides.length) % slides.length));
}
