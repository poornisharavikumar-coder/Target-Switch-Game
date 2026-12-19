
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelDisplay = document.getElementById("level");
const scoreDisplay = document.getElementById("score");
const timerDisplay = document.getElementById("timer");
const restartButton = document.getElementById("restartButton");
const gameMessage = document.getElementById("gameMessage");

let level = 1;
let score = 0;
let time = 60;
let highScore = Number(localStorage.getItem("targetSwitchHighScore")) || 0;

let gameRunning = true;
let gameOver = false;
let paused = false;
let levelTransition = false;

let timerInterval = null;
let animationStarted = false;
let frame = 0;

const player = {
    x: 70,
    y: 350,
    width: 35,
    height: 45,
    speed: 5
};

const keys = {};

let switches = [];
let targets = [];
let blockers = [];

function createLevel() {
    player.x = 70;
    player.y = 350;

    switches = [];
    targets = [];
    blockers = [];

    const count = Math.min(level + 1, 5);

    for (let i = 0; i < count; i++) {
        switches.push({
            x: 140 + i * 125,
            y: 400,
            width: 45,
            height: 15,
            active: false
        });

        targets.push({
            x: 180 + i * 110,
            y: 170 + (i % 2) * 110,
            radius: 20,
            hit: false
        });
    }

    if (level >= 2) {
        blockers.push({
            x: 250,
            y: 300,
            width: 50,
            height: 40,
            speed: 2 + level * 0.3,
            direction: 1
        });

        blockers.push({
            x: 550,
            y: 250,
            width: 50,
            height: 40,
            speed: 2,
            direction: -1
        });
    }

    gameMessage.textContent = "Level " + level + " - Activate all switches!";
}

function updateHUD() {
    levelDisplay.textContent = level;
    scoreDisplay.textContent = score;
    timerDisplay.textContent = level === 1 ? "No limit" : time;

    if (score > highScore) {
        highScore = score;
        localStorage.setItem("targetSwitchHighScore", highScore);
    }
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 800, 500);
    gradient.addColorStop(0, "#172747");
    gradient.addColorStop(1, "#101426");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 500);

    ctx.fillStyle = "#34436b";
    ctx.fillRect(0, 450, 800, 50);

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";
    ctx.fillText("TARGET SWITCH", 20, 30);

    ctx.font = "14px Arial";
    ctx.fillText("Move: Arrow Keys / WASD", 20, 55);
    ctx.fillText("Hit targets: SPACEBAR", 20, 75);
    ctx.fillText("Pause: P", 20, 95);

    ctx.textAlign = "right";
    ctx.fillText("BEST SCORE: " + highScore, 780, 30);
    ctx.textAlign = "left";
}

function drawPlayer() {
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.x + 7, player.y + 10, 6, 6);
    ctx.fillRect(player.x + 22, player.y + 10, 6, 6);

    ctx.fillStyle = "#007b99";
    ctx.fillRect(player.x + 8, player.y + 30, 19, 5);
}

