/* ==========================================================================
   Cuckoo Polariscope - Polariscope Stations & Rotating Cross-Filters
   ========================================================================== */

/**
 * Create a polariscope station object.
 * @param {number} id - Station number (1, 2, 3...)
 * @param {string} label - Display name
 * @param {number} x - Center X position
 * @param {number} y - Center Y position
 * @param {number} initialAngle - Starting filter angle in degrees (0-359)
 */
function createStation(id, label, x, y, initialAngle) {
  return {
    id: id,
    label: label,
    x: x,
    y: y,
    radius: 56,
    angle: initialAngle % 360,
    disabled: false,
    disabledTimer: 0
  };
}

/**
 * Draw a single polariscope station with its circular rotating cross-filter.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} station
 * @param {boolean} isSelected
 */
function drawPolariscopeStation(ctx, station, isSelected) {
  ctx.save();
  ctx.translate(station.x, station.y);

  // Wooden & brass pedestal stand
  ctx.fillStyle = "#4b2e1b";
  ctx.fillRect(-26, station.radius - 4, 52, 26);
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(-34, station.radius + 18, 68, 12);

  // Selection glow ring
  if (isSelected && !station.disabled) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, station.radius + 11, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer brass housing
  ctx.fillStyle = station.disabled ? "#5a4a42" : "#b8863b";
  ctx.beginPath();
  ctx.arc(0, 0, station.radius + 5, 0, Math.PI * 2);
  ctx.fill();

  // Inner glass lens background
  ctx.fillStyle = station.disabled ? "rgba(90, 60, 60, 0.7)" : "rgba(120, 195, 225, 0.25)";
  ctx.beginPath();
  ctx.arc(0, 0, station.radius, 0, Math.PI * 2);
  ctx.fill();

  // Rotating cross-filter lines
  ctx.save();
  const rad = (station.angle * Math.PI) / 180;
  ctx.rotate(rad);

  // Clip to lens circle
  ctx.beginPath();
  ctx.arc(0, 0, station.radius - 2, 0, Math.PI * 2);
  ctx.clip();

  // Parallel polarizing grid lines
  ctx.strokeStyle = station.disabled
    ? "rgba(200, 120, 120, 0.35)"
    : "rgba(210, 245, 255, 0.45)";
  ctx.lineWidth = 1.5;
  for (let offset = -station.radius; offset <= station.radius; offset += 10) {
    ctx.beginPath();
    ctx.moveTo(offset, -station.radius);
    ctx.lineTo(offset, station.radius);
    ctx.stroke();
  }

  // Primary cross-filter axis indicator
  ctx.strokeStyle = station.disabled ? "#ff7b7b" : "#ffe082";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -station.radius + 4);
  ctx.lineTo(0, station.radius - 4);
  ctx.stroke();

  // Pointer notch at top of filter
  ctx.fillStyle = "#ffca3a";
  ctx.beginPath();
  ctx.arc(0, -station.radius + 8, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Station label below pedestal
  ctx.fillStyle = "#f5e6cc";
  ctx.font = "bold 14px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(station.label, 0, station.radius + 48);

  // Current angle badge above station
  const displayAngle = Math.round(((station.angle % 360) + 360) % 360);
  ctx.fillStyle = station.disabled ? "#ff7b7b" : isSelected ? "#ffd166" : "#d8c3a5";
  ctx.font = "bold 15px Consolas, monospace";
  ctx.fillText(station.disabled ? "BLOCKED" : displayAngle + "°", 0, -station.radius - 18);

  ctx.restore();
}
