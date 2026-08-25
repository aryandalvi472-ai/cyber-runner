// ============================================
// CYBER RUNNER
// COMPLETE ENDLESS RUNNER GAME
// ============================================


// ----------------------------
// CANVAS
// ----------------------------

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// ----------------------------
// HTML ELEMENTS
// ----------------------------

const scoreDisplay = document.getElementById("score");
const bestScoreDisplay = document.getElementById("bestScore");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const finalScoreDisplay = document.getElementById("finalScore");


// ----------------------------
// GAME VARIABLES
// ----------------------------

let gameRunning = false;

let score = 0;

let bestScore =
    Number(localStorage.getItem("cyberRunnerBest")) || 0;

bestScoreDisplay.textContent = bestScore;


// ----------------------------
// CANVAS SIZE
// ----------------------------

function resizeCanvas() {

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);


// ----------------------------
// WORLD
// ----------------------------

const groundHeight = 80;


// ----------------------------
// PLAYER
// ----------------------------

const player = {

    x: 100,

    y: 0,

    width: 45,

    height: 55,

    velocityY: 0,

    gravity: 0.75,

    jumpPower: -14,

    grounded: false

};


// ----------------------------
// OBSTACLES
// ----------------------------

let obstacles = [];

let obstacleTimer = 0;

let nextObstacleTime = 100;


// ----------------------------
// GAME SPEED
// ----------------------------

let gameSpeed = 6;


// ----------------------------
// START GAME
// ----------------------------

function startGame() {

    gameRunning = true;

    score = 0;

    obstacles = [];

    gameSpeed = 6;

    obstacleTimer = 0;

    nextObstacleTime = 100;

    player.x = 100;

    player.velocityY = 0;

    player.y =
        canvas.height -
        groundHeight -
        player.height;

    player.grounded = true;


    scoreDisplay.textContent = "0";


    startScreen.classList.add("hidden");

    gameOverScreen.classList.add("hidden");


    requestAnimationFrame(gameLoop);

}


// ----------------------------
// DRAW BACKGROUND
// ----------------------------

function drawBackground() {

    // Background

    ctx.fillStyle = "#050510";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // Stars / cyber particles

    ctx.fillStyle = "#00ffcc";

    for (
        let i = 0;
        i < 30;
        i++
    ) {

        const x =
            (i * 137 + score * 0.5) %
            canvas.width;

        const y =
            (i * 79) %
            (canvas.height - groundHeight);

        ctx.fillRect(
            canvas.width - x,
            y,
            2,
            2
        );

    }


    // Ground glow

    const groundY =
        canvas.height - groundHeight;

    ctx.fillStyle = "#00ffcc";

    ctx.fillRect(
        0,
        groundY,
        canvas.width,
        3
    );


    // Ground lines

    ctx.strokeStyle = "#00ffcc44";

    ctx.lineWidth = 1;

    for (
        let x = -50;
        x < canvas.width;
        x += 50
    ) {

        const move =
            (score * gameSpeed) % 50;

        ctx.beginPath();

        ctx.moveTo(
            x - move,
            groundY
        );

        ctx.lineTo(
            x - move - 30,
            canvas.height
        );

        ctx.stroke();

    }

}


// ----------------------------
// DRAW PLAYER
// ----------------------------

function drawPlayer() {

    ctx.save();

    ctx.shadowBlur = 20;

    ctx.shadowColor = "#00ffcc";

    // Body

    ctx.fillStyle = "#00ffcc";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );


    // Head / visor

    ctx.fillStyle = "#050510";

    ctx.fillRect(
        player.x + 8,
        player.y + 10,
        player.width - 16,
        12
    );


    // Legs animation

    const legOffset =
        Math.sin(score * 0.4) * 6;

    ctx.fillStyle = "#00ccaa";

    ctx.fillRect(
        player.x + 8,
        player.y + player.height - 5,
        8,
        10 + legOffset
    );

    ctx.fillRect(
        player.x + player.width - 16,
        player.y + player.height - 5,
        8,
        10 - legOffset
    );


    ctx.restore();

}


// ----------------------------
// UPDATE PLAYER
// ----------------------------

function updatePlayer() {

    player.velocityY +=
        player.gravity;

    player.y +=
        player.velocityY;


    const groundY =
        canvas.height -
        groundHeight -
        player.height;


    if (player.y >= groundY) {

        player.y = groundY;

        player.velocityY = 0;

        player.grounded = true;

    } else {

        player.grounded = false;

    }

}


