// ===== LEVEL DATA =====
const LEVELS = [
  {
    id: 0,
    name: 'Level 1',
    difficulty: 'Basic',
    icon: '🌱',
    desc: 'HTML基本構造',
    hint: '最初は<!DOCTYPE html>から始まります。<html>の中に<head>と<body>が入り、<head>に<title>、<body>に<h1>が入ります。',
    timeForStars: [45, 90, 999],
    pieces: [
      '<!DOCTYPE html>',
      '<html lang="ja">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <title>My Page</title>',
      '</head>',
      '<body>',
      '  <h1>こんにちは！</h1>',
      '</body>',
      '</html>',
    ]
  },
  {
    id: 1,
    name: 'Level 2',
    difficulty: 'Normal',
    icon: '🔥',
    desc: 'headerとmainを持つページ',
    hint: '<body>の中には<header>と<main>があります。<header>の中に<h1>、<main>の中に<p>タグが入ります。',
    timeForStars: [60, 120, 999],
    pieces: [
      '<!DOCTYPE html>',
      '<html lang="ja">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <title>プロフィール</title>',
      '</head>',
      '<body>',
      '  <header>',
      '    <h1>私のプロフィール</h1>',
      '  </header>',
      '  <main>',
      '    <p>よろしくお願いします！</p>',
      '  </main>',
      '</body>',
      '</html>',
    ]
  },
  {
    id: 2,
    name: 'Level 3',
    difficulty: 'Hard',
    icon: '⚡',
    desc: 'お問い合わせフォーム',
    hint: '<form>の中にlabelとinputがペアで入ります。labelのfor属性とinputのid属性を対応させましょう。最後に<button>タグが来ます。',
    timeForStars: [90, 180, 999],
    pieces: [
      '<!DOCTYPE html>',
      '<html lang="ja">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <title>お問い合わせ</title>',
      '</head>',
      '<body>',
      '  <h1>お問い合わせフォーム</h1>',
      '  <form>',
      '    <label for="name">お名前：</label>',
      '    <input type="text" id="name">',
      '    <label for="email">メール：</label>',
      '    <input type="email" id="email">',
      '    <button type="submit">送信</button>',
      '  </form>',
      '</body>',
      '</html>',
    ]
  },
  {
    id: 3,
    name: 'Level 4',
    difficulty: 'Expert',
    icon: '💀',
    desc: 'ナビゲーション付きページ',
    hint: '<header>の中に<nav>、<nav>の中に<ul>、<ul>の中に複数の<li>が入ります。<main>の中に<section>があり、その中に<h1>と<p>が入ります。',
    timeForStars: [120, 240, 999],
    pieces: [
      '<!DOCTYPE html>',
      '<html lang="ja">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      '  <title>Webサイト</title>',
      '</head>',
      '<body>',
      '  <header>',
      '    <nav>',
      '      <ul>',
      '        <li><a href="#home">ホーム</a></li>',
      '        <li><a href="#about">About</a></li>',
      '        <li><a href="#contact">Contact</a></li>',
      '      </ul>',
      '    </nav>',
      '  </header>',
      '  <main>',
      '    <section id="home">',
      '      <h1>ようこそ！</h1>',
      '      <p>このサイトへようこそ。</p>',
      '    </section>',
      '  </main>',
      '</body>',
      '</html>',
    ]
  }
];

// ===== STATE =====
let currentLevel = null;
let currentOrder = [];
let startTime = null;
let timerInterval = null;
let savedStars = [0, 0, 0, 0];
let checkCount = 0;
let dragged = null;
let touchDragged = null;

// ===== SCREEN MANAGEMENT =====
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  buildLevelCards();

  document.getElementById('btn-start').addEventListener('click', () => showScreen('screen-levels'));
  document.getElementById('btn-levels-back').addEventListener('click', () => showScreen('screen-start'));
  document.getElementById('btn-game-back').addEventListener('click', () => {
    stopTimer();
    buildLevelCards();
    showScreen('screen-levels');
  });
  document.getElementById('btn-failed-retry').addEventListener('click', () => startLevel(currentLevel));
  document.getElementById('btn-failed-home').addEventListener('click', () => {
    buildLevelCards();
    showScreen('screen-levels');
  });
  document.getElementById('btn-hint').addEventListener('click', showHint);
  document.getElementById('btn-close-hint').addEventListener('click', () => {
    document.getElementById('hint-panel').classList.add('hidden');
  });
  document.getElementById('btn-close-wrong').addEventListener('click', () => {
    document.getElementById('wrong-panel').classList.add('hidden');
  });
  document.getElementById('btn-check').addEventListener('click', checkAnswer);
  document.getElementById('btn-shuffle').addEventListener('click', shufflePieces);
  document.getElementById('btn-reset').addEventListener('click', resetPieces);
  document.getElementById('btn-next').addEventListener('click', nextLevel);
  document.getElementById('btn-retry').addEventListener('click', () => startLevel(currentLevel));
  document.getElementById('btn-home').addEventListener('click', () => {
    buildLevelCards();
    showScreen('screen-start');
  });
});