function drawSwitches() {
    switches.forEach(sw => {
        const pulse = Math.sin(frame * 0.08) * 2;

        ctx.fillStyle = sw.active ? "#00ff66" : "#ffcc00";

        ctx.fillRect(
            sw.x - pulse,
            sw.y - pulse,
            sw.width + pulse * 2,
            sw.height + pulse * 2
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "12px Arial";
        ctx.fillText(sw.active ? "ON" : "OFF", sw.x, sw.y - 10);
    });
}

function drawTargets() {
    const unlocked = switches.every(sw => sw.active);

    targets.forEach(target => {
        const pulse = target.hit ? 0 : Math.sin(frame * 0.06) * 2;

        ctx.beginPath();
        ctx.arc(
            target.x,
            target.y,
            target.radius + pulse,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = target.hit
            ? "#888888"
            : unlocked
                ? "#00ff66"
                : "#ff4444";

        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            target.hit ? "HIT" : unlocked ? "OPEN" : "LOCKED",
            target.x,
            target.y + 38
        );
    });

    ctx.textAlign = "left";
}

function drawBlockers() {
    blockers.forEach(blocker => {
        ctx.fillStyle = "#ff8800";
        ctx.fillRect(
            blocker.x,
            blocker.y,
            blocker.width,
            blocker.height
        );

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.strokeRect(
            blocker.x,
            blocker.y,
            blocker.width,
            blocker.height
        );
    });
}

function movePlayer() {
    let nextX = player.x;
    let nextY = player.y;

    if (keys.ArrowUp || keys.w || keys.W) nextY -= player.speed;
    if (keys.ArrowDown || keys.s || keys.S) nextY += player.speed;
    if (keys.ArrowLeft || keys.a || keys.A) nextX -= player.speed;
    if (keys.ArrowRight || keys.d || keys.D) nextX += player.speed;

    nextX = Math.max(0, Math.min(765, nextX));
    nextY = Math.max(105, Math.min(405, nextY));

    const blocked = blockers.some(blocker =>
        nextX < blocker.x + blocker.width &&
        nextX + player.width > blocker.x &&
        nextY < blocker.y + blocker.height &&
        nextY + player.height > blocker.y
    );

    if (!blocked) {
        player.x = nextX;
        player.y = nextY;
    }
}

function checkSwitches() {
    switches.forEach(sw => {
        const touching =
            player.x < sw.x + sw.width &&
            player.x + player.width > sw.x &&
            player.y < sw.y + sw.height &&
            player.y + player.height > sw.y;

        if (touching) sw.active = true;
    });
}

function updateBlockers() {
    blockers.forEach(blocker => {
        blocker.x += blocker.speed * blocker.direction;

        if (blocker.x < 80 || blocker.x + blocker.width > 770) {
            blocker.direction *= -1;
        }
    });
}

function shootTarget() {
    if (!gameRunning || gameOver || paused || levelTransition) return;

    if (!switches.every(sw => sw.active)) {
        gameMessage.textContent = "Activate all switches first!";
        return;
    }

    const target = targets.find(item => !item.hit);

    if (target) {
        target.hit = true;
        score += 10;

        updateHUD();

        if (targets.every(item => item.hit)) {
            completeLevel();
        }
    }
}

function completeLevel() {
    if (levelTransition || gameOver) return;

    levelTransition = true;
    gameMessage.textContent = "Level " + level + " completed!";

    if (level === 5) {
        gameRunning = false;
        gameOver = true;
        clearInterval(timerInterval);
        gameMessage.textContent = "Congratulations! You won all 5 levels!";
        updateHUD();
        return;
    }

    setTimeout(() => {
        if (gameOver) return;

        level++;
        time = 60;

        createLevel();
        updateHUD();

        levelTransition = false;
        gameRunning = true;
    }, 1500);
}

function drawOverlay(message, color) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = color;
    ctx.font = "bold 32px Arial";
    ctx.textAlign = "center";
    ctx.fillText(message, 400, 250);
    ctx.textAlign = "left";
}

function drawGame() {
    requestAnimationFrame(drawGame);

    frame++;

    if (!gameRunning || gameOver) {
        drawBackground();
        drawSwitches();
        drawTargets();
        drawBlockers();
        drawPlayer();

        if (gameOver) {
            drawOverlay(
                level === 5 ? "YOU WIN!" : "GAME OVER",
                level === 5 ? "#00ff66" : "#ff6666"
            );
        }

        return;
    }

    if (paused) {
        drawBackground();
        drawSwitches();
        drawTargets();
        drawBlockers();
        drawPlayer();
        drawOverlay("PAUSED - PRESS P", "#00e5ff");
        return;
    }

    movePlayer();
    checkSwitches();
    updateBlockers();

    drawBackground();
    drawSwitches();
    drawTargets();
    drawBlockers();
    drawPlayer();

    if (levelTransition) {
        drawOverlay("LEVEL COMPLETED!", "#00ff66");
    }
}

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!gameRunning || gameOver || paused || level === 1) return;

        time--;
        updateHUD();

        if (time <= 0) {
            gameRunning = false;
            gameOver = true;
            clearInterval(timerInterval);
            gameMessage.textContent = "Time's up! Try again!";
        }
    }, 1000);
}

document.addEventListener("keydown", event => {
    keys[event.key] = true;

    if (
        event.code === "Space" ||
        event.key.startsWith("Arrow")
    ) {
        event.preventDefault();
    }

    if (event.code === "Space" && !event.repeat) {
        shootTarget();
    }

    if (event.key.toLowerCase() === "p" && !event.repeat) {
        if (gameRunning && !gameOver && !levelTransition) {
            paused = !paused;
            gameMessage.textContent = paused ? "Game paused" : "Game resumed";
        }
    }
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
});

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
});

function restartGame() {
    clearInterval(timerInterval);

    level = 1;
    score = 0;
    time = 60;

    gameRunning = true;
    gameOver = false;
    paused = false;
    levelTransition = false;

    createLevel();
    updateHUD();
    startTimer();
}

restartButton.addEventListener("click", restartGame);

createLevel();
updateHUD();
startTimer();

if (!animationStarted) {
    animationStarted = true;
    drawGame();
}
