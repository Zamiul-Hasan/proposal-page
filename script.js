// ===========================
// Web Audio Romantic Chimes (Zero external audio dependencies)
// ===========================
let audioCtx = null;
let soundEnabled = true;

const soundToggle = document.getElementById('soundToggle');
const soundLabel = document.getElementById('soundLabel');

if (soundToggle) {
  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.classList.toggle('muted', !soundEnabled);
    soundLabel.textContent = soundEnabled ? 'Sound On' : 'Muted';
  });
}

function playTone(freq, duration = 0.25, delay = 0, type = 'sine', gainVal = 0.08) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (_) {
    // Ignore audio errors if blocked by browser policy
  }
}

function playOpenChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.45, i * 0.08, 'triangle', 0.07));
}

function playDodgePop() {
  playTone(420, 0.12, 0, 'sine', 0.05);
  playTone(580, 0.1, 0.05, 'sine', 0.04);
}

function playCelebrationChord() {
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
  notes.forEach((f, i) => playTone(f, 0.85, i * 0.07, 'triangle', 0.08));
}

// ===========================
// Canvas Particle System: Floating Hearts, Starlight & Fireworks
// ===========================
const canvas = document.getElementById('fxCanvas');
const ctx = canvas.getContext('2d');
let cw = (canvas.width = window.innerWidth);
let ch = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  cw = canvas.width = window.innerWidth;
  ch = canvas.height = window.innerHeight;
});

const stars = Array.from({ length: 55 }, () => ({
  x: Math.random() * cw,
  y: Math.random() * ch,
  r: Math.random() * 1.6 + 0.4,
  phase: Math.random() * Math.PI * 2,
  speed: 0.015 + Math.random() * 0.025
}));

const floatingHearts = Array.from({ length: 18 }, () => ({
  x: Math.random() * cw,
  y: Math.random() * ch,
  size: 8 + Math.random() * 12,
  vy: -(0.35 + Math.random() * 0.65),
  vx: (Math.random() - 0.5) * 0.4,
  alpha: 0.12 + Math.random() * 0.25,
  sway: Math.random() * Math.PI * 2
}));

const bursts = [];

function drawHeartShape(x, y, size, color, alpha, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.4);
  ctx.bezierCurveTo(0, -s * 0.3, -s, -s * 0.3, -s, s * 0.3);
  ctx.bezierCurveTo(-s, s * 0.9, 0, s * 1.25, 0, s * 1.6);
  ctx.bezierCurveTo(0, s * 1.25, s, s * 0.9, s, s * 0.3);
  ctx.bezierCurveTo(s, -s * 0.3, 0, -s * 0.3, 0, s * 0.4);
  ctx.fill();
  ctx.restore();
}

function spawnFirework(x, y, count = 42) {
  const palette = ['#ff4d79', '#ff85a2', '#ffd166', '#ffffff', '#f472b6'];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const speed = 2.2 + Math.random() * 5.8;
    bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 8,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1,
      decay: 0.012 + Math.random() * 0.012,
      isHeart: Math.random() > 0.45,
      rot: Math.random() * Math.PI
    });
  }
}

