const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('gameOverModal');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('finalScore');
const retryBtn = document.getElementById('retryBtn');
const scoreEl = document.getElementById('scoreValue');
const bestEl = document.getElementById('bestValue');

const gridSize = 20;
const cols = canvas.width / gridSize;
const rows = canvas.height / gridSize;

const difficultySettings = { easy: 100, medium: 75, hard: 40 };

// Palette (matches the site theme)
const COLORS = {
    board: '#060d0e',
    grid: 'rgba(207, 255, 226, 0.035)',
    head: '#cfffe2',
    body: '#39c5bb',
    food: '#ff7aac',
    enemy: '#a78bfa',
};

let snake, food, dx, dy, score, gameActive, canChangeDirection;
let currentDifficulty = 'easy';
let gameLoopInterval, currentSpeed;

// ===== Best score (kept in the browser; fails silently if storage is blocked) =====
let best = 0;
try { best = Number(localStorage.getItem('snakeBest')) || 0; } catch (_) { /* ignore */ }
bestEl.textContent = best;

// ===== Control Mode =====
let controlMode = 'wasd';

document.getElementById('wasdBtn').onclick = () => setControlMode('wasd');
document.getElementById('mouseBtn').onclick = () => setControlMode('mouse');

function setControlMode(mode) {
    controlMode = mode;
    document.getElementById('wasdBtn').classList.toggle('active', mode === 'wasd');
    document.getElementById('mouseBtn').classList.toggle('active', mode === 'mouse');
    canvas.style.cursor = mode === 'mouse' ? 'crosshair' : 'default';
}

// ===== Enemy System =====
let enemies = [];
let enemyMoveCooldown = 0;
const ENEMY_DELAY = 2;

// ===== Game setup =====
function initGame() {
    snake = [{ x: 10, y: 10 }];
    food = generateFood();
    dx = 1;
    dy = 0;
    score = 0;
    gameActive = true;
    canChangeDirection = true;
    enemies = [];
    enemyMoveCooldown = 0;
    currentSpeed = difficultySettings[currentDifficulty];
    scoreEl.textContent = score;
    hideOverlay();
}

function showOverlay(title, text, buttonLabel) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    retryBtn.textContent = buttonLabel;
    overlay.classList.add('show');
    retryBtn.focus({ preventScroll: true });
}
function hideOverlay() { overlay.classList.remove('show'); }

// ===== Drawing =====
function drawCell(x, y, color, inset = 1.5, radius = 5) {
    const px = x * gridSize + inset;
    const py = y * gridSize + inset;
    const size = gridSize - inset * 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(px, py, size, size, radius);
    ctx.fill();
}

function drawGrid() {
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= cols; x++) { ctx.moveTo(x * gridSize + 0.5, 0); ctx.lineTo(x * gridSize + 0.5, canvas.height); }
    for (let y = 0; y <= rows; y++) { ctx.moveTo(0, y * gridSize + 0.5); ctx.lineTo(canvas.width, y * gridSize + 0.5); }
    ctx.stroke();
}

function draw() {
    ctx.fillStyle = COLORS.board;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawGrid();

    // Food with a soft glow
    ctx.save();
    ctx.shadowColor = COLORS.food;
    ctx.shadowBlur = 16;
    drawCell(food.x, food.y, COLORS.food, 3, 10);
    ctx.restore();

    enemies.forEach((e) => e.forEach((seg) => drawCell(seg.x, seg.y, COLORS.enemy)));

    // Body, then head on top
    for (let i = snake.length - 1; i >= 0; i--) {
        drawCell(snake[i].x, snake[i].y, i === 0 ? COLORS.head : COLORS.body);
    }
}

// ===== Game Logic =====
function update() {
    if (!gameActive) return;
    canChangeDirection = true;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (
        head.x < 0 || head.x >= cols ||
        head.y < 0 || head.y >= rows ||
        snake.some((s) => s.x === head.x && s.y === head.y)
    ) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreEl.textContent = score;
        food = generateFood();
        if (currentDifficulty === 'hard' && score % 5 === 0) spawnEnemy();
    } else {
        snake.pop();
    }

    if (currentDifficulty === 'hard') updateEnemies();
}

