// ===========================
// Web Audio Romantic Chimes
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

function playTone(freq, duration = 0.25, delay = 0, type = 'sine', gainVal = 0.07) {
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
  } catch (_) {}
}

function playOpenChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.42, i * 0.08, 'triangle', 0.06));
}

function playDodgePop() {
  playTone(440, 0.11, 0, 'sine', 0.05);
  playTone(587, 0.09, 0.05, 'sine', 0.04);
}

function playCelebrationChord() {
  [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, i) => playTone(f, 0.85, i * 0.07, 'triangle', 0.07));
}

// ===========================
// Canvas Particle System: Floating Hearts, Rose Petals & Fireworks
// ===========================
const canvas = document.getElementById('fxCanvas');
const ctx = canvas.getContext('2d');
let cw = (canvas.width = window.innerWidth);
let ch = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  cw = canvas.width = window.innerWidth;
  ch = canvas.height = window.innerHeight;
});

const floatingHearts = Array.from({ length: 14 }, () => ({
  x: Math.random() * cw,
  y: Math.random() * ch,
  size: 10 + Math.random() * 12,
  vy: -(0.32 + Math.random() * 0.55),
  vx: (Math.random() - 0.5) * 0.35,
  alpha: 0.14 + Math.random() * 0.2,
  sway: Math.random() * Math.PI * 2,
  color: Math.random() > 0.45 ? '#e6396b' : '#ffffff'
}));

const petals = Array.from({ length: 10 }, () => ({
  x: Math.random() * cw,
  y: Math.random() * ch,
  w: 6 + Math.random() * 5,
  h: 9 + Math.random() * 6,
  vy: 0.4 + Math.random() * 0.5,
  vx: (Math.random() - 0.5) * 0.4,
  rot: Math.random() * Math.PI * 2,
  vrot: (Math.random() - 0.5) * 0.02,
  alpha: 0.22 + Math.random() * 0.25
}));

const bursts = [];
const cursorTrail = [];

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

function spawnFirework(x, y, count = 40) {
  const palette = ['#be2558', '#e6396b', '#ff7597', '#ffffff', '#f59e0b'];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const speed = 2.2 + Math.random() * 5.6;
    bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 6 + Math.random() * 8,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1,
      decay: 0.013 + Math.random() * 0.012,
      isHeart: Math.random() > 0.4,
      rot: Math.random() * Math.PI
    });
  }
}

window.addEventListener('pointermove', (e) => {
  if (cursorTrail.length < 28) {
    cursorTrail.push({
      x: e.clientX,
      y: e.clientY,
      size: 5 + Math.random() * 4,
      alpha: 0.65,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -0.4 - Math.random() * 0.5
    });
  }
}, { passive: true });

