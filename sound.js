// AirPets sound architecture:
// Web Audio API creates all effects without external audio assets.
// Oscillator and noise sources share short attack/decay envelopes.
// Small sequenced notes create feedback for upgrades and rewards.
// Mute preferences persist separately from focus-based auto-muting.
// Temporary audio nodes disconnect after playback to avoid resource leaks.

"use strict";

const MUTED_KEY = "airpets_muted";
let ctx = null;

function ensureCtx() {
  try {
    if (!ctx || ctx.state === "closed") {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  } catch (e) {
    ctx = null;
  }
}

function disconnectLater(nodes, dur) {
  window.setTimeout(() => {
    nodes.forEach((node) => {
      try { node.disconnect(); } catch (e) {}
    });
  }, (dur + 0.1) * 1000);
}

function makeOsc(freq, gainVal, dur) {
  tone(freq, { gain: gainVal, dur });
}

// Schedule an oscillator pitch and volume envelope with optional sweep and delay.
function tone(freq, { type = "sine", gain = 0.1, dur = 0.15, attack = 0.008, release = 0.6, sweepTo = null, delay = 0 } = {}) {
  ensureCtx();
  if (!ctx || ctx.state === "closed") return;
  let oscillator;
  let envelope;
  try {
    const now = ctx.currentTime + delay;
    oscillator = ctx.createOscillator();
    envelope = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(1, freq), now);
    if (sweepTo !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), now + dur);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.linearRampToValueAtTime(Math.max(0.0001, gain), now + Math.min(attack, dur * 0.8));
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    oscillator.connect(envelope);
    envelope.connect(ctx.destination);
    oscillator.start(now);
    try { oscillator.stop(now + dur + 0.02); } catch (e) {}
    disconnectLater([oscillator, envelope], dur);
  } catch (e) {
    [oscillator, envelope].forEach((node) => {
      if (node) try { node.disconnect(); } catch (disconnectError) {}
    });
  }
}

// Generate filtered white noise with a short attack and exponential decay.
function noise({ gain = 0.15, dur = 0.15, lowpass = null } = {}) {
  ensureCtx();
  if (!ctx || ctx.state === "closed") return;
  let source;
  let filter;
  let envelope;
  try {
    const now = ctx.currentTime;
    const buffer = ctx.createBuffer(1, Math.max(1, Math.ceil(ctx.sampleRate * dur)), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.linearRampToValueAtTime(Math.max(0.0001, gain), now + Math.min(0.005, dur * 0.8));
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    if (lowpass !== null) {
      filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.max(1, lowpass), now);
      source.connect(filter);
      filter.connect(envelope);
    } else {
      source.connect(envelope);
    }
    envelope.connect(ctx.destination);
    source.start(now);
    try { source.stop(now + dur + 0.02); } catch (e) {}
    disconnectLater([source, filter, envelope].filter(Boolean), dur);
  } catch (e) {
    [source, filter, envelope].forEach((node) => {
      if (node) try { node.disconnect(); } catch (disconnectError) {}
    });
  }
}

function playNotes(frequencies, { type = "triangle", gain = 0.1, dur = 0.12, spacing = 0.1 } = {}) {
  frequencies.forEach((freq, index) => tone(freq, { type, gain, dur, delay: index * spacing }));
}

const SoundFX = {
  muted: false,
  userMuted: false,
  autoMuted: false,
  init() { let v; try { v = localStorage.getItem(MUTED_KEY); } catch (e) { v = null; } this.userMuted = v === "1"; this.updateMuteState(); },
  updateMuteState() { this.muted = this.userMuted || this.autoMuted; const btn = document.getElementById("sound-toggle-btn"); if (btn) { btn.innerHTML = window.GameSprites.getSVG(this.muted ? "sound_off" : "sound_on"); btn.setAttribute("aria-label", this.muted ? "Sound off" : "Sound on"); } },
  resume() { ensureCtx(); if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {}); },
  toggleMute() { this.userMuted = !this.userMuted; try { localStorage.setItem(MUTED_KEY, this.userMuted ? "1" : "0"); } catch (e) {} this.updateMuteState(); return this.muted; },
  // Play a soft two-note feed reward.
  playFeed() { if (this.muted) return; playNotes([523, 784], { gain: 0.08, dur: 0.12, spacing: 0.05 }); },
  // Play a bright four-note upgrade arpeggio.
  playUpgrade() { if (this.muted) return; playNotes([523, 659, 784, 1047], { gain: 0.08, dur: 0.1, spacing: 0.06 }); },
  // Play a quiet downward laser shot.
  playShoot() { if (this.muted) return; tone(880, { type: "square", gain: 0.08, dur: 0.06, sweepTo: 440 }); },
  // Combine filtered impact noise with a descending low tone.
  playHit() { if (this.muted) return; noise({ gain: 0.12, dur: 0.1, lowpass: 2000 }); tone(180, { type: "sine", gain: 0.15, dur: 0.12, sweepTo: 60 }); },
  // Play a crisp two-note pickup chime.
  playPickup() { if (this.muted) return; playNotes([988, 1319], { type: "square", gain: 0.09, dur: 0.07, spacing: 0.04 }); },
  // Combine low filtered thunder noise with a descending sawtooth.
  playThunder() { if (this.muted) return; noise({ gain: 0.2, dur: 0.5, lowpass: 400 }); tone(90, { type: "sawtooth", gain: 0.12, dur: 0.45, sweepTo: 30 }); },
  // Play a five-note victory fanfare.
  playWin() { if (this.muted) return; playNotes([523, 659, 784, 1047, 1319], { gain: 0.1, dur: 0.12, spacing: 0.1 }); },
  // Play a descending defeat motif.
  playLose() { if (this.muted) return; playNotes([440, 349, 262, 196], { type: "sine", gain: 0.1, dur: 0.15, spacing: 0.12 }); },
  // Play a sparkling six-note new-pet reveal.
  playNewPet() { if (this.muted) return; playNotes([523, 659, 784, 1047, 1319, 1568], { gain: 0.09, dur: 0.08, spacing: 0.07 }); },
  // Play a short three-note level-up triumph.
  playLevelUp() { if (this.muted) return; playNotes([784, 1047, 1319], { gain: 0.1, dur: 0.15, spacing: 0.15 }); },
  // Play a legendary fanfare with a sustained final sparkle.
  playLegendary() { if (this.muted) return; playNotes([523, 659, 784, 1047, 784, 1319], { gain: 0.12, dur: 0.15, spacing: 0.1 }); tone(1568, { gain: 0.12, dur: 0.4, delay: 0.6 }); },
  // Play a neutral duplicate-pet chime.
  playDuplicate() { if (this.muted) return; playNotes([440, 523], { type: "sine", gain: 0.07, dur: 0.1, spacing: 0.1 }); },
  // Play a short rising critical-hit accent.
  playCritical() { if (this.muted) return; tone(880, { type: "square", gain: 0.12, dur: 0.08, sweepTo: 1760 }); }
};

window.SoundFX = SoundFX;
window.SoundFX.init();

let windowFocused = document.hasFocus();

function updateFocusMute() {
  window.SoundFX.autoMuted = document.hidden || !windowFocused;
  window.SoundFX.updateMuteState();
}

document.addEventListener("visibilitychange", updateFocusMute);
window.addEventListener("blur", function () {
  windowFocused = false;
  updateFocusMute();
});
window.addEventListener("focus", function () {
  windowFocused = true;
  updateFocusMute();
});
