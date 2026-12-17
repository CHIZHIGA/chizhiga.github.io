import { animate, inView, scroll } from 'motion';

const root = document.documentElement;
const time = document.querySelector('time')!;
const clock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Shanghai',
});
function updateTime() {
  time.textContent = clock.format(new Date());
}
updateTime();
setInterval(updateTime, 10000);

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
