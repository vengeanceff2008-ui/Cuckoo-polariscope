/* ==========================================================================
   Cuckoo Polariscope - HUD & Central Pressure Gauge
   ========================================================================== */

/**
 * Draw the central brass pressure gauge at the top-center of the screen.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - Center X
 * @param {number} y - Center Y
 * @param {number} pressure - Current pressure (0..100)
 * @param {number} maxPressure - Maximum pressure (100)
 * @param {number} redline - Critical redline threshold (e.g., 85)
 */
function drawPressureGauge(ctx, x, y, pressure, maxPressure, redline) {
  ctx.save();
  ctx.translate(x, y);

  const radius = 52;
  const ratio = Math.max(0, Math.min(1, pressure / maxPressure));

  // Brass casing
  ctx.fillStyle = "#4b2e1b";
  ctx.beginPath();
  ctx.arc(0, 0, radius + 6, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#c99642";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 6, Math.PI, 0);
  ctx.stroke();

  // Gauge dial face
  ctx.fillStyle = "#f5e6cc";
  ctx.beginPath();
  ctx.arc(0, 0, radius, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Safe (green), warning (amber), and redline zones
  const redStart = Math.PI + (redline / maxPressure) * Math.PI;
  ctx.lineWidth = 8;

  ctx.strokeStyle = "#4caf50";
  ctx.beginPath();
  ctx.arc(0, 0, radius - 8, Math.PI, Math.PI * 1.55);
  ctx.stroke();

  ctx.strokeStyle = "#f39c12";
  ctx.beginPath();
  ctx.arc(0, 0, radius - 8, Math.PI * 1.55, redStart);
  ctx.stroke();

  ctx.strokeStyle = "#e74c3c";
  ctx.beginPath();
  ctx.arc(0, 0, radius - 8, redStart, 0);
  ctx.stroke();

  // Needle
  const needleAngle = Math.PI + ratio * Math.PI;
  ctx.strokeStyle = "#2b190e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(needleAngle) * (radius - 12), Math.sin(needleAngle) * (radius - 12));
  ctx.stroke();

  // Center pivot
  ctx.fillStyle = "#b8863b";
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  // Label
  const isDanger = pressure >= redline - 15;
  ctx.fillStyle = isDanger ? "#ff7b7b" : "#f5e6cc";
  ctx.font = "bold 13px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PRESSURE: " + Math.round(pressure) + "% (MAX " + redline + "%)", 0, 20);

  ctx.restore();
}
