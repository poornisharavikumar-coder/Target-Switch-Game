
// TARGET SWITCH - Game Engine

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game settings
const game = {
    running: true,
    level: 1,
    score: 0,
    time: 60
};

// Player



// Keyboard movement controls
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    w: false,
    a: false,
    s: false,
    d: false
};

document.addEventListener("keydown", (event) => {
    const key = event.key.length === 1
        ? event.key.toLowerCase()
        : event.key;

    if (key in keys) {
        keys[key] = true;
        event.preventDefault();
    }
});

document.addEventListener("keyup", (event) => {
    const key = event.key.length === 1
        ? event.key.toLowerCase()
        : event.key;

    if (key in keys) {
        keys[key] = false;
    }
});

// Update player position
function updatePlayer() {
    player.isMoving = false;

    if (keys.ArrowUp || keys.w) {
        player.y -= player.speed;
        player.isMoving = true;
    }

    if (keys.ArrowDown || keys.s) {
        player.y += player.speed;
        player.isMoving = true;
    }

    if (keys.ArrowLeft || keys.a) {
        player.x -= player.speed;
        player.isMoving = true;
    }

    if (keys.ArrowRight || keys.d) {
        player.x += player.speed;
        player.isMoving = true;
    }

    // Keep player inside the game screen
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(450 - player.height, player.y));
}

// Draw game background
function drawBackground() {
    ctx.fillStyle = "#19213a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ground
    ctx.fillStyle = "#34436b";
    ctx.fillRect(0, 450, canvas.width, 50);
}

// Draw player
function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );
}

// Draw game title
function drawGameTitle() {
    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.fillText("TARGET SWITCH", 400, 50);
}

// Main game loop
    
function gameLoop() {
    if (!game.running) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    updatePlayer();
    drawBackground();
    drawGameTitle();
    drawPlayer();

    requestAnimationFrame(gameLoop);
}


// Update HUD
function updateHUD() {
    document.getElementById("level").textContent = game.level;
    document.getElementById("score").textContent = game.score;
    document.getElementById("timer").textContent = game.time;
}

// Restart game
document.getElementById("restartButton").addEventListener("click", () => {
    game.score = 0;
    game.level = 1;
    game.time = 60;
    game.running = true;

    player.x = 100;
    player.y = 350;

    updateHUD();
    gameLoop();
    });// Player character settings
const player = {
    x: 100,
    y: 350,
    width: 35,
    height: 45,
    speed: 5,
    color: "#00e5ff",
    isMoving: false
};

// Start game
updateHUD();
gameLoop();
