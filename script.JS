// المتغيرات والعناصر
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const lengthElement = document.getElementById('length');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const messageBox = document.getElementById('messageBox');
const messageText = document.getElementById('messageText');

const GRID_SIZE = 20;
const GRID_WIDTH = canvas.width / GRID_SIZE;
const GRID_HEIGHT = canvas.height / GRID_SIZE;
const GAME_SPEED = 150;

let snake = [];
let food = [];
let direction = 'right';
let nextDirection = 'right';
let gameInterval = null;
let score = 0;
let gameRunning = false;
let gamePaused = false;
let level = 1;
let goodItemsEaten = 0;
let showingMessage = false; // لتتبع ظهور الرسالة

const POSITIVE_ITEMS = [
    { type: 'solar', symbol: '☀', message: 'الألواح الشمسية مصدر نظيف للكهرباء وتقلل من الانبعاثات الضارة', points: 2 },
    { type: 'tree', symbol: '🌳', message: 'الأشجار تنقي الهواء وتوفر الأكسجين وتحافظ على التوازن البيئي', points: 3 },
    { type: 'recycle', symbol: '♻', message: 'إعادة التدوير تحافظ على الموارد الطبيعية وتقلل من النفايات', points: 2 }
];

const NEGATIVE_ITEMS = [
    { type: 'coal', symbol: '🛢', message: 'الفحم يطلق غازات ضارة ويساهم في التغير المناخي', points: -2 },
    { type: 'factory', symbol: '🏭', message: 'الدخان الصناعي يلوث الهواء ويضر بالصحة والبيئة', points: -3 },
    { type: 'plastic', symbol: '🔥', message: 'البلاستيك الأحادي الاستخدام يلوث المحيطات ويضر بالكائنات البحرية', points: -2 }
];

// تهيئة اللعبة
function initGame() {
    snake = [
        { x: 5, y: 10 },
        { x: 4, y: 10 },
        { x: 3, y: 10 }
    ];
    score = 0;
    direction = 'right';
    nextDirection = 'right';
    gameRunning = false;
    gamePaused = false;
    level = 1;
    goodItemsEaten = 0;
    showingMessage = false;

    scoreElement.textContent = score;
    lengthElement.textContent = snake.length;

    generateFood();
    draw();

    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = 'إيقاف مؤقت';
}

// توليد الطعام
function generateFood() {
    food = [];
    goodItemsEaten = 0;
    const numPositive = level;
    const numNegative = level;

    for (let i = 0; i < numPositive; i++) {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * GRID_WIDTH),
                y: Math.floor(Math.random() * GRID_HEIGHT),
                ...POSITIVE_ITEMS[Math.floor(Math.random() * POSITIVE_ITEMS.length)]
            };
        } while (snake.some(seg => seg.x === newFood.x && seg.y === newFood.y) || food.some(f => f.x === newFood.x && f.y === newFood.y));
        food.push(newFood);
    }

    for (let i = 0; i < numNegative; i++) {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * GRID_WIDTH),
                y: Math.floor(Math.random() * GRID_HEIGHT),
                ...NEGATIVE_ITEMS[Math.floor(Math.random() * NEGATIVE_ITEMS.length)]
            };
        } while (snake.some(seg => seg.x === newFood.x && seg.y === newFood.y) || food.some(f => f.x === newFood.x && f.y === newFood.y));
        food.push(newFood);
    }
}

// رسم اللعبة
function draw() {
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    drawSnake();
    food.forEach(drawFood);

    ctx.fillStyle = '#2c3e50';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`المستوى: ${level}`, 10, 25);
    ctx.fillText(`الجيدة: ${goodItemsEaten}/${level}`, 10, 50);
}

function drawGrid() {
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= canvas.width; x += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawSnake() {
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#2c3e50' : '#4CAF50';
        ctx.fillRect(segment.x * GRID_SIZE, segment.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    });
}

function drawFood(item) {
    const isPositive = item.points > 0;
    ctx.fillStyle = isPositive ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)';
    ctx.beginPath();
    ctx.arc(item.x * GRID_SIZE + GRID_SIZE / 2, item.y * GRID_SIZE + GRID_SIZE / 2, GRID_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isPositive ? '#2e7d32' : '#c62828';
    ctx.font = `${GRID_SIZE * 0.8}px Arial`;
    ctx.fillText(item.symbol, item.x * GRID_SIZE + GRID_SIZE / 2, item.y * GRID_SIZE + GRID_SIZE / 2);
}

// تحديث اللعبة
function update() {
    if (showingMessage) return; // لا تتحرك أثناء ظهور الرسالة

    direction = nextDirection;
    const head = { ...snake[0] };

    switch (direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }

    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        gameOver();
        return;
    }
    if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    let ateFood = false;
    for (let i = 0; i < food.length; i++) {
        if (food[i].x === head.x && food[i].y === head.y) {
            ateFood = true;
            handleFoodCollection(food[i]);
            food.splice(i, 1);
            break;
        }
    }

    if (!ateFood) {
        snake.pop();
    }

    lengthElement.textContent = snake.length;

    checkLevelCompletion();

    draw();
}

