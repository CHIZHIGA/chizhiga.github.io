import { animate, inView, scroll } from 'motion';

const root = document.documentElement;
const theme = document.querySelector<HTMLButtonElement>('#theme')!;
const language = document.querySelector<HTMLButtonElement>('#language')!;
const time = document.querySelector('time')!;
const clock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Shanghai',
});
function updateTime() {
  time.textContent = clock.format(new Date());
}
updateTime();
setInterval(updateTime, 10000);

theme.onclick = () => {
  const night = root.classList.toggle('dark');
  theme.setAttribute('aria-pressed', String(night));
};

const translations = Array.from(document.querySelectorAll<HTMLElement>('[data-zh]'),
  element => ({ element, en: element.textContent, zh: element.dataset.zh! }));
language.onclick = () => {
  const chinese = root.lang === 'en';
  root.lang = chinese ? 'zh-CN' : 'en';
  language.textContent = chinese ? 'EN' : '中';
  language.title = chinese ? 'English' : '中文';
  language.setAttribute('aria-label', chinese ? 'Switch to English' : '切换到中文');
  translations.forEach(({ element, en, zh }) => {
    element.textContent = chinese ? zh : en;
  });
};

const menu = document.querySelector<HTMLButtonElement>('#menu')!;
const nav = document.querySelector('nav')!;
function showMenu(open: boolean) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => showMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target as Node)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

const dialog = document.querySelector('dialog')!;
const status = dialog.querySelector('p')!;
document.querySelectorAll<HTMLButtonElement>('.contact').forEach(button => {
  button.onclick = () => {
    status.textContent = '';
    dialog.showModal();
  };
});
dialog.onclick = event => {
  if (event.target === dialog) dialog.close();
};
document.querySelector<HTMLButtonElement>('#copy')!.onclick = async () => {
  const email = dialog.querySelector<HTMLAnchorElement>('a')!;
  try {
    await navigator.clipboard.writeText(email.textContent!);
    status.textContent = root.lang === 'en' ? 'Email copied' : '邮箱已复制';
  } catch {
    window.getSelection()?.selectAllChildren(email);
    status.textContent = root.lang === 'en' ? 'Copy the selected address' : '请复制选中的邮箱';
  }
};

// Filtered noise and a slow swell suggest wind through the pines.
function makeWind() {
  const context = new AudioContext();
  const buffer = context.createBuffer(1, context.sampleRate * 6, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.frequency.value = 640;
  const volume = context.createGain();
  volume.gain.value = .14;
  const breeze = context.createOscillator();
  breeze.frequency.value = .11;
  const depth = context.createGain();
  depth.gain.value = 300;
  breeze.connect(depth).connect(filter.frequency);
  source.connect(filter).connect(volume).connect(context.destination);
  source.start();
  breeze.start();
  return context;
}
const sound = document.querySelector<HTMLButtonElement>('#sound')!;
let wind: AudioContext | undefined;
sound.onclick = async () => {
  wind ??= makeWind();
  if (sound.getAttribute('aria-pressed') === 'true') await wind.suspend();
  else await wind.resume();
  sound.setAttribute('aria-pressed', String(wind.state === 'running'));
};

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  scroll(animate('.scene', { y: ['0%', '16%'] }, { ease: 'linear' }), {
    target: document.querySelector('#home')!, offset: ['start start', 'end start'],
  });
  inView('.block-section', section => {
    animate(section, { opacity: [0, 1], y: [28, 0] }, { duration: .5, ease: 'easeOut' });
  });
}