// ===== LEVEL CARDS =====
function buildLevelCards() {
  const grid = document.getElementById('levels-grid');
  grid.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const stars = renderStars(savedStars[i]);
    const card = document.createElement('div');
    card.className = 'level-card';
    card.innerHTML = `
      <span class="level-icon">${lv.icon}</span>
      <div class="level-title">${lv.name}</div>
      <div class="level-diff">${lv.difficulty}</div>
      <div class="level-desc">${lv.desc}</div>
      <div class="level-pieces">${lv.pieces.length}ピース</div>
      <div class="level-stars-display">${stars}</div>
    `;
    card.addEventListener('click', () => startLevel(i));
    grid.appendChild(card);
  });
}

function renderStars(count) {
  return '⭐'.repeat(count) + '☆'.repeat(3 - count);
}

// ===== START LEVEL =====
const MAX_ATTEMPTS = 5;

function startLevel(levelIdx) {
  currentLevel = levelIdx;
  checkCount = 0;
  const lv = LEVELS[levelIdx];
  currentOrder = [...lv.pieces];
  shuffleArray(currentOrder);

  document.getElementById('game-level-name').textContent = `${lv.name} — ${lv.difficulty}`;
  renderPieces();
  showScreen('screen-game');
  updateAttemptBadge();
  startTimer();
}

