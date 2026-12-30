/* ==========================================================================
   Cuckoo Polariscope - Main Game Entry Point
   ========================================================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const overlayScreen = document.getElementById("overlayScreen");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const restartBtn = document.getElementById("restartBtn");
const level1Btn = document.getElementById("level1Btn");

// Simple game state object
const gameState = {
  level: 1,
  lastTime: 0,
  elapsedTime: 0,
  stations: [],
  bridges: [],
  cuckooWeights: [],
  selectedStationIndex: 0,
  keysPressed: {},
  isDraggingFilter: false,
  pressure: 10,
  maxPressure: 100,
  redline: 85,
  status: "playing", // "playing" | "level1_complete" | "victory" | "gameover"
  level2Unlocked: false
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
  gameState.status = "playing";
  hideOverlay();

  if (levelNumber === 1) {
    setupLevel1Stations();
  } else if (levelNumber === 2) {
    setupLevel2Stations();
  }
}

/**
 * Show the Victory or Game Over overlay screen.
 */
function showOverlay(isVictory, title, message) {
  if (!overlayScreen) return;
  overlayTitle.textContent = title;
  overlayMessage.textContent = message;
  const card = overlayScreen.querySelector(".overlay-card");
  if (card) {
    card.classList.toggle("gameover", !isVictory);
  }
  overlayScreen.classList.remove("hidden");
}

/**
 * Hide the Victory / Game Over overlay screen.
 */
function hideOverlay() {
  if (overlayScreen) {
    overlayScreen.classList.add("hidden");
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
  gameState.cuckooWeights = [];
  gameState.selectedStationIndex = 0;
}

/**
 * Set up three polariscope stations and multiple glass bridges for Level 2.
 */
function setupLevel2Stations() {
  gameState.stations = [
    createStation(1, "Station 1", 200, 455, 20),
    createStation(2, "Station 2", 480, 245, 110),
    createStation(3, "Station 3", 760, 455, 210)
  ];
  gameState.bridges = [
    createBridge(0, 1, [
      { t: 0.35, targetA: 45, targetB: 90 },
      { t: 0.65, targetA: 135, targetB: 180 }
    ]),
    createBridge(1, 2, [
      { t: 0.35, targetA: 90, targetB: 45 },
      { t: 0.65, targetA: 180, targetB: 135 }
    ]),
    createBridge(0, 2, [
      { t: 0.35, targetA: 60, targetB: 120 },
      { t: 0.65, targetA: 150, targetB: 30 }
    ])
  ];
  gameState.cuckooWeights = [
    createCuckooWeight(200, 120, 320, 0.45, 1.35, 0),
    createCuckooWeight(760, 120, 320, 0.45, 1.35, Math.PI)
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

    if (gameState.status === "level1_complete" && (e.key === "Enter" || e.key === " ")) {
      startLevel(2);
      return;
    }

    if (e.key === "r" || e.key === "R") {
      startLevel(gameState.level);
      return;
    }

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
    if (gameState.status === "level1_complete") {
      startLevel(2);
      return;
    }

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

  if (restartBtn) {
    restartBtn.addEventListener("click", function () {
      startLevel(gameState.level);
    });
  }
  if (level1Btn) {
    level1Btn.addEventListener("click", function () {
      startLevel(1);
    });
  }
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

  if (gameState.status !== "playing") return;

  updateCuckooWeights(gameState.cuckooWeights, gameState.elapsedTime);
  checkCuckooCollisions(gameState.cuckooWeights, gameState.stations, dt);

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
    playMatchChime();
  }

  // Level 2: hitting the critical redline triggers game over
  if (gameState.level === 2 && gameState.pressure >= gameState.redline) {
    gameState.status = "gameover";
    playGameOverTone();
    showOverlay(
      false,
      "Pressure Overload!",
      "The polariscope pressure reached the critical redline. Try again!"
    );
    return;
  }

  const progress = getStressLineProgress(gameState.bridges);
  if (progress.total > 0 && progress.revealed === progress.total) {
    if (gameState.level === 1) {
      gameState.level2Unlocked = true;
      gameState.status = "level1_complete";
      playVictoryFanfare();
    } else {
      gameState.status = "victory";
      playVictoryFanfare();
      showOverlay(
        true,
        "Attic Mastered!",
        "You revealed every stress line in the clockmaker's attic without overloading!"
      );
    }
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

  drawCuckooWeights(context, gameState.cuckooWeights);

  drawPressureGauge(
    context,
    canvas.width / 2,
    72,
    gameState.pressure,
    gameState.maxPressure,
    gameState.redline
  );

  const progress = getStressLineProgress(gameState.bridges);
  drawHUD(context, gameState, progress);

  if (gameState.status === "playing") {
    context.fillStyle = "rgba(245, 230, 204, 0.85)";
    context.font = "13px Segoe UI, sans-serif";
    context.textAlign = "center";
    const hintText = gameState.level === 1
      ? "Training: Rotate Station 1 & 2 filters to reveal all 3 hidden stress lines."
      : "Level 2: Reveal all 6 stress lines across 3 bridges! Avoid cuckoo weights & keep pressure below 85%.";
    context.fillText(hintText, canvas.width / 2, canvas.height - 16);
  }

  if (gameState.status === "level1_complete") {
    drawLevel1CompleteBanner(context);
  }
}

/**
 * Draw Level 1 completion banner prompting player to advance to Level 2.
 */
function drawLevel1CompleteBanner(ctx) {
  ctx.save();
  ctx.fillStyle = "rgba(20, 12, 8, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#5ef2d6";
  ctx.font = "bold 32px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Level 1 Complete!", canvas.width / 2, canvas.height / 2 - 30);

  ctx.fillStyle = "#f5e6cc";
  ctx.font = "18px Segoe UI, sans-serif";
  ctx.fillText("All stress lines revealed. Level 2 is now unlocked!", canvas.width / 2, canvas.height / 2 + 10);

  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 16px Segoe UI, sans-serif";
  ctx.fillText("Click anywhere or press Enter to start Level 2", canvas.width / 2, canvas.height / 2 + 52);
  ctx.restore();
}

initGame();
