const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
const modal = document.getElementById('gameOverModal');

const gridSize = 20;
const cols = canvas.width / gridSize;
const rows = canvas.height / gridSize;

const difficultySettings = { easy: 100, medium: 75, hard: 40 };

let snake, food, dx, dy, score, gameActive, canChangeDirection;
let currentDifficulty = 'easy';
let gameLoopInterval, currentSpeed;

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

// ===== Game Logic and stats =====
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
    modal.classList.remove('show');
}
// ===== Drawing Functions =====
function drawSquare(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
}
// ===== Main Game Loop =====
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    snake.forEach(s => drawSquare(s.x, s.y, 'lime'));
    enemies.forEach(e => e.forEach(seg => drawSquare(seg.x, seg.y, 'purple')));
    drawSquare(food.x, food.y, 'red');
    ctx.fillStyle = 'white';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(`Score: ${score}`, 10, 30);
}
// ===== Game Logic =====
function update() {
    if (!gameActive) return;
    canChangeDirection = true;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (
        head.x < 0 || head.x >= cols ||
        head.y < 0 || head.y >= rows ||
        snake.some(s => s.x === head.x && s.y === head.y)
    ) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score++;
        food = generateFood();
        if (currentDifficulty === 'hard' && score % 5 === 0) spawnEnemy();
    } else snake.pop();

    if (currentDifficulty === 'hard') updateEnemies();
}
// ===== Food Generation =====
function generateFood() {
    let pos;
    do {
        pos = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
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

    enemies.forEach(enemy => {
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
    document.getElementById('finalScore').textContent = `Final Score: ${score}`;
    modal.classList.add('show');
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

// ===== Difficulty Buttons =====
document.querySelectorAll('.difficulty-btn').forEach(btn => {
    btn.onclick = e => {
        document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentDifficulty = btn.dataset.difficulty;
        initGame();
        startGameLoop();
    };
});

// ===== WASD Controls =====
document.addEventListener('keydown', e => {
    if (controlMode !== 'wasd' || !gameActive || !canChangeDirection) return;
    const k = e.key.toLowerCase();
    if (k === 'w' && dy !== 1) [dx, dy] = [0, -1];
    if (k === 's' && dy !== -1) [dx, dy] = [0, 1];
    if (k === 'a' && dx !== 1) [dx, dy] = [-1, 0];
    if (k === 'd' && dx !== -1) [dx, dy] = [1, 0];
    canChangeDirection = false;
});

// ===== Mouse Controls =====
canvas.addEventListener('mousemove', e => {
    if (controlMode !== 'mouse' || !gameActive || !canChangeDirection) return;

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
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

// ===== Start =====
initGame();
startGameLoop();
draw();
