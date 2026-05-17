/* ===================================================
   NEONBET – JavaScript Educacional
   Todos os jogos com lógica completa
   =================================================== */

// ---- STATE ----
let state = {
  balance: 1000,
  user: null,
  jackpot: 485230.50,
  onlineCount: 1247,
  betHistory: [],
  currentSection: 'lobby',
};

// ---- UTILS ----
const fmt = v => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rand = (a, b) => Math.random() * (b - a) + a;
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function updateBalance(delta, animate = true) {
  state.balance += delta;
  if (state.balance < 0) state.balance = 0;
  const el = $('balance-display');
  el.textContent = fmt(state.balance);
  if (animate) {
    el.style.transform = 'scale(1.3)';
    el.style.textShadow = delta > 0
      ? '0 0 30px var(--green), 0 0 60px var(--green)'
      : '0 0 30px var(--red), 0 0 60px var(--red)';
    setTimeout(() => { el.style.transform = ''; el.style.textShadow = ''; }, 600);
  }
}

function addHistory(game, bet, result, gainLoss) {
  state.betHistory.unshift({ game, bet, result, gainLoss, balance: state.balance });
  const tbody = $('historico-tbody');
  const empty = $('historico-empty');
  if (empty) empty.style.display = 'none';
  const sign = gainLoss >= 0 ? '+' : '';
  const cls = gainLoss >= 0 ? 'h-win' : 'h-loss';
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${game}</td><td>${fmt(bet)}</td><td>${result}</td><td class="${cls}">${sign}${fmt(gainLoss)}</td><td>${fmt(state.balance)}</td>`;
  tbody.prepend(tr);
}

function showResult(win, amount, msg = '') {
  const overlay = $('result-overlay');
  const box = $('result-box');
  const icon = $('result-icon');
  const title = $('result-title');
  const amtEl = $('result-amount');

  overlay.classList.remove('hidden');
  if (win) {
    box.classList.add('win');
    icon.textContent = '🏆';
    title.textContent = 'VITÓRIA!';
    title.className = 'result-title win-title';
    amtEl.textContent = '+' + fmt(amount);
    spawnConfetti();
    playSound('win');
  } else {
    box.classList.remove('win');
    icon.textContent = '💔';
    title.textContent = 'PERDEU!';
    title.className = 'result-title loss-title';
    amtEl.textContent = '-' + fmt(amount);
    playSound('lose');
  }
  if (msg) amtEl.textContent += '\n' + msg;
}

function closeResult() {
  $('result-overlay').classList.add('hidden');
}

// ---- SOUNDS (Web Audio API) ----
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function playSound(type) {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    if (type === 'win') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(880, ctx.currentTime + 0.2);
      osc.frequency.linearRampToValueAtTime(1320, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      osc.start(); osc.stop(ctx.currentTime + 0.6);
    } else if (type === 'lose') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
      osc.start(); osc.stop(ctx.currentTime + 0.5);
    } else if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.08);
      osc.start(); osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'cashout') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(780, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
      osc.start(); osc.stop(ctx.currentTime + 0.4);
    }
  } catch(e) {}
}

// ---- CONFETTI ----
function spawnConfetti() {
  const colors = ['#ff2244','#ffd700','#00ff88','#00aaff','#aa44ff','#ff8800'];
  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = rand(5, 95) + 'vw';
    el.style.background = colors[randInt(0, colors.length - 1)];
    el.style.animationDuration = rand(1.5, 3.5) + 's';
    el.style.animationDelay = rand(0, 0.8) + 's';
    el.style.width = el.style.height = randInt(6, 14) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}

// ---- PARTICLES BACKGROUND ----
function initParticles() {
  const canvas = $('particles-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize(); window.addEventListener('resize', resize);

  for (let i = 0; i < 120; i++) {
    particles.push({
      x: rand(0, innerWidth), y: rand(0, innerHeight),
      vx: rand(-0.3, 0.3), vy: rand(-0.5, -0.1),
      size: rand(1, 3), opacity: rand(0.1, 0.6),
      color: Math.random() < 0.7 ? '#ff2244' : Math.random() < 0.5 ? '#ffd700' : '#00ff88',
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.y < -5) { p.y = canvas.height + 5; p.x = rand(0, canvas.width); }
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    });
    ctx.globalAlpha = 1;

    // connect nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = 'rgba(255,34,68,' + (0.08 * (1 - dist / 80)) + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

// ---- JACKPOT ----
function startJackpot() {
  setInterval(() => {
    state.jackpot += rand(0.1, 2.5);
    $('jackpot-display').textContent = fmt(state.jackpot);
  }, 200);
}

// ---- ONLINE COUNT ----
function startOnlineCount() {
  setInterval(() => {
    state.onlineCount += randInt(-3, 5);
    state.onlineCount = Math.max(800, Math.min(3500, state.onlineCount));
    $('online-count').textContent = state.onlineCount.toLocaleString('pt-BR');
  }, 3000);
}

// ---- LIVE FEED ----
const feedNames = ['Carlos M.','Juliana R.','Pedro L.','Amanda S.','Rafael T.','Fernanda K.','Lucas V.','Beatriz N.','Gustavo C.','Mariana D.'];
const feedGames = ['Crash','Roleta','Mines','Dado','Cara/Coroa','Número'];
function buildLiveFeed() {
  const feed = $('live-feed');
  const inner = document.createElement('div');
  inner.className = 'feed-inner';
  let html = '';
  for (let i = 0; i < 20; i++) {
    const name = feedNames[randInt(0, feedNames.length - 1)];
    const game = feedGames[randInt(0, feedGames.length - 1)];
    const win = Math.random() > 0.45;
    const amount = randInt(5, 500);
    html += `<span class="feed-item">${name} ${win ? '<span class="feed-win">GANHOU</span>' : '<span class="feed-loss">PERDEU</span>'} ${fmt(amount)} em ${game}</span>`;
  }
  inner.innerHTML = html + html; // duplicate for seamless loop
  feed.appendChild(inner);
}

// ---- NAVIGATION ----
function showSection(name) {
  document.querySelectorAll('.game-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  $('sec-' + name).classList.add('active');
  const btns = document.querySelectorAll('.nav-btn');
  btns.forEach(b => { if (b.textContent.toLowerCase().includes(name.split('').slice(0,3).join(''))) b.classList.add('active'); });
  state.currentSection = name;
  playSound('click');
}

// ====================================================
// LOGIN
// ====================================================
function maskCPF(input) {
  let v = input.value.replace(/\D/g, '');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  input.value = v;
}

function validateCPF(cpf) {
  cpf = cpf.replace(/\D/g, '');
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(cpf[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(cpf[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(cpf[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  return rest === parseInt(cpf[10]);
}

function handleLogin(e) {
  e.preventDefault();
  const nome = $('inp-nome').value.trim();
  const cpf = $('inp-cpf').value.trim();
  const email = $('inp-email').value.trim();
  const senha = $('inp-senha').value;
  let ok = true;

  const setErr = (id, msg) => { $(id).textContent = msg; ok = ok && !msg; };
  setErr('err-nome', nome.length < 3 ? 'Nome deve ter ao menos 3 caracteres.' : '');
  setErr('err-cpf', !validateCPF(cpf) ? 'CPF inválido. Verifique e tente novamente.' : '');
  setErr('err-email', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'E-mail inválido.' : '');
  setErr('err-senha', senha.length < 6 ? 'Senha deve ter ao menos 6 caracteres.' : '');

  if (!ok) return false;

  state.user = { nome, cpf, email };
  $('login-screen').classList.remove('active');
  $('app-screen').classList.add('active');
  buildLiveFeed();
  initCrashCanvas();
  return false;
}

function togglePass() {
  const inp = $('inp-senha');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function logout() {
  $('app-screen').classList.remove('active');
  $('login-screen').classList.add('active');
  crashReset();
}

// ====================================================
// CRASH
// ====================================================
let crashState = {
  running: false, crashed: false, betPlaced: false,
  mult: 1.0, bet: 0, interval: null, points: [],
  crashAt: 1.0, cashedOut: false,
};

function initCrashCanvas() {
  const canvas = $('crash-canvas');
  if (!canvas) return;
  drawCrashIdle();
}

function crashReset() {
  const cs = crashState;
  cs.running = false; cs.crashed = false; cs.betPlaced = false;
  cs.mult = 1.0; cs.bet = 0; cs.cashedOut = false; cs.points = [];
  clearInterval(cs.interval);
  $('crash-btn').classList.remove('hidden');
  $('crash-cashout-btn').classList.add('hidden');
  $('crash-btn').disabled = false;
  $('crash-mult').className = 'crash-multiplier';
  $('crash-mult').textContent = '1.00x';
  $('crash-status').textContent = 'Aguardando aposta...';
  $('crash-potential').textContent = 'Ganho potencial: R$ 0,00';
  drawCrashIdle();
}

function drawCrashIdle() {
  const canvas = $('crash-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth || 600;
  canvas.height = canvas.offsetHeight || 400;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // grid
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
  for (let y = 0; y < canvas.height; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
}

function getCrashPoint() {
  const r = Math.random();
  if (r < 0.35) return rand(1.0, 1.5);
  if (r < 0.60) return rand(1.5, 2.5);
  if (r < 0.80) return rand(2.5, 5.0);
  if (r < 0.93) return rand(5.0, 15.0);
  return rand(15.0, 100.0);
}

function crashBet() {
  const bet = parseFloat($('crash-bet').value);
  if (!bet || bet <= 0 || bet > state.balance) { alert('Valor de aposta inválido!'); return; }
  updateBalance(-bet);
  crashState.bet = bet;
  crashState.betPlaced = true;
  crashState.cashedOut = false;
  crashState.crashAt = getCrashPoint();
  crashState.mult = 1.0;
  crashState.points = [];
  crashState.crashed = false;
  crashState.running = true;

  $('crash-btn').disabled = true;
  $('crash-btn').classList.add('hidden');
  $('crash-cashout-btn').classList.remove('hidden');
  $('crash-status').textContent = 'Voando! Saque antes do crash!';
  playSound('click');

  const autoVal = parseFloat($('crash-auto').value) || 0;

  crashState.interval = setInterval(() => {
    if (!crashState.running) return;
    crashState.mult += crashState.mult * 0.018;
    crashState.points.push(crashState.mult);
    $('crash-mult').textContent = crashState.mult.toFixed(2) + 'x';
    $('crash-potential').textContent = 'Ganho potencial: ' + fmt(crashState.bet * crashState.mult);

    if (crashState.mult > 3) $('crash-mult').className = 'crash-multiplier danger';

    drawCrashLine(crashState.points, false);

    if (autoVal > 1 && crashState.mult >= autoVal && !crashState.cashedOut) {
      crashCashout();
    }

    if (crashState.mult >= crashState.crashAt) {
      crashDoExplode();
    }
  }, 80);
}

function crashCashout() {
  if (!crashState.running || crashState.cashedOut || crashState.crashed) return;
  crashState.cashedOut = true;
  crashState.running = false;
  clearInterval(crashState.interval);
  const winAmt = crashState.bet * crashState.mult;
  updateBalance(winAmt);
  addHistory('Crash', crashState.bet, crashState.mult.toFixed(2) + 'x', winAmt - crashState.bet);
  showResult(true, winAmt - crashState.bet);
  addCrashHistChip(crashState.mult.toFixed(2) + 'x', 'safe');
  playSound('cashout');
  $('crash-cashout-btn').classList.add('hidden');
  setTimeout(crashReset, 3000);
}

function crashDoExplode() {
  crashState.running = false; crashState.crashed = true;
  clearInterval(crashState.interval);
  drawCrashLine(crashState.points, true);
  $('crash-mult').textContent = '💥 CRASH!';
  $('crash-mult').style.color = 'var(--red)';
  $('crash-status').textContent = 'Crashed em ' + crashState.crashAt.toFixed(2) + 'x';
  $('crash-cashout-btn').classList.add('hidden');

  const mult = crashState.crashAt;
  const cls = mult < 1.5 ? 'crash' : mult < 3 ? 'low' : 'safe';
  addCrashHistChip(mult.toFixed(2) + 'x', cls);

  if (!crashState.cashedOut) {
    addHistory('Crash', crashState.bet, 'CRASH ' + mult.toFixed(2) + 'x', -crashState.bet);
    showResult(false, crashState.bet);
  }
  setTimeout(crashReset, 3000);
}

function drawCrashLine(points, exploded) {
  const canvas = $('crash-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth || 600;
  canvas.height = canvas.offsetHeight || 400;
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // grid
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  if (!points.length) return;
  const maxMult = Math.max(...points, 2);
  const mapX = i => (i / (points.length - 1 || 1)) * (W * 0.9) + W * 0.05;
  const mapY = v => H - (((v - 1) / (maxMult - 1 || 1)) * (H * 0.8) + H * 0.05);

  // fill gradient
  ctx.beginPath();
  ctx.moveTo(mapX(0), H);
  points.forEach((v, i) => ctx.lineTo(mapX(i), mapY(v)));
  ctx.lineTo(mapX(points.length - 1), H);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, exploded ? 'rgba(255,34,68,0.3)' : 'rgba(0,255,136,0.2)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad; ctx.fill();

  // line
  ctx.beginPath();
  points.forEach((v, i) => { if (i === 0) ctx.moveTo(mapX(i), mapY(v)); else ctx.lineTo(mapX(i), mapY(v)); });
  ctx.strokeStyle = exploded ? '#ff2244' : '#00ff88';
  ctx.lineWidth = 3;
  ctx.shadowColor = exploded ? '#ff2244' : '#00ff88';
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // rocket or explosion
  const lx = mapX(points.length - 1), ly = mapY(points[points.length - 1]);
  ctx.font = exploded ? '2rem serif' : '1.8rem serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(exploded ? '💥' : '🚀', lx, ly - 20);
}

function addCrashHistChip(label, cls) {
  const list = $('crash-hist-list');
  const chip = document.createElement('span');
  chip.className = 'hist-chip ' + cls;
  chip.textContent = label;
  list.prepend(chip);
  while (list.children.length > 12) list.removeChild(list.lastChild);
}

// ====================================================
// ROLETA
// ====================================================
let roletaRunning = false;
let roletaSelected = 'red';
const roletaNumbers = [
  0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26
];
const roletaColors = n => n === 0 ? 'green' : [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n) ? 'red' : 'black';

function selectColor(color) {
  roletaSelected = color;
  ['red','black','green'].forEach(c => {
    $('roleta-' + c).classList.toggle('active', c === color);
  });
  playSound('click');
}

function drawRouletteWheel(rotation) {
  const canvas = $('roleta-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2, r = W / 2 - 8;
  ctx.clearRect(0, 0, W, H);

  const nums = roletaNumbers;
  const seg = (Math.PI * 2) / nums.length;

  nums.forEach((n, i) => {
    const angle = rotation + i * seg;
    const color = roletaColors(n);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + seg);
    ctx.closePath();
    ctx.fillStyle = color === 'red' ? '#cc1133' : color === 'green' ? '#007744' : '#1a1a1a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,0,0.4)'; ctx.lineWidth = 1;
    ctx.stroke();

    // number label
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + seg / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'white';
    ctx.font = 'bold 11px Rajdhani, sans-serif';
    ctx.fillText(n, r - 8, 4);
    ctx.restore();
  });

  // center circle
  ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  const cGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 20);
  cGrad.addColorStop(0, '#ffd700'); cGrad.addColorStop(1, '#b8860b');
  ctx.fillStyle = cGrad; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; ctx.stroke();

  // outer ring
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,215,0,0.6)'; ctx.lineWidth = 3; ctx.stroke();
}

let roletaRotation = 0;
function roletaSpin() {
  if (roletaRunning) return;
  const bet = parseFloat($('roleta-bet').value);
  if (!bet || bet <= 0 || bet > state.balance) { alert('Valor inválido!'); return; }
  roletaRunning = true;
  updateBalance(-bet);
  $('roleta-btn').disabled = true;
  $('roleta-result').textContent = 'Girando...';
  playSound('click');

  const resultIndex = randInt(0, roletaNumbers.length - 1);
  const resultNum = roletaNumbers[resultIndex];
  const resultColor = roletaColors(resultNum);

  // calculate target rotation
  const seg = (Math.PI * 2) / roletaNumbers.length;
  const fullSpins = (5 + randInt(3, 6)) * Math.PI * 2;
  const targetAngle = fullSpins - (resultIndex * seg + seg / 2);
  const startRot = roletaRotation;
  const endRot = startRot + targetAngle;
  const duration = 4000;
  const startTime = performance.now();

  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    roletaRotation = startRot + (endRot - startRot) * easeOut(t);
    drawRouletteWheel(roletaRotation);
    if (t < 1) { requestAnimationFrame(animate); return; }

    roletaRotation = endRot % (Math.PI * 2);
    $('roleta-result').textContent = `Número ${resultNum} — ${resultColor === 'red' ? '🔴 VERMELHO' : resultColor === 'green' ? '🟢 VERDE' : '⚫ PRETO'}`;

    // add chip to history
    const chip = document.createElement('span');
    chip.className = 'hist-chip ' + (resultColor === 'red' ? 'low' : resultColor === 'green' ? 'safe' : 'crash');
    chip.textContent = resultNum;
    $('roleta-hist').prepend(chip);
    while ($('roleta-hist').children.length > 16) $('roleta-hist').removeChild($('roleta-hist').lastChild);

    const win = roletaSelected === resultColor;
    const mult = roletaSelected === 'green' ? 14 : 2;
    if (win) {
      const gain = bet * mult;
      updateBalance(gain);
      addHistory('Roleta', bet, `${resultNum} (${resultColor})`, gain - bet);
      showResult(true, gain - bet);
    } else {
      addHistory('Roleta', bet, `${resultNum} (${resultColor})`, -bet);
      showResult(false, bet);
    }
    roletaRunning = false;
    $('roleta-btn').disabled = false;
  }
  requestAnimationFrame(animate);
}

// ====================================================
// MINES
// ====================================================
let minesState = { active: false, bombs: [], revealed: [], bet: 0, safeRevealed: 0 };

function minesStart() {
  const bet = parseFloat($('mines-bet').value);
  const bombs = parseInt($('mines-bombs').value);
  if (!bet || bet <= 0 || bet > state.balance) { alert('Valor inválido!'); return; }

  updateBalance(-bet);
  minesState = { active: true, bombs: [], revealed: new Array(25).fill(null), bet, safeRevealed: 0 };

  // place bombs randomly
  const positions = Array.from({length: 25}, (_, i) => i);
  for (let i = positions.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  minesState.bombs = positions.slice(0, bombs);

  buildMinesGrid();
  $('mines-start-btn').classList.add('hidden');
  $('mines-cashout-btn').classList.remove('hidden');
  $('mines-mult-val').textContent = '1.00x';
  $('mines-potential').textContent = 'Ganho potencial: ' + fmt(bet);
  playSound('click');
}

function buildMinesGrid() {
  const grid = $('mines-grid');
  grid.innerHTML = '';
  for (let i = 0; i < 25; i++) {
    const cell = document.createElement('div');
    cell.className = 'mine-cell';
    cell.id = 'mine-' + i;
    cell.textContent = '❓';
    cell.onclick = () => minesReveal(i);
    grid.appendChild(cell);
  }
}

function minesMultiplier(safeCount, totalBombs) {
  const safe = 25 - totalBombs;
  let mult = 1;
  for (let i = 0; i < safeCount; i++) mult *= (25 - totalBombs - i === 0 ? 1 : (25 - i) / (25 - totalBombs - i));
  return Math.max(1, mult * 0.97);
}

function minesReveal(index) {
  if (!minesState.active || minesState.revealed[index] !== null) return;
  const isBomb = minesState.bombs.includes(index);
  const cell = $('mine-' + index);
  minesState.revealed[index] = isBomb ? 'bomb' : 'safe';

  if (isBomb) {
    cell.textContent = '💣';
    cell.classList.add('revealed-bomb');
    minesState.active = false;
    // reveal all bombs
    setTimeout(() => {
      minesState.bombs.forEach(b => {
        const bc = $('mine-' + b);
        if (bc) { bc.textContent = '💣'; bc.classList.add('revealed-bomb'); }
      });
    }, 300);
    addHistory('Mines', minesState.bet, 'BOMBA 💣', -minesState.bet);
    showResult(false, minesState.bet);
    $('mines-cashout-btn').classList.add('hidden');
    $('mines-start-btn').classList.remove('hidden');
    document.querySelectorAll('.mine-cell').forEach(c => c.style.pointerEvents = 'none');
  } else {
    cell.textContent = '💎';
    cell.classList.add('revealed-safe');
    minesState.safeRevealed++;
    const bombs = parseInt($('mines-bombs').value);
    const mult = minesMultiplier(minesState.safeRevealed, bombs);
    $('mines-mult-val').textContent = mult.toFixed(2) + 'x';
    $('mines-potential').textContent = 'Ganho potencial: ' + fmt(minesState.bet * mult);
    playSound('click');

    const safeCells = 25 - bombs;
    if (minesState.safeRevealed >= safeCells) {
      minesCashout();
    }
  }
}

function minesCashout() {
  if (!minesState.active) return;
  minesState.active = false;
  const bombs = parseInt($('mines-bombs').value);
  const mult = minesMultiplier(minesState.safeRevealed, bombs);
  const win = minesState.bet * mult;
  updateBalance(win);
  addHistory('Mines', minesState.bet, `${minesState.safeRevealed} gemas • ${mult.toFixed(2)}x`, win - minesState.bet);
  showResult(true, win - minesState.bet);
  playSound('cashout');
  $('mines-cashout-btn').classList.add('hidden');
  $('mines-start-btn').classList.remove('hidden');
  document.querySelectorAll('.mine-cell').forEach(c => c.style.pointerEvents = 'none');
}

// ====================================================
// COIN FLIP
// ====================================================
let coinSelected = 'cara';
let coinRunning = false;

function selectSide(side) {
  coinSelected = side;
  $('choice-cara').classList.toggle('active', side === 'cara');
  $('choice-coroa').classList.toggle('active', side === 'coroa');
  playSound('click');
}

async function coinFlip() {
  if (coinRunning) return;
  const bet = parseFloat($('coinflip-bet').value);
  if (!bet || bet <= 0 || bet > state.balance) { alert('Valor inválido!'); return; }
  coinRunning = true;
  updateBalance(-bet);
  $('coinflip-btn').disabled = true;
  $('coinflip-result').textContent = 'Girando...';
  playSound('click');

  const coin = $('coin');
  coin.className = 'coin';
  void coin.offsetWidth;
  coin.classList.add('spinning');

  await sleep(1000);

  const result = Math.random() < 0.5 ? 'cara' : 'coroa';
  coin.classList.remove('spinning');
  coin.classList.add(result === 'cara' ? 'heads' : 'tails');

  $('coinflip-result').textContent = result === 'cara' ? '😊 CARA!' : '👑 COROA!';

  const win = result === coinSelected;
  if (win) {
    updateBalance(bet * 2);
    addHistory('Cara/Coroa', bet, result.toUpperCase(), bet);
    showResult(true, bet);
  } else {
    addHistory('Cara/Coroa', bet, result.toUpperCase(), -bet);
    showResult(false, bet);
  }

  coinRunning = false;
  $('coinflip-btn').disabled = false;
}

// ====================================================
// DADO
// ====================================================
let dadoSelected = 1;
let dadoRunning = false;
const diceFaceTransforms = {
  1: 'rotateX(0deg) rotateY(0deg)',
  6: 'rotateX(0deg) rotateY(180deg)',
  2: 'rotateX(0deg) rotateY(-90deg)',
  5: 'rotateX(0deg) rotateY(90deg)',
  3: 'rotateX(-90deg) rotateY(0deg)',
  4: 'rotateX(90deg) rotateY(0deg)',
};

function selectDadoNum(n) {
  dadoSelected = n;
  for (let i = 1; i <= 6; i++) $('dado-b' + i).classList.toggle('active', i === n);
  playSound('click');
}

async function rollDice() {
  if (dadoRunning) return;
  const bet = parseFloat($('dado-bet').value);
  if (!bet || bet <= 0 || bet > state.balance) { alert('Valor inválido!'); return; }
  dadoRunning = true;
  updateBalance(-bet);
  $('dado-btn').disabled = true;
  $('dado-result').textContent = 'Rolando...';
  playSound('click');

  const dice = $('dice');
  dice.style.transition = 'transform 0.8s ease';

  // animate roll
  dice.style.transform = 'rotateX(720deg) rotateY(360deg)';
  await sleep(900);

  const result = randInt(1, 6);
  dice.style.transition = 'transform 0.4s ease';
  dice.style.transform = diceFaceTransforms[result];
  $('dado-result').textContent = `Saiu: ${result}`;

  const win = result === dadoSelected;
  if (win) {
    updateBalance(bet * 5);
    addHistory('Dado', bet, `Número ${result}`, bet * 4);
    showResult(true, bet * 4);
  } else {
    addHistory('Dado', bet, `Número ${result}`, -bet);
    showResult(false, bet);
  }

  dadoRunning = false;
  $('dado-btn').disabled = false;
}

// ====================================================
// NÚMERO SECRETO
// ====================================================
let numeroState = { active: false, secret: 0, bet: 0, attempts: 0, maxAttempts: 7, guesses: [] };

function numeroStart() {
  const bet = parseFloat($('numero-bet').value);
  if (!bet || bet <= 0 || bet > state.balance) { alert('Valor inválido!'); return; }
  updateBalance(-bet);
  numeroState = { active: true, secret: randInt(1, 100), bet, attempts: 0, maxAttempts: 7, guesses: [] };
  $('numero-secret').textContent = '?';
  $('numero-secret').style.color = 'white';
  $('numero-hint').textContent = 'Adivinhe o número entre 1 e 100!';
  $('numero-hint').style.color = 'var(--gold)';
  $('numero-attempts').innerHTML = '';
  $('numero-bar').style.width = '0%';
  $('tent-left').textContent = numeroState.maxAttempts;
  $('numero-start-btn').classList.add('hidden');
  $('numero-guess-panel').classList.remove('hidden');
  $('numero-guess').value = '';
  playSound('click');
}

function numeroGuess() {
  if (!numeroState.active) return;
  const guess = parseInt($('numero-guess').value);
  if (!guess || guess < 1 || guess > 100) { alert('Chute um número entre 1 e 100!'); return; }

  numeroState.attempts++;
  numeroState.guesses.push(guess);
  $('tent-left').textContent = numeroState.maxAttempts - numeroState.attempts;
  $('numero-bar').style.width = (numeroState.attempts / numeroState.maxAttempts * 100) + '%';

  // add attempt chip
  const chips = $('numero-attempts');
  const chip = document.createElement('span');
  const isHigh = guess > numeroState.secret;
  chip.className = 'att-chip ' + (isHigh ? 'high' : 'low');
  chip.textContent = guess + (isHigh ? ' ↑' : ' ↓');
  chips.appendChild(chip);

  if (guess === numeroState.secret) {
    // WIN
    numeroState.active = false;
    $('numero-secret').textContent = numeroState.secret;
    $('numero-secret').style.color = 'var(--green)';
    $('numero-hint').textContent = '🎉 Acertou!';

    const remainingAttempts = numeroState.maxAttempts - numeroState.attempts;
    const mult = 1 + (remainingAttempts * 0.5) + 1;
    const win = numeroState.bet * mult;
    updateBalance(win);
    addHistory('Número', numeroState.bet, `Acertou em ${numeroState.attempts} tent.`, win - numeroState.bet);
    showResult(true, win - numeroState.bet);
    $('numero-guess-panel').classList.add('hidden');
    $('numero-start-btn').classList.remove('hidden');
    return;
  }

  if (guess > numeroState.secret) {
    $('numero-hint').textContent = '📉 Mais BAIXO!';
    $('numero-hint').style.color = 'var(--blue)';
  } else {
    $('numero-hint').textContent = '📈 Mais ALTO!';
    $('numero-hint').style.color = 'var(--orange)';
  }

  if (numeroState.attempts >= numeroState.maxAttempts) {
    // LOSE
    numeroState.active = false;
    $('numero-secret').textContent = numeroState.secret;
    $('numero-secret').style.color = 'var(--red)';
    $('numero-hint').textContent = `Era ${numeroState.secret}. Você perdeu!`;
    addHistory('Número', numeroState.bet, `Era ${numeroState.secret}`, -numeroState.bet);
    showResult(false, numeroState.bet);
    $('numero-guess-panel').classList.add('hidden');
    $('numero-start-btn').classList.remove('hidden');
  }
  $('numero-guess').value = '';
  playSound('click');
}

// ====================================================
// INIT ROULETTE CANVAS
// ====================================================
function initRouletteCanvas() {
  const canvas = $('roleta-canvas');
  if (!canvas) return;
  drawRouletteWheel(0);
}

// ====================================================
// BALANCE PULSE INTERVAL
// ====================================================
function startBalancePulse() {
  // subtle balance animation every 10s to simulate live feel
  setInterval(() => {
    const el = $('balance-display');
    if (!el) return;
    el.style.transition = 'text-shadow 0.5s';
    el.style.textShadow = '0 0 20px var(--green), 0 0 40px var(--green)';
    setTimeout(() => el.style.textShadow = '', 1000);
  }, 10000);
}

// ====================================================
// NAV BTN ACTIVE FIX
// ====================================================
function initNavButtons() {
  document.querySelectorAll('.nav-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

// ====================================================
// HISTORICO EMPTY CHECK
// ====================================================
function checkHistoricoEmpty() {
  const empty = $('historico-empty');
  if (!empty) return;
  empty.style.display = state.betHistory.length === 0 ? 'block' : 'none';
}

// Patch addHistory to check
const _origAddHistory = addHistory;

// ====================================================
// AUTO DRAW ROULETTE WHEN SECTION VISIBLE
// ====================================================
const _origShowSection = showSection;
window.showSection = function(name) {
  _origShowSection(name);
  if (name === 'roleta') {
    setTimeout(() => drawRouletteWheel(roletaRotation), 50);
  }
  if (name === 'historico') {
    checkHistoricoEmpty();
  }
};

// ====================================================
// BOOT
// ====================================================
window.addEventListener('load', () => {
  initParticles();
  startJackpot();
  startOnlineCount();
  startBalancePulse();
  initNavButtons();

  // init roulette canvas after app is shown
  // observe app-screen becoming visible
  const obs = new MutationObserver(() => {
    if ($('app-screen').classList.contains('active')) {
      setTimeout(() => {
        initCrashCanvas();
        drawRouletteWheel(0);
      }, 100);
    }
  });
  obs.observe($('app-screen'), { attributes: true });

  // Mines grid init
  buildMinesGrid();

  // Make first nav button active
  document.querySelector('.nav-btn').classList.add('active');

  // Canvas resize handler for crash
  window.addEventListener('resize', () => {
    if (crashState.running) return;
    drawCrashIdle();
  });
});