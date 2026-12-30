/* ==========================================================================
   Cuckoo Polariscope - Lightweight Web Audio Sound Effects
   ========================================================================== */

let audioCtx = null;

/**
 * Lazily initialize the Web Audio API context on first user interaction.
 */
function getAudioContext() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a simple tone with given frequency, duration, and waveform.
 */
function playTone(freq, duration, type, volume) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + duration);
}

/**
 * Pleasant chime when a stress line is revealed.
 */
function playMatchChime() {
  playTone(587.33, 0.16, "triangle", 0.14);
  setTimeout(function () {
    playTone(880, 0.24, "sine", 0.14);
  }, 70);
}

/**
 * Celebratory fanfare on victory.
 */
function playVictoryFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < notes.length; i++) {
    (function (idx) {
      setTimeout(function () {
        playTone(notes[idx], 0.22, "triangle", 0.14);
      }, idx * 90);
    })(i);
  }
}

/**
 * Descending tone on pressure overload game over.
 */
function playGameOverTone() {
  playTone(300, 0.25, "sawtooth", 0.1);
  setTimeout(function () {
    playTone(190, 0.35, "sawtooth", 0.1);
  }, 150);
}