function animateCanvas() {
  ctx.clearRect(0, 0, cw, ch);

  // Twinkling stars
  stars.forEach((st) => {
    st.phase += st.speed;
    const a = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(st.phase));
    ctx.fillStyle = `rgba(255, 240, 245, ${a})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Ambient floating hearts
  floatingHearts.forEach((h) => {
    h.sway += 0.02;
    h.y += h.vy;
    h.x += h.vx + Math.sin(h.sway) * 0.35;
    if (h.y < -30) {
      h.y = ch + 30;
      h.x = Math.random() * cw;
    }
    drawHeartShape(h.x, h.y, h.size, '#ff6b8b', h.alpha);
  });

  // Celebration fireworks / heart confetti
  for (let i = bursts.length - 1; i >= 0; i--) {
    const p = bursts[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06; // soft gravity
    p.vx *= 0.985;
    p.alpha -= p.decay;
    p.rot += 0.04;
    if (p.alpha <= 0) {
      bursts.splice(i, 1);
      continue;
    }
    if (p.isHeart) {
      drawHeartShape(p.x, p.y, p.size, p.color, p.alpha, p.rot);
    } else {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  requestAnimationFrame(animateCanvas);
}

animateCanvas();

// ===========================
// Stage Management
// ===========================
const stageEnvelope = document.getElementById('stageEnvelope');
const stageProposal = document.getElementById('stageProposal');
const stageCelebration = document.getElementById('stageCelebration');

function showStage(target) {
  [stageEnvelope, stageProposal, stageCelebration].forEach((s) => s.classList.remove('active'));
  target.classList.add('active');
}

// Stage 1: Envelope Open
const envelopeBtn = document.getElementById('envelopeBtn');
const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');

function openEnvelope() {
  if (envelopeBtn.classList.contains('opening')) return;
  envelopeBtn.classList.add('opening');
  playOpenChime();
  setTimeout(() => {
    showStage(stageProposal);
  }, 680);
}

envelopeBtn.addEventListener('click', openEnvelope);
openEnvelopeBtn.addEventListener('click', openEnvelope);
envelopeBtn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openEnvelope();
  }
});

// ===========================
// Stage 2: Proposal Interactions, 3D Tilt & Dodging "No"
// ===========================
const proposalCard = document.getElementById('proposalCard');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const pleadingText = document.getElementById('pleadingText');
const reasonText = document.getElementById('reasonText');

// Subtle 3D tilt on desktop
if (proposalCard && window.matchMedia('(pointer: fine)').matches) {
  proposalCard.addEventListener('mousemove', (e) => {
    const rect = proposalCard.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
    proposalCard.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  proposalCard.addEventListener('mouseleave', () => {
    proposalCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  });
}

// Rotating sweet reasons
const reasons = [
  'Your smile makes even ordinary days unforgettable.',
  'Every conversation with you feels like my favorite part of the day.',
  'You inspire me to be kinder, happier, and better every single day.',
  'Life just makes a whole lot more sense when you are in it.'
];
let reasonIdx = 0;
setInterval(() => {
  if (!stageProposal.classList.contains('active')) return;
  reasonIdx = (reasonIdx + 1) % reasons.length;
  reasonText.style.opacity = '0';
  setTimeout(() => {
    reasonText.textContent = reasons[reasonIdx];
    reasonText.style.opacity = '1';
  }, 260);
}, 3800);

// Playful dodging No button
const noMessages = [
  'No',
  'Are you sure?',
  'Really sure? 🥺',
  'Think again! 💭',
  'Please? Pretty please!',
  'You’re breaking my heart 💔',
  'Nice try, catch me! 😜'
];
const pleadingMessages = [
  'Every moment feels brighter with you around. Answer honestly! ✨',
  'Wait... did your finger slip? Try the pink button instead! 😉',
  'Look how shiny that "Yes, Forever!" button is getting... 💖',
  'Come on, you know the real answer in your heart! 🥰',
  'I promise endless laughs, coffee dates, and bad jokes! ☕✨'
];

let dodgeCount = 0;

function moveNoButton(e) {
  if (e && e.type === 'touchstart') {
    e.preventDefault();
  }
  dodgeCount++;
  playDodgePop();

  const btnW = noBtn.offsetWidth || 100;
  const btnH = noBtn.offsetHeight || 48;
  const pad = 24;
  const maxX = Math.max(pad, window.innerWidth - btnW - pad);
  const maxY = Math.max(pad, window.innerHeight - btnH - pad);

  const newLeft = pad + Math.random() * (maxX - pad);
  const newTop = pad + Math.random() * (maxY - pad);

  noBtn.style.position = 'fixed';
  noBtn.style.left = `${newLeft}px`;
  noBtn.style.top = `${newTop}px`;

  const shrink = Math.max(0.72, 1 - dodgeCount * 0.04);
  noBtn.style.transform = `scale(${shrink})`;
  noBtn.textContent = noMessages[Math.min(dodgeCount, noMessages.length - 1)];

  const grow = Math.min(1.36, 1 + dodgeCount * 0.06);
  yesBtn.style.transform = `scale(${grow})`;

  pleadingText.textContent = pleadingMessages[Math.min(dodgeCount, pleadingMessages.length - 1)];
}

noBtn.addEventListener('mouseover', moveNoButton);
noBtn.addEventListener('touchstart', moveNoButton, { passive: false });
noBtn.addEventListener('click', moveNoButton);

// ===========================
// Stage 3: Yes Celebration & Love Letter
// ===========================
const typedLetter = document.getElementById('typedLetter');
const dateChips = document.querySelectorAll('.date-chip');
const dateTicket = document.getElementById('dateTicket');
const selectedDateText = document.getElementById('selectedDateText');
const fireworksBtn = document.getElementById('fireworksBtn');
const replayBtn = document.getElementById('replayBtn');

const letterContent =
  "Thank you for saying yes and making my heart smile brighter than a thousand stars. " +
  "I can't wait for all our late-night talks, spontaneous adventures, and quiet moments together.";

let typingTimer = null;

function typeLoveLetter() {
  if (typingTimer) clearTimeout(typingTimer);
  typedLetter.textContent = '';
  let idx = 0;
  const step = () => {
    if (idx < letterContent.length) {
      typedLetter.textContent += letterContent[idx++];
      typingTimer = setTimeout(step, 26);
    }
  };
  step();
}

function launchCelebrationShow() {
  spawnFirework(cw * 0.5, ch * 0.38, 52);
  setTimeout(() => spawnFirework(cw * 0.25, ch * 0.32, 38), 260);
  setTimeout(() => spawnFirework(cw * 0.75, ch * 0.34, 38), 480);
  setTimeout(() => spawnFirework(cw * 0.5, ch * 0.25, 45), 760);
}

yesBtn.addEventListener('click', () => {
  // Reset fixed No button before switching stages
  noBtn.style.position = '';
  noBtn.style.left = '';
  noBtn.style.top = '';
  noBtn.style.transform = '';
  showStage(stageCelebration);
  playCelebrationChord();
  launchCelebrationShow();
  typeLoveLetter();
});

dateChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    dateChips.forEach((c) => c.classList.remove('selected'));
    chip.classList.add('selected');
    selectedDateText.textContent = chip.getAttribute('data-date') || chip.textContent;
    dateTicket.hidden = false;
    playOpenChime();
    spawnFirework(cw * 0.5, ch * 0.65, 28);
  });
});

fireworksBtn.addEventListener('click', () => {
  playCelebrationChord();
  launchCelebrationShow();
});

replayBtn.addEventListener('click', () => {
  dodgeCount = 0;
  noBtn.textContent = 'No';
  yesBtn.style.transform = '';
  dateChips.forEach((c) => c.classList.remove('selected'));
  dateTicket.hidden = true;
  envelopeBtn.classList.remove('opening');
  showStage(stageEnvelope);
});


// ===========================
// Creative FX: Shooting Stars, Drifting Petals, Cursor Sparkle Trail & Flip Tiles
// ===========================
const petals = Array.from({ length: 14 }, () => ({
  x: Math.random() * cw,
  y: Math.random() * ch,
  w: 6 + Math.random() * 6,
  h: 10 + Math.random() * 8,
  vy: 0.45 + Math.random() * 0.65,
  vx: -0.25 + Math.random() * 0.5,
  rot: Math.random() * Math.PI * 2,
  vrot: (Math.random() - 0.5) * 0.025,
  alpha: 0.22 + Math.random() * 0.28
}));

const shootingStars = [];
const cursorTrail = [];

setInterval(() => {
  if (Math.random() > 0.35) {
    shootingStars.push({
      x: Math.random() * cw * 0.75,
      y: Math.random() * ch * 0.35,
      len: 70 + Math.random() * 70,
      speed: 9 + Math.random() * 5,
      alpha: 0.9
    });
  }
}, 2600);

window.addEventListener('pointermove', (e) => {
  if (cursorTrail.length < 35) {
    cursorTrail.push({
      x: e.clientX,
      y: e.clientY,
      size: 4 + Math.random() * 4,
      alpha: 0.75,
      vx: (Math.random() - 0.5) * 0.7,
      vy: -0.4 - Math.random() * 0.6,
      isHeart: Math.random() > 0.65
    });
  }
}, { passive: true });

function animateExtraFX() {
  // Drifting rose petals
  petals.forEach((p) => {
    p.y += p.vy;
    p.x += p.vx + Math.sin(p.y * 0.015) * 0.45;
    p.rot += p.vrot;
    if (p.y > ch + 20) {
      p.y = -20;
      p.x = Math.random() * cw;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = '#ff85a2';
    ctx.beginPath();
    ctx.ellipse(0, 0, p.w * 0.5, p.h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Shooting stars
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const s = shootingStars[i];
    s.x += s.speed;
    s.y += s.speed * 0.45;
    s.alpha -= 0.022;
    if (s.alpha <= 0) {
      shootingStars.splice(i, 1);
      continue;
    }
    ctx.save();
    const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.len, s.y - s.len * 0.45);
    grad.addColorStop(0, `rgba(255, 240, 245, ${s.alpha})`);
    grad.addColorStop(1, 'rgba(255, 240, 245, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.len, s.y - s.len * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Cursor sparkle & mini-heart trail
  for (let i = cursorTrail.length - 1; i >= 0; i--) {
    const c = cursorTrail[i];
    c.x += c.vx;
    c.y += c.vy;
    c.alpha -= 0.028;
    if (c.alpha <= 0) {
      cursorTrail.splice(i, 1);
      continue;
    }
    if (c.isHeart) {
      drawHeartShape(c.x, c.y, c.size * 1.4, '#ff85a2', c.alpha);
    } else {
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  requestAnimationFrame(animateExtraFX);
}

animateExtraFX();

// Tap/Click support for 3D Flip Tiles (especially on mobile)
document.querySelectorAll('.flip-tile').forEach((tile) => {
  tile.addEventListener('click', () => {
    tile.classList.toggle('flipped');
    playTone(660, 0.14, 0, 'triangle', 0.04);
  });
});


// ===========================
// Step Progress Sync, Signature Reveal & Copy Date Note
// ===========================
const stepDots = document.querySelectorAll('.step-dot');

function updateStepIndicator(activeIdx) {
  stepDots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === activeIdx);
    dot.classList.toggle('done', idx < activeIdx);
  });
}

const origShowStage = showStage;
showStage = function (target) {
  origShowStage(target);
  if (target === stageEnvelope) updateStepIndicator(0);
  else if (target === stageProposal) updateStepIndicator(1);
  else if (target === stageCelebration) updateStepIndicator(2);
};

// Reveal signature smoothly when love letter finishes typing
const letterSign = document.getElementById('letterSign');
const origTypeLoveLetter = typeLoveLetter;
typeLoveLetter = function () {
  if (letterSign) letterSign.classList.remove('visible');
  origTypeLoveLetter();
  setTimeout(() => {
    if (letterSign) letterSign.classList.add('visible');
  }, letterContent.length * 26 + 200);
};

// Copy selected date note to clipboard
const copyDateBtn = document.getElementById('copyDateBtn');
if (copyDateBtn) {
  copyDateBtn.addEventListener('click', async () => {
    const chosen = selectedDateText.textContent || 'Our First Date';
    const msg = `I said YES! ❤️ Let's go for: ${chosen}`;
    try {
      await navigator.clipboard.writeText(msg);
      copyDateBtn.textContent = 'Copied! 💖';
      setTimeout(() => {
        copyDateBtn.textContent = 'Copy Note';
      }, 2000);
    } catch (_) {
      copyDateBtn.textContent = 'Ready to Share!';
    }
  });
}
