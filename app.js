const dialog = document.querySelector('#love-dialog');
const trigger = document.querySelector('#reveal-button');
const countdown = document.querySelector('#countdown');
const number = document.querySelector('#count-number');
const message = document.querySelector('#message');
const confetti = document.querySelector('#confetti');
const photo = document.querySelector('#couple-photo');
const captions = [
  ['Nuestra historia', 'Juntos, sonriendo en el auto', 'center 38%'],
  ['Entre flores', 'Juntos entre flores amarillas', '62% center'],
  ['Una sonrisa tuya', 'Una selfie juntos con gorras', 'center 38%'],
  ['Nuestro abrazo', 'Un abrazo en la montaña', 'center 65%'],
  ['A tu lado', 'Un beso en la montaña', 'center center'],
  ['Un recuerdo bonito', 'Juntos en un paisaje de montaña', 'center center'],
  ['Nuestro corazón', 'Sus manos formando un corazón entre flores', 'center 65%']
];
const play = document.querySelector('#photo-play');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let playing = !motion.matches;
let rotation;
let swap;

function updatePlay() {
  play.innerHTML = playing ? 'Ⅱ <span>Pausar</span>' : '▷ <span>Reproducir</span>';
  play.setAttribute('aria-label', playing ? 'Pausar carrusel' : 'Reproducir carrusel');
  clearInterval(rotation);
  if (playing) rotation = setInterval(() => {
    if (!document.hidden && !dialog.open) showPhoto(current + 1, false);
  }, 6000);
}

function showPhoto(index, announce = true) {
  current = (index + captions.length) % captions.length;
  const selected = current;
  clearTimeout(swap);
  photo.classList.add('changing');
  swap = setTimeout(() => {
    const [caption, alt, position] = captions[selected];
    photo.src = `assets/fotos/recuerdo-${selected + 1}.jpeg`;
    photo.alt = alt;
    photo.style.objectPosition = position;
    document.querySelector('#photo-caption').textContent = caption;
    document.querySelector('#photo-count').textContent = `${selected + 1} / ${captions.length}`;
    photo.classList.remove('changing');
    if (announce) document.querySelector('#photo-status').textContent = `Foto ${selected + 1} de ${captions.length}: ${caption}`;
  }, motion.matches ? 0 : 220);
}

document.querySelector('#photo-prev').addEventListener('click', () => { playing = false; updatePlay(); showPhoto(current - 1); });
document.querySelector('#photo-next').addEventListener('click', () => { playing = false; updatePlay(); showPhoto(current + 1); });
play.addEventListener('click', () => { playing = !playing; updatePlay(); });
motion.addEventListener('change', () => { if (motion.matches) { playing = false; updatePlay(); } });
updatePlay();
let timer;
let cleanup;

function celebrate() {
  confetti.replaceChildren();
  const symbols = ['♥', '♡', '✦', '✧'];
  for (let i = 0; i < 48; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.textContent = symbols[i % symbols.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.fontSize = `${12 + Math.random() * 20}px`;
    piece.style.animationDelay = `${Math.random() * .9}s`;
    piece.style.setProperty('--drift', `${Math.random() * 160 - 80}px`);
    confetti.append(piece);
  }
  cleanup = setTimeout(() => confetti.replaceChildren(), 4700);
}

trigger.addEventListener('click', () => {
  clearInterval(timer);
  clearTimeout(cleanup);
  confetti.replaceChildren();
  message.hidden = true;
  countdown.hidden = false;
  let remaining = 3;
  number.textContent = remaining;
  dialog.showModal();
  timer = setInterval(() => {
    remaining--;
    if (remaining > 0) { number.textContent = remaining; return; }
    clearInterval(timer);
    countdown.hidden = true;
    message.hidden = false;
    document.querySelector('#again').focus();
    celebrate();
  }, 1000);
});

document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#again').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  clearInterval(timer);
  clearTimeout(cleanup);
  confetti.replaceChildren();
  trigger.focus();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
});

const petals = document.querySelector('#petals');
for (let i = 0; i < 13; i++) {
  const petal = document.createElement('span');
  petal.className = 'petal';
  petal.textContent = i % 3 ? '♡' : '✧';
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.fontSize = `${12 + Math.random() * 13}px`;
  petal.style.animationDuration = `${14 + Math.random() * 12}s`;
  petal.style.animationDelay = `${-Math.random() * 22}s`;
  petals.append(petal);
}