// التعامل مع أكل الطعام
function handleFoodCollection(item) {
    score += item.points;
    scoreElement.textContent = score;
    showEducationalMessage(item.message, item.points > 0);

    if (item.points > 0) {
        goodItemsEaten++;
        for (let i = 0; i < item.points; i++) {
            const tail = snake[snake.length - 1];
            snake.push({ ...tail });
        }
    } else {
        for (let i = 0; i < Math.abs(item.points); i++) {
            if (snake.length > 3) {
                snake.pop();
            }
        }
    }
}

// التحقق من إتمام المستوى
function checkLevelCompletion() {
    const remainingPositiveItems = food.filter(item => item.points > 0).length;
    if (remainingPositiveItems === 0 && goodItemsEaten === level) {
        level++;
        showLevelUpMessage();
        setTimeout(() => {
            generateFood();
        }, 1000);
    }
}

// إظهار الرسالة التعليمية وإيقاف اللعبة
function showEducationalMessage(message, isPositive) {
    showingMessage = true;
    pauseGame();

    messageText.textContent = message;
    messageBox.className = 'educational-message show';
    messageText.className = isPositive ? 'good' : 'bad';
}

// إخفاء الرسالة واستئناف اللعبة
function hideMessageAndResume() {
    messageBox.className = 'educational-message';
    showingMessage = false;
    resumeGame();
}

// إيقاف اللعبة
function pauseGame() {
    if (gameRunning && !gamePaused) {
        clearInterval(gameInterval);
        gamePaused = true;
    }
}

// استئناف اللعبة
function resumeGame() {
    if (gameRunning && gamePaused) {
        gameInterval = setInterval(update, GAME_SPEED);
        gamePaused = false;
    }
}

// إظهار رسالة المستوى الجديد
function showLevelUpMessage() {
    const levelUpDiv = document.createElement('div');
    levelUpDiv.className = 'level-up-message show';
    levelUpDiv.innerHTML = `
        <div class="level-up-content">
            <h2>🎉 تهانينا!</h2>
            <p>لقد أكملت جميع العناصر الجيدة في المستوى ${level - 1}</p>
            <p>الآن انتقلت إلى المستوى ${level}</p>
        </div>
    `;
    document.body.appendChild(levelUpDiv);

    setTimeout(() => {
        levelUpDiv.remove();
    }, 3000);
}

// انتهاء اللعبة
function gameOver() {
    clearInterval(gameInterval);
    gameRunning = false;

    const gameOverDiv = document.createElement('div');
    gameOverDiv.className = 'game-over show';
    gameOverDiv.innerHTML = `
        <div class="game-over-content">
            <h2>انتهت اللعبة!</h2>
            <p>النقاط النهائية: ${score}</p>
            <p>أقصى طول: ${snake.length}</p>
            <p>المستوى الذي وصلت إليه: ${level}</p>
            <p>العناصر الجيدة المأكولة في المستوى الأخير: ${goodItemsEaten}/${level}</p>
            <button class="btn btn-primary restart-game" onclick="restartGame()">لعب مرة أخرى</button>
        </div>
    `;
    document.body.appendChild(gameOverDiv);

    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

// بدء اللعبة
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        showingMessage = false;
        gameInterval = setInterval(update, GAME_SPEED);

        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.textContent = 'إيقاف مؤقت';
    }
}

// إيقاف/استئناف اللعبة
function togglePause() {
    if (gameRunning && !showingMessage) {
        if (gamePaused) {
            resumeGame();
            pauseBtn.textContent = 'إيقاف مؤقت';
        } else {
            pauseGame();
            pauseBtn.textContent = 'استئناف';
        }
    }
}

// إعادة تشغيل اللعبة
function restartGame() {
    const gameOverDiv = document.querySelector('.game-over');
    if (gameOverDiv) gameOverDiv.remove();
    const levelUpDiv = document.querySelector('.level-up-message');
    if (levelUpDiv) levelUpDiv.remove();

    clearInterval(gameInterval);
    initGame();
}

// التحكم عبر لوحة المفاتيح
document.addEventListener('keydown', (event) => {
    if (!gameRunning) return;

    if (showingMessage) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
            hideMessageAndResume();
            event.preventDefault();
        }
        return;
    }

    if (gamePaused) return;

    switch (event.key) {
        case 'ArrowUp':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
});

// أزرار التحكم
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', restartGame);

// تهيئة اللعبة عند تحميل الصفحة
window.addEventListener('load', initGame);

// منع التمرير مع الأسهم
window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
    }
});

// تعيين دوال عالمية
window.restartGame = restartGame;
window.hideMessageAndResume = hideMessageAndResume;