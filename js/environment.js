/* ==========================================================================
   Cuckoo Polariscope - Clockmaker Attic Environment
   Draws the wooden attic, rafters, window, wall clocks, and pendulums.
   ========================================================================== */

/**
 * Draw the entire clockmaker attic background.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 * @param {number} time - Elapsed time in seconds for animations.
 */
function drawAtticBackground(ctx, width, height, time) {
  drawAtticWallsAndRoof(ctx, width, height);
  drawAtticWindow(ctx, width / 2, 115, 58);
  drawWallClock(ctx, 155, 130, 44, time, 1.0);
  drawWallClock(ctx, width - 155, 130, 44, time, -0.7);
  drawDecorativePendulum(ctx, 80, 180, 120, time, 0.0);
  drawDecorativePendulum(ctx, width - 80, 180, 120, time, 1.5);
  drawWoodenPlatforms(ctx, width, height);
}

/**
 * Draw warm attic wall gradient and diagonal wooden roof beams.
 */
function drawAtticWallsAndRoof(ctx, width, height) {
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, "#231712");
  bgGrad.addColorStop(0.6, "#342218");
  bgGrad.addColorStop(1, "#1e130e");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle vertical wood plank lines
  ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
  ctx.lineWidth = 2;
  for (let x = 60; x < width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Diagonal attic roof rafters
  ctx.fillStyle = "#4a2e1d";
  ctx.strokeStyle = "#2b190e";
  ctx.lineWidth = 3;

  // Left rafter
  ctx.beginPath();
  ctx.moveTo(0, 190);
  ctx.lineTo(width / 2, 0);
  ctx.lineTo(width / 2, 28);
  ctx.lineTo(0, 222);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right rafter
  ctx.beginPath();
  ctx.moveTo(width, 190);
  ctx.lineTo(width / 2, 0);
  ctx.lineTo(width / 2, 28);
  ctx.lineTo(width, 222);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/**
 * Draw a round attic window with soft light glow.
 */
function drawAtticWindow(ctx, x, y, radius) {
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 8, x, y, radius * 1.9);
  glow.addColorStop(0, "rgba(255, 225, 165, 0.28)");
  glow.addColorStop(1, "rgba(255, 225, 165, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2a3b4c";
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#5c3a21";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Window crossbars
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - radius, y);
  ctx.lineTo(x + radius, y);
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x, y + radius);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a decorative wall clock with rotating hands.
 */
function drawWallClock(ctx, x, y, radius, time, speedMultiplier) {
  ctx.save();
  ctx.translate(x, y);

  // Outer brass rim
  ctx.fillStyle = "#b8863b";
  ctx.beginPath();
  ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
  ctx.fill();

  // Clock face
  ctx.fillStyle = "#f4e7cf";
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Hour tick marks
  ctx.strokeStyle = "#3b2618";
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * (radius - 8), Math.sin(angle) * (radius - 8));
    ctx.lineTo(Math.cos(angle) * (radius - 2), Math.sin(angle) * (radius - 2));
    ctx.stroke();
  }

  // Minute hand
  const minAngle = time * 0.6 * speedMultiplier;
  ctx.strokeStyle = "#2b1a10";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minAngle) * (radius - 10), Math.sin(minAngle) * (radius - 10));
  ctx.stroke();

  // Hour hand
  const hourAngle = time * 0.12 * speedMultiplier;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hourAngle) * (radius - 18), Math.sin(hourAngle) * (radius - 18));
  ctx.stroke();

  // Center pin
  ctx.fillStyle = "#b8863b";
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draw a decorative swinging pendulum on the attic wall.
 */
function drawDecorativePendulum(ctx, anchorX, anchorY, length, time, phaseOffset) {
  const swingAngle = Math.sin(time * 2.2 + phaseOffset) * 0.25;
  const bobX = anchorX + Math.sin(swingAngle) * length;
  const bobY = anchorY + Math.cos(swingAngle) * length;

  ctx.save();
  ctx.strokeStyle = "#8d6b43";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();

  ctx.fillStyle = "#d4a24c";
  ctx.beginPath();
  ctx.arc(bobX, bobY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#6e4c1e";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw wooden workbench platforms at the bottom of the attic.
 */
function drawWoodenPlatforms(ctx, width, height) {
  const floorY = height - 64;

  // Main workbench floor
  ctx.fillStyle = "#5b3922";
  ctx.fillRect(0, floorY, width, 64);

  // Top highlight edge
  ctx.fillStyle = "#7a4e30";
  ctx.fillRect(0, floorY, width, 8);

  // Support legs / beams
  ctx.fillStyle = "#3f2515";
  ctx.fillRect(80, floorY + 8, 24, 56);
  ctx.fillRect(width - 104, floorY + 8, 24, 56);
  ctx.fillRect(width / 2 - 12, floorY + 8, 24, 56);
}
