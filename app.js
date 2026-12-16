const dialog = document.querySelector('#love-dialog');
const trigger = document.querySelector('#reveal-button');
const countdown = document.querySelector('#countdown');
const number = document.querySelector('#count-number');
const message = document.querySelector('#message');
const confetti = document.querySelector('#confetti');
const heartProgress = document.querySelector('#heart-progress');
const heartClip = document.querySelector('#heart-clip');
const loveScroll = document.querySelector('#love-scroll');
const loveTrack = document.querySelector('#love-track');
const scrollToggle = document.querySelector('#scroll-toggle');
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
let progressFrame;
let revealTimer;
let cleanup;
let scrollFrame;
let scrolling = !motion.matches;
let touching = false;
let scrollFocused = false;
let resumeAt = 0;
let scrollOffset = 0;
let lastFrame = 0;
let groupWidth = 0;

const loveNotes = [
  'Te quiero en cada sonrisa que me regalas.',
  'Me encanta compartir mis días contigo.',
  'Tus abrazos son mi lugar seguro.',
  'Me haces sonreír hasta en los días grises.',
  'Cada recuerdo contigo es un tesoro.',
  'Me enamora tu forma de ser.',
  'Gracias por cada momento a tu lado.',
  'Contigo, los pequeños detalles se vuelven enormes.',
  'Te quiero hasta donde llegan nuestros sueños.',
  'Tu risa es mi sonido favorito.',
  'Me encanta caminar de tu mano.',
  'Mi corazón se alegra cada vez que te veo.',
  'Quiero seguir creando recuerdos contigo.',
  'Te quiero más de lo que cabe en estas palabras.'
];

for (let copy = 0; copy < 3; copy++) {
  const group = document.createElement('div');
  group.className = 'love-group';
  if (copy) group.setAttribute('aria-hidden', 'true');
  for (const note of loveNotes) {
    const card = document.createElement('div');
    card.className = 'love-note';
    const heart = document.createElement('span');
    heart.className = 'note-heart';
    heart.setAttribute('aria-hidden', 'true');
    heart.textContent = '♥';
    const text = document.createElement('p');
    text.textContent = note;
    card.append(heart, text);
    group.append(card);
  }
  loveTrack.append(group);
}

function setScrollButton() {
  scrollToggle.textContent = scrolling ? 'Ⅱ Pausar movimiento' : '▷ Reanudar movimiento';
  scrollToggle.setAttribute('aria-label', scrolling ? 'Pausar desplazamiento' : 'Reanudar desplazamiento');
}

function scrollNotes(time) {
  const elapsed = lastFrame ? Math.min(time - lastFrame, 50) : 0;
  lastFrame = time;
  if (scrolling && !touching && !scrollFocused && time >= resumeAt && !document.hidden) {
    if (groupWidth) {
      scrollOffset = (scrollOffset + elapsed * .032) % groupWidth;
      loveScroll.scrollLeft = scrollOffset;
    }
  } else {
    scrollOffset = loveScroll.scrollLeft;
  }
  scrollFrame = requestAnimationFrame(scrollNotes);
}

scrollToggle.addEventListener('click', () => {
  scrolling = !scrolling;
  scrollOffset = loveScroll.scrollLeft;
  setScrollButton();
});
loveScroll.addEventListener('pointerdown', () => { touching = true; scrollFocused = false; });
window.addEventListener('pointerup', () => { if (touching) { touching = false; resumeAt = performance.now() + 1800; } });
window.addEventListener('pointercancel', () => { touching = false; resumeAt = performance.now() + 1800; });
loveScroll.addEventListener('focusin', () => { scrollFocused = loveScroll.matches(':focus-visible'); });
loveScroll.addEventListener('focusout', () => { scrollFocused = false; });
loveScroll.addEventListener('wheel', () => { resumeAt = performance.now() + 1800; });
window.addEventListener('resize', () => {
  if (dialog.open && !message.hidden) groupWidth = loveTrack.firstElementChild.getBoundingClientRect().width;
});
motion.addEventListener('change', () => { if (motion.matches) { scrolling = false; setScrollButton(); } });
setScrollButton();

function setHeartProgress(value) {
  const height = 112 * value / 100;
  heartClip.setAttribute('y', String(112 - height));
  heartClip.setAttribute('height', String(height));
  heartProgress.setAttribute('aria-valuenow', String(value));
  number.textContent = `${value}%`;
}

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
  cancelAnimationFrame(progressFrame);
  clearTimeout(revealTimer);
  clearTimeout(cleanup);
  confetti.replaceChildren();
  dialog.classList.remove('revealed');
  message.hidden = true;
  countdown.hidden = false;
  setHeartProgress(1);
  dialog.showModal();
  window.fireworks.launch('click');
  let start;
  function fillHeart(time) {
    if (start === undefined) start = time;
    const value = Math.min(100, Math.max(1, Math.floor((time - start) / 30)));
    setHeartProgress(value);
    if (value < 100) { progressFrame = requestAnimationFrame(fillHeart); return; }
    revealTimer = setTimeout(() => {
      countdown.hidden = true;
      dialog.classList.add('revealed');
      message.hidden = false;
      groupWidth = loveTrack.firstElementChild.getBoundingClientRect().width;
      loveScroll.scrollLeft = 0;
      scrollOffset = 0;
      lastFrame = 0;
      resumeAt = 0;
      touching = false;
      scrollFocused = false;
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(scrollNotes);
      document.querySelector('#again').focus();
      window.fireworks.launch('finale');
      if (!motion.matches) celebrate();
    }, 250);
  }
  progressFrame = requestAnimationFrame(fillHeart);
});

document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#again').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  cancelAnimationFrame(progressFrame);
  cancelAnimationFrame(scrollFrame);
  clearTimeout(revealTimer);
  clearTimeout(cleanup);
  window.fireworks.stop();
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
