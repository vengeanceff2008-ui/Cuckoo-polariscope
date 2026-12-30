/* ==========================================================================
   Cuckoo Polariscope - Glass Bridges & Hidden Stress Lines
   ========================================================================== */

/**
 * Create a glass bridge connecting two polariscope stations.
 * @param {number} stationAIndex
 * @param {number} stationBIndex
 * @param {Array} stressLines - Array of { t, targetA, targetB }
 */
function createBridge(stationAIndex, stationBIndex, stressLines) {
  return {
    stationAIndex: stationAIndex,
    stationBIndex: stationBIndex,
    stressLines: stressLines.map(function (line) {
      return {
        t: line.t,
        targetA: line.targetA,
        targetB: line.targetB,
        revealed: false,
        visibility: 0.12, // 0.12 = faint hidden, 1.0 = fully revealed
        justRevealedTimer: 0
      };
    })
  };
}

/**
 * Draw a transparent glass bridge and its stress lines between two stations.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} bridge
 * @param {Array} stations
 */
function drawGlassBridge(ctx, bridge, stations) {
  const stA = stations[bridge.stationAIndex];
  const stB = stations[bridge.stationBIndex];
  if (!stA || !stB) return;

  const dx = stB.x - stA.x;
  const dy = stB.y - stA.y;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(stA.x, stA.y);
  ctx.rotate(angle);

  const bridgeHalfHeight = 22;
  const startX = stA.radius + 4;
  const endX = length - stB.radius - 4;
  const span = Math.max(20, endX - startX);

  // Transparent glass body
  const glassGrad = ctx.createLinearGradient(0, -bridgeHalfHeight, 0, bridgeHalfHeight);
  glassGrad.addColorStop(0, "rgba(170, 230, 255, 0.28)");
  glassGrad.addColorStop(0.5, "rgba(210, 245, 255, 0.12)");
  glassGrad.addColorStop(1, "rgba(130, 200, 235, 0.28)");

  ctx.fillStyle = glassGrad;
  ctx.fillRect(startX, -bridgeHalfHeight, span, bridgeHalfHeight * 2);

  // Glass border
  ctx.strokeStyle = "rgba(190, 235, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(startX, -bridgeHalfHeight, span, bridgeHalfHeight * 2);

  // Draw each stress line along the bridge
  for (let i = 0; i < bridge.stressLines.length; i++) {
    const line = bridge.stressLines[i];
    const lineX = startX + span * line.t;
    drawStressLine(ctx, lineX, bridgeHalfHeight, line);
  }

  ctx.restore();
}

/**
 * Calculate the shortest angular distance between two angles in degrees (0 to 180).
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function getAngleDifference(a, b) {
  let diff = Math.abs((a % 360) - (b % 360));
  if (diff > 180) {
    diff = 360 - diff;
  }
  return diff;
}

/**
 * Update how visible each hidden stress line is based on current filter angles.
 * Different filter angles reveal different portions of the hidden stress lines.
 * @param {object} bridge
 * @param {Array} stations
 */
function updateBridgeVisibility(bridge, stations) {
  const stA = stations[bridge.stationAIndex];
  const stB = stations[bridge.stationBIndex];
  if (!stA || !stB) return;

  for (let i = 0; i < bridge.stressLines.length; i++) {
    const line = bridge.stressLines[i];
    if (line.revealed) {
      line.visibility = 1.0;
      continue;
    }

    const diffA = getAngleDifference(stA.angle, line.targetA);
    const diffB = getAngleDifference(stB.angle, line.targetB);

    // Combine both filter alignments into a 0..1 closeness score
    const scoreA = Math.max(0, 1 - diffA / 60);
    const scoreB = Math.max(0, 1 - diffB / 60);
    const combined = (scoreA + scoreB) / 2;

    line.visibility = 0.12 + combined * 0.8;
  }
}

/**
 * Detect when both filters match a stress line's target angles within tolerance.
 * @param {object} bridge
 * @param {Array} stations
 * @param {number} tolerance - Allowed angle error in degrees
 * @param {number} dt - Frame delta time in seconds
 * @returns {number} Number of stress lines newly revealed this frame
 */
function checkStressLineAlignment(bridge, stations, tolerance, dt) {
  const stA = stations[bridge.stationAIndex];
  const stB = stations[bridge.stationBIndex];
  if (!stA || !stB) return 0;

  let newlyRevealed = 0;

  for (let i = 0; i < bridge.stressLines.length; i++) {
    const line = bridge.stressLines[i];

    if (line.justRevealedTimer > 0) {
      line.justRevealedTimer = Math.max(0, line.justRevealedTimer - dt);
    }

    if (line.revealed) continue;
    if (stA.disabled || stB.disabled) continue;

    const diffA = getAngleDifference(stA.angle, line.targetA);
    const diffB = getAngleDifference(stB.angle, line.targetB);

    if (diffA <= tolerance && diffB <= tolerance) {
      line.revealed = true;
      line.visibility = 1.0;
      line.justRevealedTimer = 0.8;
      newlyRevealed++;
    }
  }

  return newlyRevealed;
}

