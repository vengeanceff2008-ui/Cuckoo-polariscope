/* ==========================================================================
   Cuckoo Polariscope - Main Game Entry Point
   ========================================================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Simple game state object
const gameState = {
  level: 1,
  lastTime: 0,
  elapsedTime: 0,
  stations: [],
  selectedStationIndex: 0
};

/**
 * Initialize the game and start the main animation loop.
 */
function initGame() {
  setupLevel1Stations();
  requestAnimationFrame(gameLoop);
}

/**
 * Set up two polariscope stations for Level 1.
 */
function setupLevel1Stations() {
  gameState.stations = [
    createStation(1, "Station 1", 230, 440, 15),
    createStation(2, "Station 2", 730, 440, 120)
  ];
  gameState.selectedStationIndex = 0;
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
  gameState.elapsedTime += dt;
}

/**
 * Render the game frame on the HTML5 Canvas.
 * @param {CanvasRenderingContext2D} context
 */
function drawGame(context) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawAtticBackground(context, canvas.width, canvas.height, gameState.elapsedTime);

  for (let i = 0; i < gameState.stations.length; i++) {
    const isSelected = i === gameState.selectedStationIndex;
    drawPolariscopeStation(context, gameState.stations[i], isSelected);
  }
}

initGame();