function updateAttemptBadge() {
  let badge = document.getElementById('attempt-badge');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'attempt-badge';
    badge.className = 'attempt-badge';
    document.getElementById('screen-game').appendChild(badge);
  }
  const remaining = MAX_ATTEMPTS - checkCount;
  badge.textContent = `残りチャレンジ: ${remaining} / ${MAX_ATTEMPTS}`;
  badge.className = 'attempt-badge';
  if (remaining <= 2) badge.classList.add('warn');
  if (remaining <= 1) badge.classList.add('danger');
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ===== RENDER PIECES =====
function renderPieces() {
  const container = document.getElementById('puzzle-container');
  container.innerHTML = '';
  currentOrder.forEach((code, idx) => {
    const piece = document.createElement('div');
    piece.className = 'piece';
    piece.draggable = true;
    piece.dataset.idx = idx;
    piece.innerHTML = `
      <span class="piece-num">${idx + 1}</span>
      <span class="piece-code">${escapeHtml(code)}</span>
      <span class="piece-drag-icon">⠿</span>
    `;
    // DnD events
    piece.addEventListener('dragstart', onDragStart);
    piece.addEventListener('dragend', onDragEnd);
    piece.addEventListener('dragover', onDragOver);
    piece.addEventListener('dragleave', onDragLeave);
    piece.addEventListener('drop', onDrop);

    // Touch events
    piece.addEventListener('touchstart', onTouchStart, { passive: false });
    piece.addEventListener('touchmove', onTouchMove, { passive: false });
    piece.addEventListener('touchend', onTouchEnd);

    container.appendChild(piece);
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===== DRAG & DROP =====
function onDragStart(e) {
  dragged = this;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function onDragEnd() {
  this.classList.remove('dragging');
  document.querySelectorAll('.piece').forEach(p => p.classList.remove('drag-over'));
  dragged = null;
  updateOrderFromDOM();
  updatePieceNumbers();
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  if (dragged && dragged !== this) {
    this.classList.add('drag-over');
    const container = document.getElementById('puzzle-container');
    const pieces = [...container.querySelectorAll('.piece')];
    const fromIdx = pieces.indexOf(dragged);
    const toIdx = pieces.indexOf(this);
    if (fromIdx < toIdx) {
      container.insertBefore(dragged, this.nextSibling);
    } else {
      container.insertBefore(dragged, this);
    }
  }
}

function onDragLeave() {
  this.classList.remove('drag-over');
}

function onDrop(e) {
  e.preventDefault();
  this.classList.remove('drag-over');
}

// ===== TOUCH DRAG & DROP =====
function onTouchStart(e) {
  if (e.touches.length > 1) return;
  touchDragged = this;
  this.classList.add('dragging');
}

function onTouchMove(e) {
  if (!touchDragged) return;
  const touch = e.touches[0];
  
  // Find element under touch coordinates
  const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
  if (!targetEl) return;
  
  // Find closest piece element
  const piece = targetEl.closest('.piece');
  if (piece && piece !== touchDragged) {
    const container = document.getElementById('puzzle-container');
    const pieces = [...container.querySelectorAll('.piece')];
    const fromIdx = pieces.indexOf(touchDragged);
    const toIdx = pieces.indexOf(piece);
    
    if (fromIdx < toIdx) {
      container.insertBefore(touchDragged, piece.nextSibling);
    } else {
      container.insertBefore(touchDragged, piece);
    }
    updatePieceNumbers();
  }
  
  // Prevent scrolling
  e.preventDefault();
}

function onTouchEnd(e) {
  if (!touchDragged) return;
  touchDragged.classList.remove('dragging');
  touchDragged = null;
  updateOrderFromDOM();
  updatePieceNumbers();
}

function updateOrderFromDOM() {
  const pieces = document.querySelectorAll('#puzzle-container .piece-code');
  currentOrder = [...pieces].map(p => p.textContent);
}

function updatePieceNumbers() {
  document.querySelectorAll('#puzzle-container .piece-num').forEach((num, i) => {
    num.textContent = i + 1;
  });
}

function unescapeHtml(str) {
  const d = document.createElement('div');
  d.innerHTML = str;
  return d.textContent;
}

// ===== CHECK ANSWER =====
function checkAnswer() {
  updateOrderFromDOM();
  const correct = LEVELS[currentLevel].pieces;
  const pieces = document.querySelectorAll('#puzzle-container .piece');

  const wrongItems = [];
  let allCorrect = true;

  pieces.forEach((piece, i) => {
    const code = piece.querySelector('.piece-code').textContent;
    if (code === correct[i]) {
      piece.classList.add('correct');
      piece.classList.remove('wrong-pos');
    } else {
      piece.classList.add('wrong-pos');
      piece.classList.remove('correct');
      allCorrect = false;
      wrongItems.push({ pos: i + 1, expected: correct[i] });
    }
  });

  if (allCorrect) {
    stopTimer();
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const stars = calcStars(elapsed);
    if (stars > savedStars[currentLevel]) savedStars[currentLevel] = stars;
    showResult(elapsed, stars);
  } else {
    showWrongPanel(wrongItems);
    checkCount++;
  }
}

function showWrongPanel(wrongItems) {
  const msgEl = document.getElementById('wrong-message');
  const iconEl = document.getElementById('wrong-icon');

  // 5回目の失敗 → チャレンジ失敗
  if (checkCount >= MAX_ATTEMPTS - 1) {
    document.getElementById('wrong-panel').classList.add('hidden');
    stopTimer();
    showFailedScreen();
    return;
  }

  if (checkCount === 0) {
    iconEl.textContent = '❌';
    msgEl.innerHTML = 'まだ順番が違います！<br>もう一度考えてみよう 💪';
  } else {
    // 2〜4回目：間違っている箇所の番号だけ教える
    iconEl.textContent = '💡';
    const positions = wrongItems.map(w => `<span class="hint-pos">${w.pos}番目</span>`).join(' ');
    msgEl.innerHTML = `<strong>ここが違います：</strong><br><span class="hint-line">${positions}</span>`;
  }

  document.getElementById('wrong-panel').classList.remove('hidden');
  updateAttemptBadge();
}

function showFailedScreen() {
  // 正解リストを表示
  const list = document.getElementById('correct-answer-list');
  list.innerHTML = '';
  LEVELS[currentLevel].pieces.forEach((code, i) => {
    const line = document.createElement('div');
    line.className = 'correct-line';
    line.innerHTML = `<span class="correct-line-num">${i + 1}</span><span>${escapeHtml(code)}</span>`;
    list.appendChild(line);
  });

  // 失敗アニメーションをリセット
  const emoji = document.getElementById('failed-emoji');
  emoji.style.animation = 'none';
  emoji.offsetHeight; // reflow
  emoji.style.animation = '';

  showScreen('screen-failed');
}

function calcStars(seconds) {
  const [t3, t2] = LEVELS[currentLevel].timeForStars;
  if (seconds <= t3) return 3;
  if (seconds <= t2) return 2;
  return 1;
}

// ===== RESULT =====
function showResult(elapsed, stars) {
  document.getElementById('result-emoji').textContent = stars === 3 ? '🏆' : stars === 2 ? '🎉' : '✅';
  document.getElementById('result-title').textContent = stars === 3 ? '完璧！' : stars === 2 ? 'クリア！' : 'クリア！';
  document.getElementById('result-stars').textContent = renderStars(stars);
  document.getElementById('result-time-text').textContent = `⏱ クリアタイム: ${formatTime(elapsed)}`;

  // Preview
  const html = LEVELS[currentLevel].pieces.join('\n');
  const iframe = document.getElementById('preview-iframe');
  iframe.srcdoc = html;

  // Hide next button if last level
  document.getElementById('btn-next').style.display = currentLevel < LEVELS.length - 1 ? '' : 'none';

  showScreen('screen-result');
}

// ===== SHUFFLE & RESET =====
function shufflePieces() {
  updateOrderFromDOM();
  shuffleArray(currentOrder);
  renderPieces();
}

function resetPieces() {
  currentOrder = [...LEVELS[currentLevel].pieces];
  shuffleArray(currentOrder);
  renderPieces();
  stopTimer();
  startTimer();
}

// ===== NEXT LEVEL =====
function nextLevel() {
  if (currentLevel < LEVELS.length - 1) {
    startLevel(currentLevel + 1);
  }
}

// ===== HINT =====
function showHint() {
  document.getElementById('hint-text').textContent = LEVELS[currentLevel].hint;
  document.getElementById('hint-panel').classList.remove('hidden');
}

// ===== TIMER =====
function startTimer() {
  startTime = Date.now();
  clearInterval(timerInterval);
  const el = document.getElementById('game-timer');
  timerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    el.textContent = `⏱ ${formatTime(elapsed)}`;
    const urgent = LEVELS[currentLevel].timeForStars[1];
    el.classList.toggle('urgent', elapsed > urgent);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}