/**
 * Count how many stress lines are revealed vs total across all bridges.
 * @param {Array} bridges
 * @returns {{ revealed: number, total: number }}
 */
function getStressLineProgress(bridges) {
  let revealed = 0;
  let total = 0;

  for (let i = 0; i < bridges.length; i++) {
    const lines = bridges[i].stressLines;
    total += lines.length;
    for (let j = 0; j < lines.length; j++) {
      if (lines[j].revealed) {
        revealed++;
      }
    }
  }

  return { revealed: revealed, total: total };
}

/**
 * Draw a single stress line inside the glass bridge.
 */
function drawStressLine(ctx, x, halfHeight, line) {
  ctx.save();

  if (line.revealed) {
    ctx.strokeStyle = "#5ef2d6";
    ctx.lineWidth = 3.5;
    ctx.shadowColor = "#5ef2d6";
    ctx.shadowBlur = line.justRevealedTimer > 0 ? 18 : 8;
  } else {
    const alpha = Math.max(0.12, line.visibility);
    ctx.strokeStyle = "rgba(255, 200, 110, " + alpha.toFixed(2) + ")";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
  }

  // Zig-zag optical stress fracture pattern
  ctx.beginPath();
  ctx.moveTo(x - 4, -halfHeight + 4);
  ctx.lineTo(x + 5, -halfHeight * 0.3);
  ctx.lineTo(x - 5, halfHeight * 0.3);
  ctx.lineTo(x + 4, halfHeight - 4);
  ctx.stroke();

  // Visible success ring effect when newly revealed
  if (line.justRevealedTimer > 0) {
    const progress = 1 - line.justRevealedTimer / 0.8;
    const ringRadius = 10 + progress * 26;
    ctx.strokeStyle = "rgba(94, 242, 214, " + (1 - progress).toFixed(2) + ")";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, 0, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Calculate the shortest angular distance between two angles in degrees (0 to 180).
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function getAngleDifference(a, b) {
  let diff = Math.abs((a % 360) - (b % 360));
  if (diff > 180) {
    diff = 360 - diff;
  }
  return diff;
}

/**
 * Update how visible each hidden stress line is based on current filter angles.
 * Different filter angles reveal different portions of the hidden stress lines.
 * @param {object} bridge
 * @param {Array} stations
 */
function updateBridgeVisibility(bridge, stations) {
  const stA = stations[bridge.stationAIndex];
  const stB = stations[bridge.stationBIndex];
  if (!stA || !stB) return;

  for (let i = 0; i < bridge.stressLines.length; i++) {
    const line = bridge.stressLines[i];
    if (line.revealed) {
      line.visibility = 1.0;
      continue;
    }

    const diffA = getAngleDifference(stA.angle, line.targetA);
    const diffB = getAngleDifference(stB.angle, line.targetB);

    // Combine both filter alignments into a 0..1 closeness score
    const scoreA = Math.max(0, 1 - diffA / 60);
    const scoreB = Math.max(0, 1 - diffB / 60);
    const combined = (scoreA + scoreB) / 2;

    line.visibility = 0.12 + combined * 0.8;
  }
}

/**
 * Detect when both filters match a stress line's target angles within tolerance.
 * @param {object} bridge
 * @param {Array} stations
 * @param {number} tolerance - Allowed angle error in degrees
 * @param {number} dt - Frame delta time in seconds
 * @returns {number} Number of stress lines newly revealed this frame
 */
function checkStressLineAlignment(bridge, stations, tolerance, dt) {
  const stA = stations[bridge.stationAIndex];
  const stB = stations[bridge.stationBIndex];
  if (!stA || !stB) return 0;

  let newlyRevealed = 0;

  for (let i = 0; i < bridge.stressLines.length; i++) {
    const line = bridge.stressLines[i];

    if (line.justRevealedTimer > 0) {
      line.justRevealedTimer = Math.max(0, line.justRevealedTimer - dt);
    }

    if (line.revealed) continue;
    if (stA.disabled || stB.disabled) continue;

    const diffA = getAngleDifference(stA.angle, line.targetA);
    const diffB = getAngleDifference(stB.angle, line.targetB);

    if (diffA <= tolerance && diffB <= tolerance) {
      line.revealed = true;
      line.visibility = 1.0;
      line.justRevealedTimer = 0.8;
      newlyRevealed++;
    }
  }

  return newlyRevealed;
}

/**
 * Count how many stress lines are revealed vs total across all bridges.
 * @param {Array} bridges
 * @returns {{ revealed: number, total: number }}
 */
function getStressLineProgress(bridges) {
  let revealed = 0;
  let total = 0;

  for (let i = 0; i < bridges.length; i++) {
    const lines = bridges[i].stressLines;
    total += lines.length;
    for (let j = 0; j < lines.length; j++) {
      if (lines[j].revealed) {
        revealed++;
      }
    }
  }

  return { revealed: revealed, total: total };
}