function animateCanvas() {
  ctx.clearRect(0, 0, cw, ch);

  floatingHearts.forEach((h) => {
    h.sway += 0.02;
    h.y += h.vy;
    h.x += h.vx + Math.sin(h.sway) * 0.3;
    if (h.y < -30) {
      h.y = ch + 30;
      h.x = Math.random() * cw;
    }
    drawHeartShape(h.x, h.y, h.size, h.color, h.alpha);
  });

  petals.forEach((p) => {
    p.y += p.vy;
    p.x += p.vx + Math.sin(p.y * 0.015) * 0.4;
    p.rot += p.vrot;
    if (p.y > ch + 20) {
      p.y = -20;
      p.x = Math.random() * cw;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = '#ff7597';
    ctx.beginPath();
    ctx.ellipse(0, 0, p.w * 0.5, p.h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  for (let i = cursorTrail.length - 1; i >= 0; i--) {
    const c = cursorTrail[i];
    c.x += c.vx;
    c.y += c.vy;
    c.alpha -= 0.03;
    if (c.alpha <= 0) {
      cursorTrail.splice(i, 1);
      continue;
    }
    drawHeartShape(c.x, c.y, c.size, '#e6396b', c.alpha);
  }

  for (let i = bursts.length - 1; i >= 0; i--) {
    const p = bursts[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06;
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
// Stage Management & Progress (5 Pages)
// ===========================
const stageEnvelope = document.getElementById('stageEnvelope');
const stageStory = document.getElementById('stageStory');
const stageProposal = document.getElementById('stageProposal');
const stageCelebration = document.getElementById('stageCelebration');
const stagePromises = document.getElementById('stagePromises');
const stepDots = document.querySelectorAll('.step-dot');

function updateStepIndicator(activeIdx) {
  stepDots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === activeIdx);
    dot.classList.toggle('done', idx < activeIdx);
  });
}

function showStage(target) {
  [stageEnvelope, stageStory, stageProposal, stageCelebration, stagePromises].forEach((s) =>
    s.classList.remove('active')
  );
  target.classList.add('active');
  if (target === stageEnvelope) updateStepIndicator(0);
  else if (target === stageStory) updateStepIndicator(1);
  else if (target === stageProposal) updateStepIndicator(2);
  else if (target === stageCelebration) updateStepIndicator(3);
  else if (target === stagePromises) updateStepIndicator(4);
}

// Page 1 -> Page 2
const envelopeBtn = document.getElementById('envelopeBtn');
const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
const toQuestionBtn = document.getElementById('toQuestionBtn');

function openEnvelope() {
  if (envelopeBtn.classList.contains('opening')) return;
  envelopeBtn.classList.add('opening');
  playOpenChime();
  setTimeout(() => {
    showStage(stageStory);
  }, 680);
}

if (toQuestionBtn) {
  toQuestionBtn.addEventListener('click', () => {
    playOpenChime();
    showStage(stageProposal);
  });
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
// Stage 2: Proposal Interactions, 3D Flip Tiles & Dodging "No"
// ===========================
const proposalCard = document.getElementById('proposalCard');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const pleadingText = document.getElementById('pleadingText');
const reasonText = document.getElementById('reasonText');

if (proposalCard && window.matchMedia('(pointer: fine)').matches) {
  proposalCard.addEventListener('mousemove', (e) => {
    const rect = proposalCard.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 5;
    proposalCard.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  proposalCard.addEventListener('mouseleave', () => {
    proposalCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
  });
}

document.querySelectorAll('.flip-tile').forEach((tile) => {
  tile.addEventListener('click', () => {
    tile.classList.toggle('flipped');
    playTone(660, 0.14, 0, 'triangle', 0.04);
  });
});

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
  'Every moment feels warmer and brighter with you around.',
  'Wait... did your finger slip? Try the berry button instead! 😉',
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
  const btnH = noBtn.offsetHeight || 46;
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

  const grow = Math.min(1.32, 1 + dodgeCount * 0.05);
  yesBtn.style.transform = `scale(${grow})`;

  pleadingText.textContent = pleadingMessages[Math.min(dodgeCount, pleadingMessages.length - 1)];
}

noBtn.addEventListener('mouseover', moveNoButton);
noBtn.addEventListener('touchstart', moveNoButton, { passive: false });
noBtn.addEventListener('click', moveNoButton);

// ===========================
// Stage 3: Celebration, Letter & VIP Date Pass
// ===========================
const typedLetter = document.getElementById('typedLetter');
const letterSign = document.getElementById('letterSign');
const dateChips = document.querySelectorAll('.date-chip');
const dateTicket = document.getElementById('dateTicket');
const selectedDateText = document.getElementById('selectedDateText');
const copyDateBtn = document.getElementById('copyDateBtn');
const fireworksBtn = document.getElementById('fireworksBtn');
const replayBtn = document.getElementById('replayBtn');

const letterContent =
  "Thank you for saying yes and making my heart smile brighter than a thousand stars. " +
  "I can't wait for all our late-night talks, spontaneous adventures, and quiet moments together.";

let typingTimer = null;

function typeLoveLetter() {
  if (typingTimer) clearTimeout(typingTimer);
  if (letterSign) letterSign.classList.remove('visible');
  typedLetter.textContent = '';
  let idx = 0;
  const step = () => {
    if (idx < letterContent.length) {
      typedLetter.textContent += letterContent[idx++];
      typingTimer = setTimeout(step, 24);
    } else if (letterSign) {
      letterSign.classList.add('visible');
    }
  };
  step();
}

function launchCelebrationShow() {
  spawnFirework(cw * 0.5, ch * 0.36, 46);
  setTimeout(() => spawnFirework(cw * 0.25, ch * 0.3, 34), 260);
  setTimeout(() => spawnFirework(cw * 0.75, ch * 0.32, 34), 480);
}

yesBtn.addEventListener('click', () => {
  noBtn.style.position = '';
  noBtn.style.left = '';
  noBtn.style.top = '';
  noBtn.style.transform = '';
  showStage(stageCelebration);
  playCelebrationChord();
  launchCelebrationShow();
  typeLoveLetter();
});

const toPromisesBtn = document.getElementById('toPromisesBtn');
const finalFireworksBtn = document.getElementById('finalFireworksBtn');
const certificateSummary = document.getElementById('certificateSummary');

dateChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    dateChips.forEach((c) => c.classList.remove('selected'));
    chip.classList.add('selected');
    const chosen = chip.getAttribute('data-date') || chip.textContent;
    selectedDateText.textContent = chosen;
    if (certificateSummary) {
      certificateSummary.textContent = `Sealed with love & locked in for: ${chosen}`;
    }
    dateTicket.hidden = false;
    playOpenChime();
    spawnFirework(cw * 0.5, ch * 0.65, 24);
  });
});

if (toPromisesBtn) {
  toPromisesBtn.addEventListener('click', () => {
    playOpenChime();
    showStage(stagePromises);
  });
}

if (finalFireworksBtn) {
  finalFireworksBtn.addEventListener('click', () => {
    playCelebrationChord();
    launchCelebrationShow();
  });
}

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