function generateFood() {
    let pos;
    do {
        pos = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
    } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
    return pos;
}

// ===== Enemy Logic =====
function spawnEnemy() {
    let ex, ey;
    const p = snake[0];
    do {
        ex = Math.floor(Math.random() * cols);
        ey = Math.floor(Math.random() * rows);
    } while (Math.abs(ex - p.x) < 8 && Math.abs(ey - p.y) < 8);
    enemies.push([{ x: ex, y: ey }]);
}

function updateEnemies() {
    enemyMoveCooldown++;
    if (enemyMoveCooldown < ENEMY_DELAY) return;
    enemyMoveCooldown = 0;

    enemies.forEach((enemy) => {
        if (!gameActive) return;
        const h = enemy[0];
        let nx = h.x, ny = h.y;
        const p = snake[0];
        if (Math.abs(p.x - h.x) > Math.abs(p.y - h.y)) nx += p.x > h.x ? 1 : -1;
        else ny += p.y > h.y ? 1 : -1;
        if (nx === p.x && ny === p.y) gameOver();
        enemy.unshift({ x: nx, y: ny });
        enemy.pop();
    });
}

function gameOver() {
    gameActive = false;
    if (score > best) {
        best = score;
        bestEl.textContent = best;
        try { localStorage.setItem('snakeBest', String(best)); } catch (_) { /* ignore */ }
    }
    showOverlay('Game Over', `Final Score: ${score}`, 'Try Again');
}

function restartGame() {
    initGame();
    startGameLoop();
}

function startGameLoop() {
    clearInterval(gameLoopInterval);
    gameLoopInterval = setInterval(() => {
        update();
        draw();
    }, currentSpeed);
}

retryBtn.addEventListener('click', restartGame);

// ===== Difficulty Buttons =====
document.querySelectorAll('.difficulty-btn').forEach((btn) => {
    btn.onclick = () => {
        document.querySelectorAll('.difficulty-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentDifficulty = btn.dataset.difficulty;
        restartGame();
        btn.blur(); // keep keyboard focus off the button so WASD / Space behave
    };
});

// ===== Keyboard Controls (WASD + arrow keys) =====
const KEY_DIRS = {
    w: [0, -1], arrowup: [0, -1],
    s: [0, 1],  arrowdown: [0, 1],
    a: [-1, 0], arrowleft: [-1, 0],
    d: [1, 0],  arrowright: [1, 0],
};

document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();

    // Enter / Space starts or restarts while the overlay is up
    if (overlay.classList.contains('show')) {
        if ((k === 'enter' || k === ' ') && !e.target.closest('a, button')) {
            e.preventDefault();
            restartGame();
        }
        return;
    }

    if (controlMode !== 'wasd' || !gameActive || !canChangeDirection) return;
    const dir = KEY_DIRS[k];
    if (!dir) return;
    e.preventDefault(); // stop arrow keys from scrolling the page

    const [ndx, ndy] = dir;
    if (ndx === -dx && ndy === -dy) return; // no instant reverse
    if (ndx === dx && ndy === dy) return;
    [dx, dy] = [ndx, ndy];
    canChangeDirection = false;
});

// ===== Mouse Controls =====
canvas.addEventListener('mousemove', (e) => {
    if (controlMode !== 'mouse' || !gameActive || !canChangeDirection) return;

    // Scale from displayed size to canvas pixels (the canvas is responsive)
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const hx = snake[0].x * gridSize + gridSize / 2;
    const hy = snake[0].y * gridSize + gridSize / 2;

    const dxm = mx - hx;
    const dym = my - hy;

    let ndx = 0, ndy = 0;
    if (Math.abs(dxm) > Math.abs(dym)) ndx = dxm > 0 ? 1 : -1;
    else ndy = dym > 0 ? 1 : -1;

    if (ndx === -dx && ndy === -dy) return;
    dx = ndx; dy = ndy;
    canChangeDirection = false;
});

// ===== Start: show the board and wait for the player =====
initGame();
gameActive = false;
draw();
showOverlay('Ready?', 'Pick a difficulty, then press Start.', 'Start');
