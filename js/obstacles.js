/* ==========================================================================
   Cuckoo Polariscope - Moving Pendulum Cuckoo Weights (Level 2)
   ========================================================================== */

/**
 * Create a swinging cuckoo weight obstacle.
 * @param {number} anchorX - Pivot X
 * @param {number} anchorY - Pivot Y
 * @param {number} length - Pendulum arm length
 * @param {number} maxAngle - Maximum swing angle in radians
 * @param {number} speed - Swing speed multiplier
 * @param {number} phase - Starting phase offset
 */
function createCuckooWeight(anchorX, anchorY, length, maxAngle, speed, phase) {
  return {
    anchorX: anchorX,
    anchorY: anchorY,
    length: length,
    maxAngle: maxAngle,
    speed: speed,
    phase: phase,
    x: anchorX,
    y: anchorY + length,
    radius: 22
  };
}

/**
 * Update positions of all cuckoo weights along their pendulum paths.
 * @param {Array} weights
 * @param {number} time - Elapsed time in seconds
 */
function updateCuckooWeights(weights, time) {
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i];
    const angle = Math.sin(time * w.speed + w.phase) * w.maxAngle;
    w.x = w.anchorX + Math.sin(angle) * w.length;
    w.y = w.anchorY + Math.cos(angle) * w.length;
  }
}

/**
 * Draw all cuckoo weights with chains and brass/pinecone bobs.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array} weights
 */
function drawCuckooWeights(ctx, weights) {
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i];
    ctx.save();

    // Pivot mount
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath();
    ctx.arc(w.anchorX, w.anchorY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Chain / rod
    ctx.strokeStyle = "#d4a24c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w.anchorX, w.anchorY);
    ctx.lineTo(w.x, w.y);
    ctx.stroke();

    // Cuckoo weight body (pinecone/brass cylinder)
    ctx.fillStyle = "#a65e2e";
    ctx.strokeStyle = "#f3c677";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(w.x, w.y, w.radius * 0.78, w.radius * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Decorative bands
    ctx.strokeStyle = "#5c3014";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w.x - 12, w.y - 6);
    ctx.lineTo(w.x + 12, w.y - 6);
    ctx.moveTo(w.x - 12, w.y + 6);
    ctx.lineTo(w.x + 12, w.y + 6);
    ctx.stroke();

    ctx.restore();
  }
}

/**
 * Detect collisions between swinging cuckoo weights and polariscope stations.
 * Temporarily disables any station hit by a weight.
 * @param {Array} weights
 * @param {Array} stations
 * @param {number} dt
 */
function checkCuckooCollisions(weights, stations, dt) {
  for (let s = 0; s < stations.length; s++) {
    const station = stations[s];
    if (station.disabledTimer > 0) {
      station.disabledTimer = Math.max(0, station.disabledTimer - dt);
      if (station.disabledTimer === 0) {
        station.disabled = false;
      }
    }

    for (let w = 0; w < weights.length; w++) {
      const weight = weights[w];
      const dist = Math.hypot(weight.x - station.x, weight.y - station.y);
      if (dist <= weight.radius + station.radius) {
        station.disabled = true;
        station.disabledTimer = 1.2;
      }
    }
  }
}
