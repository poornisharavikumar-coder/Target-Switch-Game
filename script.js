
// ======================================
// TARGET SWITCH - COMPLETE GAME
// ======================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelDisplay = document.getElementById("level");
const scoreDisplay = document.getElementById("score");
const timerDisplay = document.getElementById("timer");
const restartButton = document.getElementById("restartButton");

// Game settings
let level = 1;
let score = 0;
let time = 60;
let gameRunning = true;
let gameOver = false;
let levelTransition = false;
let animationStarted = false;
let timerInterval = null;

// Player
const player = {
    x: 70,
    y: 350,
    width: 35,
    height: 45,
    speed: 5
};

// Keyboard controls
const keys = {};

// Game objects
let switches = [];
let targets = [];
let blockers = [];

// ======================================
// CREATE LEVEL
// ======================================

function createLevel() {
    player.x = 70;
    player.y = 350;

    switches = [];
    targets = [];
    blockers = [];

    const switchCount = Math.min(level + 1, 5);
    const targetCount = Math.min(level + 1, 5);

    // Create switches
    for (let i = 0; i < switchCount; i++) {
        switches.push({
            x: 140 + i * 125,
            y: 400,
            width: 45,
            height: 15,
            active: false
        });
    }

    // Create targets
    for (let i = 0; i < targetCount; i++) {
        targets.push({
            x: 180 + i * 110,
            y: 170 + (i % 2) * 110,
            radius: 20,
            hit: false
        });
    }

    // Add moving blockers from Level 2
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
}

// ======================================
// UPDATE SCORE AND HUD
// ======================================

function updateHUD() {
    levelDisplay.textContent = level;
    scoreDisplay.textContent = score;

    if (level === 1) {
        timerDisplay.textContent = "No limit";
    } else {
        timerDisplay.textContent = time;
    }
}

// ======================================
// DRAW BACKGROUND
// ======================================

function drawBackground() {
    ctx.fillStyle = "#19213a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#34436b";
    ctx.fillRect(0, 450, canvas.width, 50);

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("TARGET SWITCH", 20, 30);

    ctx.font = "14px Arial";
    ctx.fillText("Move: Arrow Keys / WASD", 20, 55);
    ctx.fillText("Hit targets: SPACEBAR", 20, 75);
}

// ======================================
// DRAW PLAYER
// ======================================

function drawPlayer() {
    ctx.fillStyle = "#00e5ff";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.fillStyle = "white";
    ctx.fillRect(player.x + 7, player.y + 10, 6, 6);
    ctx.fillRect(player.x + 22, player.y + 10, 6, 6);
}

// ======================================
// DRAW SWITCHES
// ======================================

function drawSwitches() {
    switches.forEach(sw => {
        ctx.fillStyle = sw.active ? "#00ff66" : "#ffcc00";

        ctx.fillRect(
            sw.x,
            sw.y,
            sw.width,
            sw.height
        );

        ctx.fillStyle = "white";
        ctx.font = "12px Arial";

        ctx.fillText(
            sw.active ? "ON" : "OFF",
            sw.x,
            sw.y - 8
        );
    });
}

// ======================================
// DRAW TARGETS
// ======================================

function drawTargets() {
    const unlocked = switches.every(sw => sw.active);

    targets.forEach(target => {
        ctx.beginPath();

        ctx.arc(
            target.x,
            target.y,
            target.radius,
            0,
            Math.PI * 2
        );

        if (target.hit) {
            ctx.fillStyle = "#888888";
        } else if (unlocked) {
            ctx.fillStyle = "#00ff66";
        } else {
            ctx.fillStyle = "#ff4444";
        }

        ctx.fill();

        ctx.strokeStyle = "white";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "white";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";

        let label = "LOCKED";

        if (target.hit) label = "HIT";
        else if (unlocked) label = "OPEN";

        ctx.fillText(label, target.x, target.y + 38);
    });

    ctx.textAlign = "left";
}

