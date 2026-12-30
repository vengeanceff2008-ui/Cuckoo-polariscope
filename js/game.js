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
  bridges: [],
  selectedStationIndex: 0,
  keysPressed: {},
  isDraggingFilter: false,
  pressure: 10,
  maxPressure: 100,
  redline: 85
};

/**
 * Initialize the game and start the main animation loop.
 */
function initGame() {
  startLevel(1);
  setupInputControls();
  requestAnimationFrame(gameLoop);
}

/**
 * Start or restart a specific level.
 * @param {number} levelNumber
 */
function startLevel(levelNumber) {
  gameState.level = levelNumber;
  gameState.pressure = 10;
  gameState.isDraggingFilter = false;

  if (levelNumber === 1) {
    setupLevel1Stations();
  }
}

/**
 * Set up two polariscope stations for Level 1.
 */
function setupLevel1Stations() {
  gameState.stations = [
    createStation(1, "Station 1", 230, 440, 15),
    createStation(2, "Station 2", 730, 440, 120)
  ];
  gameState.bridges = [
    createBridge(0, 1, [
      { t: 0.25, targetA: 45, targetB: 135 },
      { t: 0.50, targetA: 90, targetB: 180 },
      { t: 0.75, targetA: 135, targetB: 45 }
    ])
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
 * Normalize an angle in degrees to [0, 360).
 * @param {number} angle
 * @returns {number}
 */
function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

/**
 * Rotate the currently selected station by deltaDegrees.
 * @param {number} deltaDegrees
 */
function rotateSelectedStation(deltaDegrees) {
  const station = gameState.stations[gameState.selectedStationIndex];
  if (!station || station.disabled) return;
  station.angle = normalizeAngle(station.angle + deltaDegrees);

  // Gentle pressure increase while rotating
  const rate = gameState.level === 1 ? 0.04 : 0.14;
  gameState.pressure = Math.min(gameState.maxPressure, gameState.pressure + Math.abs(deltaDegrees) * rate);
}

/**
 * Set up keyboard and mouse event listeners for station selection and filter rotation.
 */
function setupInputControls() {
  window.addEventListener("keydown", function (e) {
    gameState.keysPressed[e.key] = true;

    if (e.key === "1" && gameState.stations.length >= 1) {
      gameState.selectedStationIndex = 0;
    } else if (e.key === "2" && gameState.stations.length >= 2) {
      gameState.selectedStationIndex = 1;
    } else if (e.key === "3" && gameState.stations.length >= 3) {
      gameState.selectedStationIndex = 2;
    }
  });

  window.addEventListener("keyup", function (e) {
    gameState.keysPressed[e.key] = false;
  });

  canvas.addEventListener("mousedown", function (e) {
    const pos = getCanvasMousePos(e);
    // Check if user clicked on a station
    for (let i = 0; i < gameState.stations.length; i++) {
      const st = gameState.stations[i];
      const dx = pos.x - st.x;
      const dy = pos.y - st.y;
      if (Math.hypot(dx, dy) <= st.radius + 16) {
        gameState.selectedStationIndex = i;
        gameState.isDraggingFilter = true;
        updateFilterAngleFromMouse(st, pos.x, pos.y);
        return;
      }
    }
  });

  window.addEventListener("mousemove", function (e) {
    if (!gameState.isDraggingFilter) return;
    const station = gameState.stations[gameState.selectedStationIndex];
    if (!station || station.disabled) return;
    const pos = getCanvasMousePos(e);
    updateFilterAngleFromMouse(station, pos.x, pos.y);
  });

  window.addEventListener("mouseup", function () {
    gameState.isDraggingFilter = false;
  });

  canvas.addEventListener("wheel", function (e) {
    e.preventDefault();
    const step = e.deltaY > 0 ? 5 : -5;
    rotateSelectedStation(step);
  }, { passive: false });
}

/**
 * Convert mouse event coordinates to canvas coordinates.
 */
function getCanvasMousePos(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  };
}

/**
 * Point a station's filter toward the mouse cursor.
 */
function updateFilterAngleFromMouse(station, mouseX, mouseY) {
  if (station.disabled) return;
  const rad = Math.atan2(mouseY - station.y, mouseX - station.x);
  const deg = (rad * 180) / Math.PI + 90;
  station.angle = normalizeAngle(deg);
}

/**
 * Update game logic.
 * @param {number} dt - Time elapsed since last frame (seconds).
 */
function updateGame(dt) {
  gameState.elapsedTime += dt;

  const rotateSpeed = 95; // degrees per second
  if (gameState.keysPressed["ArrowLeft"] || gameState.keysPressed["a"] || gameState.keysPressed["A"]) {
    rotateSelectedStation(-rotateSpeed * dt);
  }
  if (gameState.keysPressed["ArrowRight"] || gameState.keysPressed["d"] || gameState.keysPressed["D"]) {
    rotateSelectedStation(rotateSpeed * dt);
  }

  let totalRevealedThisFrame = 0;
  const tolerance = gameState.level === 1 ? 10 : 8;
  for (let i = 0; i < gameState.bridges.length; i++) {
    updateBridgeVisibility(gameState.bridges[i], gameState.stations);
    totalRevealedThisFrame += checkStressLineAlignment(gameState.bridges[i], gameState.stations, tolerance, dt);
  }

  if (totalRevealedThisFrame > 0) {
    gameState.pressure = Math.max(0, gameState.pressure - 18 * totalRevealedThisFrame);
  }
}

/**
 * Render the game frame on the HTML5 Canvas.
 * @param {CanvasRenderingContext2D} context
 */
function drawGame(context) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawAtticBackground(context, canvas.width, canvas.height, gameState.elapsedTime);

  for (let i = 0; i < gameState.bridges.length; i++) {
    drawGlassBridge(context, gameState.bridges[i], gameState.stations);
  }

  for (let i = 0; i < gameState.stations.length; i++) {
    const isSelected = i === gameState.selectedStationIndex;
    drawPolariscopeStation(context, gameState.stations[i], isSelected);
  }

  drawPressureGauge(
    context,
    canvas.width / 2,
    72,
    gameState.pressure,
    gameState.maxPressure,
    gameState.redline
  );

  if (gameState.level === 1) {
    context.fillStyle = "rgba(245, 230, 204, 0.85)";
    context.font = "13px Segoe UI, sans-serif";
    context.textAlign = "center";
    context.fillText(
      "Training: Rotate Station 1 & 2 filters to reveal all 3 hidden stress lines.",
      canvas.width / 2,
      canvas.height - 16
    );
  }
}

initGame();