// ----------------------------
// JUMP
// ----------------------------

function jump() {

    if (
        gameRunning &&
        player.grounded
    ) {

        player.velocityY =
            player.jumpPower;

        player.grounded = false;

    }

}


// ----------------------------
// CREATE OBSTACLE
// ----------------------------

function createObstacle() {

    const height =
        Math.random() * 45 + 35;

    const width =
        Math.random() * 25 + 25;


    obstacles.push({

        x: canvas.width + 20,

        y:
            canvas.height -
            groundHeight -
            height,

        width: width,

        height: height

    });

}


// ----------------------------
// UPDATE OBSTACLES
// ----------------------------

function updateObstacles() {

    obstacleTimer++;


    if (
        obstacleTimer >
        nextObstacleTime
    ) {

        createObstacle();

        obstacleTimer = 0;

        nextObstacleTime =
            Math.floor(
                Math.random() * 60
            ) + 70;

    }


    for (
        let i = obstacles.length - 1;
        i >= 0;
        i--
    ) {

        const obstacle =
            obstacles[i];

        obstacle.x -= gameSpeed;


        if (
            obstacle.x +
            obstacle.width <
            0
        ) {

            obstacles.splice(i, 1);

        }

    }

}


// ----------------------------
// DRAW OBSTACLES
// ----------------------------

function drawObstacles() {

    obstacles.forEach(function (
        obstacle
    ) {

        ctx.save();

        ctx.shadowBlur = 15;

        ctx.shadowColor = "#ff3cac";

        ctx.fillStyle = "#ff3cac";

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );


        // Obstacle lines

        ctx.fillStyle = "#050510";

        ctx.fillRect(
            obstacle.x + 5,
            obstacle.y + 8,
            obstacle.width - 10,
            4
        );


        ctx.restore();

    });

}


// ----------------------------
// COLLISION DETECTION
// ----------------------------

function checkCollision() {

    for (
        const obstacle of obstacles
    ) {

        const padding = 6;

        if (

            player.x + padding <
                obstacle.x +
                obstacle.width &&

            player.x +
                player.width -
                padding >
                obstacle.x &&

            player.y + padding <
                obstacle.y +
                obstacle.height &&

            player.y +
                player.height -
                padding >
                obstacle.y

        ) {

            endGame();

        }

    }

}


// ----------------------------
// UPDATE SCORE
// ----------------------------

function updateScore() {

    score += 0.1;

    const shownScore =
        Math.floor(score);

    scoreDisplay.textContent =
        shownScore;


    // Increase speed every 100 points

    gameSpeed =
        6 + shownScore / 100;


    if (
        shownScore > bestScore
    ) {

        bestScore =
            shownScore;

        bestScoreDisplay.textContent =
            bestScore;

    }

}


// ----------------------------
// END GAME
// ----------------------------

function endGame() {

    gameRunning = false;


    const final =
        Math.floor(score);


    finalScoreDisplay.textContent =
        final;


    if (
        final > Number(
            localStorage.getItem(
                "cyberRunnerBest"
            ) || 0
        )
    ) {

        localStorage.setItem(
            "cyberRunnerBest",
            final
        );

    }


    gameOverScreen.classList.remove(
        "hidden"
    );

}


// ----------------------------
// DRAW
// ----------------------------

function draw() {

    drawBackground();

    drawPlayer();

    drawObstacles();

}


// ----------------------------
// MAIN GAME LOOP
// ----------------------------

function gameLoop() {

    if (!gameRunning) {

        return;

    }


    updatePlayer();

    updateObstacles();

    checkCollision();

    updateScore();

    draw();


    requestAnimationFrame(gameLoop);

}


// ----------------------------
// KEYBOARD CONTROLS
// ----------------------------

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.code === "Space" ||
            event.code === "ArrowUp"
        ) {

            event.preventDefault();

            jump();

        }

    }
);


// ----------------------------
// MOBILE / MOUSE CONTROLS
// ----------------------------

canvas.addEventListener(
    "pointerdown",
    function () {

        jump();

    }
);


// ----------------------------
// BUTTONS
// ----------------------------

startButton.addEventListener(
    "click",
    startGame
);


restartButton.addEventListener(
    "click",
    startGame
);