// ======================================
// DRAW MOVING BLOCKERS
// ======================================

function drawBlockers() {
    blockers.forEach(blocker => {
        ctx.fillStyle = "#ff8800";

        ctx.fillRect(
            blocker.x,
            blocker.y,
            blocker.width,
            blocker.height
        );
    });
}

// ======================================
// PLAYER MOVEMENT
// ======================================

function movePlayer() {
    if (keys.ArrowUp || keys.w || keys.W) {
        player.y -= player.speed;
    }

    if (keys.ArrowDown || keys.s || keys.S) {
        player.y += player.speed;
    }

    if (keys.ArrowLeft || keys.a || keys.A) {
        player.x -= player.speed;
    }

    if (keys.ArrowRight || keys.d || keys.D) {
        player.x += player.speed;
    }

    // Keep player inside the canvas
    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    player.y = Math.max(
        90,
        Math.min(405, player.y)
    );
}

// ======================================
// SWITCH COLLISION
// ======================================

function checkSwitches() {
    switches.forEach(sw => {
        const touching =
            player.x < sw.x + sw.width &&
            player.x + player.width > sw.x &&
            player.y < sw.y + sw.height &&
            player.y + player.height > sw.y;

        if (touching) {
            sw.active = true;
        }
    });
}

// ======================================
// MOVE BLOCKERS
// ======================================

function updateBlockers() {
    blockers.forEach(blocker => {
        blocker.x += blocker.speed * blocker.direction;

        if (
            blocker.x < 80 ||
            blocker.x + blocker.width > canvas.width - 30
        ) {
            blocker.direction *= -1;
        }
    });
}

// ======================================
// HIT TARGETS
// ======================================

function shootTarget() {
    if (!gameRunning || gameOver || levelTransition) {
        return;
    }

    const unlocked = switches.every(sw => sw.active);

    if (!unlocked) {
        return;
    }

    const target = targets.find(t => !t.hit);

    if (target) {
        target.hit = true;

        score += 10;
        updateHUD();

        if (targets.every(t => t.hit)) {
            completeLevel();
        }
    }
}

// ======================================
// COMPLETE LEVEL
// ======================================

function completeLevel() {
    if (levelTransition || gameOver) {
        return;
    }

    levelTransition = true;

    if (level === 5) {
        gameRunning = false;
        gameOver = true;

        clearInterval(timerInterval);

        setTimeout(() => {
            alert("Congratulations! You completed all 5 levels!");
        }, 100);

        return;
    }

    setTimeout(() => {
        level++;

        time = 60;

        createLevel();
        updateHUD();

        levelTransition = false;
        gameRunning = true;

    }, 1200);
}

// ======================================
// DRAW GAME
// ======================================

function drawGame() {
    // Always keep the animation loop running
    requestAnimationFrame(drawGame);

    if (!gameRunning || gameOver) {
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
        ctx.fillStyle = "white";
        ctx.font = "30px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            "LEVEL COMPLETED!",
            canvas.width / 2,
            120
        );
        ctx.textAlign = "left";
    }
}

// ======================================
// TIMER
// ======================================

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!gameRunning || gameOver || level === 1) {
            return;
        }

        time--;

        updateHUD();

        if (time <= 0) {
            gameRunning = false;
            gameOver = true;

            clearInterval(timerInterval);

            alert("Time's up! Game Over!");
        }

    }, 1000);
}

// ======================================
// KEYBOARD EVENTS
// ======================================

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
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
});

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
});

// ======================================
// RESTART GAME
// ======================================

function restartGame() {
    clearInterval(timerInterval);

    level = 1;
    score = 0;
    time = 60;

    gameRunning = true;
    gameOver = false;
    levelTransition = false;

    createLevel();
    updateHUD();
    startTimer();
}

restartButton.addEventListener("click", restartGame);

// ======================================
// START GAME
// ======================================

createLevel();
updateHUD();
startTimer();

if (!animationStarted) {
    animationStarted = true;
    drawGame();
}
