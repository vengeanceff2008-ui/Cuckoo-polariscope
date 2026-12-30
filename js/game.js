/* ==========================================================================
   Cuckoo Polariscope - Main Game Entry Point
   ========================================================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Simple game state object
const gameState = {
  level: 1,
  lastTime: 0
};

/**
 * Initialize the game and start the main animation loop.
 */
function initGame() {
  requestAnimationFrame(gameLoop);
}

/**
 * Main game loop called every frame.
 * @param {number} timestamp - High-resolution time in milliseconds.
 */
function gameLoop(timestamp) {
  const deltaTime = (timestamp - gameState.lastTime) / 1000 || 0;
  gameState.lastTime = timestamp;

  updateGame(deltaTime);
  drawGame(ctx);

  requestAnimationFrame(gameLoop);
}

/**
 * Update game logic.
 * @param {number} dt - Time elapsed since last frame (seconds).
 */
function updateGame(dt) {
  // Logic will be added in upcoming phases
  void dt;
}

/**
 * Render the game frame on the HTML5 Canvas.
 * @param {CanvasRenderingContext2D} context
 */
function drawGame(context) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#2b1d16";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#f3c677";
  context.font = "24px Segoe UI, sans-serif";
  context.textAlign = "center";
  context.fillText("Cuckoo Polariscope - Canvas Ready", canvas.width / 2, canvas.height / 2);
}

initGame();
