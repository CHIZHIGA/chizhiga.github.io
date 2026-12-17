const root = document.documentElement;
const theme = document.querySelector<HTMLButtonElement>('#theme')!;
const language = document.querySelector<HTMLButtonElement>('#language')!;
theme.setAttribute('aria-pressed', String(root.classList.contains('dark')));
theme.onclick = () => {
  const night = root.classList.toggle('dark');
  theme.setAttribute('aria-pressed', String(night));
  sessionStorage.setItem('theme', night ? 'dark' : 'light');
};

const translations = Array.from(document.querySelectorAll<HTMLElement>('[data-zh]'),
  element => ({ element, en: element.textContent, zh: element.dataset.zh! }));
language.onclick = () => {
  const chinese = root.lang === 'en';
  sessionStorage.setItem('language', chinese ? 'zh' : 'en');
  root.lang = chinese ? 'zh-CN' : 'en';
  language.textContent = chinese ? 'EN' : '中';
  language.title = chinese ? 'English' : '中文';
  language.setAttribute('aria-label', chinese ? 'Switch to English' : '切换到中文');
  translations.forEach(({ element, en, zh }) => {
    element.textContent = chinese ? zh : en;
  });
};

if (sessionStorage.getItem('language') === 'zh') language.click();

const menu = document.querySelector<HTMLButtonElement>('#menu')!;
const nav = document.querySelector('nav')!;
const palette = document.querySelector<HTMLButtonElement>('#palette')!;
const colours = document.querySelector<HTMLElement>('#colours')!;
function showColours(open: boolean) {
  colours.hidden = !open;
  palette.setAttribute('aria-expanded', String(open));
}
const choices = colours.querySelectorAll('button');
function updateChoices() {
  choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.colour === root.dataset.palette)));
}
updateChoices();
palette.onclick = () => showColours(colours.hidden);
choices.forEach(button => {
  button.onclick = () => {
    root.dataset.palette = button.dataset.colour!;
    localStorage.setItem('palette', root.dataset.palette);
    updateChoices();
    showColours(false);
    palette.focus();
  };
});
function showMenu(open: boolean) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => showMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!palette.contains(event.target as Node)) showColours(false);
  if (!menu.contains(event.target as Node)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !colours.hidden) {
    showColours(false);
    palette.focus();
  }
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
