const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 500;

// Game state
let score = 0;
let lives = 3;
let gameOver = false;

// Player (blue box)
const player = {
  x: canvas.width / 2 - 20,
  y: canvas.height - 60,
  width: 40,
  height: 40,
  speed: 6
};

// Controls
const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// 📱 Touch support
function getScale() {
  const rect = canvas.getBoundingClientRect();
  return { scaleX: canvas.width / rect.width };
}

canvas.addEventListener("touchmove", e => {
  e.preventDefault();
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  const scale = getScale();

  const touchX = (touch.clientX - rect.left) * scale.scaleX;
  player.x = touchX - player.width / 2;

  if (player.x < 0) player.x = 0;
  if (player.x > canvas.width - player.width)
    player.x = canvas.width - player.width;
});

// Red boxes (collectibles)
let boxes = [];

function spawnBox() {
  boxes.push({
    x: Math.random() * (canvas.width - 30),
    y: -30,
    size: 30,
    speed: 2 + Math.random() * 2
  });
}

// Movement
function movePlayer() {
  if (keys["ArrowLeft"] && player.x > 0) player.x -= player.speed;
  if (keys["ArrowRight"] && player.x < canvas.width - player.width)
    player.x += player.speed;
}

function moveBoxes() {
  boxes.forEach((box, i) => {
    box.y += box.speed;

    // Missed → lose life
    if (box.y > canvas.height) {
      boxes.splice(i, 1);
      lives--;

      if (lives <= 0) {
        gameOver = true;
        document.getElementById("restartBtn").style.display = "block";
      }
    }
  });
}

// Collision
function checkCollision(a, b) {
  return (
    a.x < b.x + b.size &&
    a.x + a.width > b.x &&
    a.y < b.y + b.size &&
    a.y + a.height > b.y
  );
}

function handleCollisions() {
  boxes.forEach((box, i) => {
    if (checkCollision(player, box)) {
      boxes.splice(i, 1);
      score += 10;
    }
  });
}

// Draw
function drawPlayer() {
  ctx.fillStyle = "blue";
  ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawBoxes() {
  ctx.fillStyle = "red";
  boxes.forEach(box => {
    ctx.fillRect(box.x, box.y, box.size, box.size);
  });
}

function drawGameOver() {
  ctx.fillStyle = "white";
  ctx.font = "40px Arial";
  ctx.fillText("GAME OVER", 250, 250);
}

// UI
function updateUI() {
  document.getElementById("score").innerText = "Score: " + score;
  document.getElementById("lives").innerText = "Lives: " + lives;
}

// Restart
function restartGame() {
  score = 0;
  lives = 3;
  boxes = [];
  gameOver = false;

  player.x = canvas.width / 2 - 20;

  document.getElementById("restartBtn").style.display = "none";
}

// Game loop
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    movePlayer();
    moveBoxes();
    handleCollisions();
  }

  drawPlayer();
  drawBoxes();

  if (gameOver) drawGameOver();

  updateUI();

  requestAnimationFrame(gameLoop);
}

// Spawn boxes
setInterval(spawnBox, 1000);

// Start
gameLoop();