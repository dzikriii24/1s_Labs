/**
 * Deterministic studio-quality SaaS BGM + UI SFX synthesizer.
 * Generates 44.1kHz 16-bit stereo WAV files with zero external downloads
 * and 100% royalty-free procedural synthesis.
 */
import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;
const BASE_DIR = path.resolve('public/assets/audio');
const SFX_DIR = path.join(BASE_DIR, 'sfx');
fs.mkdirSync(SFX_DIR, { recursive: true });

function writeWavStereo(filePath, left, right) {
  const numSamples = left.length;
  const buffer = Buffer.alloc(44 + numSamples * 4);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 4, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(2, 22); // Stereo
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 4, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buffer.writeInt16LE(Math.round(l * 32767), offset);
    buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  fs.writeFileSync(filePath, buffer);
  console.log('Generated audio:', path.relative(process.cwd(), filePath));
}

function seededRand(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// 1. Minimalist Premium SaaS Ambient BGM (53s, 112 BPM)
function generateBgm() {
  const duration = 53.0;
  const total = Math.floor(SAMPLE_RATE * duration);
  const L = new Float32Array(total);
  const R = new Float32Array(total);

  const bpm = 112;
  const beatDur = 60 / bpm; // ~0.5357s
  const barDur = beatDur * 4; // ~2.1428s

  // Warm uplifting SaaS progression: Cmaj9 -> Am9 -> Fmaj9 -> G6/9 (2 bars each = 8 bars)
  const chords = [
    [48, 55, 60, 64, 67, 71, 74], // Cmaj9
    [45, 52, 57, 60, 64, 67, 71], // Am9
    [41, 48, 53, 57, 60, 64, 67], // Fmaj9
    [43, 50, 55, 59, 62, 64, 69], // G6/9
  ];

  const arpPatterns = [
    [60, 64, 67, 71, 74, 71, 67, 64],
    [57, 60, 64, 67, 71, 67, 64, 60],
    [53, 57, 60, 64, 67, 64, 60, 57],
    [55, 59, 62, 64, 69, 64, 62, 59],
  ];

  // Add warm chord pad + Rhodes electric piano attack + soft pulse
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const barIndex = Math.floor(t / barDur);
    const chordIdx = Math.floor(barIndex / 2) % chords.length;
    const chord = chords[chordIdx];
    const barPhase = (t % (barDur * 2)) / (barDur * 2);

    // Master envelope (smooth fade in, energy arc, calm resolve at 48-52s)
    const fadeIn = Math.min(1, t / 2.2);
    const fadeOut = t > 49.0 ? Math.max(0, 1 - (t - 49.0) / 3.2) : 1;
    const energy = t < 5 ? 0.62 : t < 9 ? 0.78 : t < 46 ? 1.0 : 0.74;
    const masterEnv = fadeIn * fadeOut * fadeOut * energy;

    // Warm pad (soft detuned sines with gentle stereo spread)
    let padL = 0;
    let padR = 0;
    const padAttack = Math.min(1, barPhase * 5.0);
    const padRelease = Math.min(1, (1 - barPhase) * 4.0);
    const padEnv = padAttack * padRelease;

    for (let n = 0; n < chord.length; n++) {
      const f = midiToFreq(chord[n]);
      const weight = n === 0 ? 0.24 : n <= 2 ? 0.14 : 0.085;
      const s1 = Math.sin(2 * Math.PI * f * t);
      const s2 = Math.sin(2 * Math.PI * (f * 1.0022) * t + n * 0.7);
      const s3 = Math.sin(2 * Math.PI * (f * 0.9978) * t + n * 1.3);
      const pan = n % 2 === 0 ? 0.62 : 0.38;
      padL += (s1 * 0.6 + s2 * 0.4) * weight * pan;
      padR += (s1 * 0.6 + s3 * 0.4) * weight * (1 - pan);
    }

    // Soft rhythmic pulse starting at t >= 5s (Scene 2 Brand Reveal onwards)
    let pulseL = 0;
    let pulseR = 0;
    if (t >= 4.8 && t < 47.5) {
      const stepDur = beatDur / 2; // 8th notes
      const stepIdx = Math.floor(t / stepDur);
      const stepT = t % stepDur;
      const arpNotes = arpPatterns[chordIdx];
      const note = arpNotes[stepIdx % arpNotes.length];
      const f = midiToFreq(note + 12);
      const pluckEnv = Math.exp(-stepT * 11.5) * Math.min(1, stepT / 0.008);
      const tone =
        Math.sin(2 * Math.PI * f * t) * 0.75 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.18 * Math.exp(-stepT * 20);
      const arpGain = t < 9.0 ? 0.055 : 0.095;
      const pan = 0.5 + 0.28 * Math.sin(stepIdx * 0.9);
      pulseL = tone * pluckEnv * arpGain * pan;
      pulseR = tone * pluckEnv * arpGain * (1 - pan);
    }

    // Subtle soft muted kick on beats 1 and 3 from t = 9s to 45.5s
    let kick = 0;
    if (t >= 9.0 && t < 45.5) {
      const halfBarT = t % (beatDur * 2);
      if (halfBarT < 0.22) {
        const pitch = 52 + 78 * Math.exp(-halfBarT * 32);
        const kEnv = Math.exp(-halfBarT * 14) * Math.min(1, halfBarT / 0.004);
        kick = Math.sin(2 * Math.PI * pitch * halfBarT) * kEnv * 0.13;
      }
    }

    L[i] = (padL * padEnv * 0.36 + pulseL + kick) * masterEnv;
    R[i] = (padR * padEnv * 0.36 + pulseR + kick) * masterEnv;
  }

  writeWavStereo(path.join(BASE_DIR, 'bgm-ambient-saas.wav'), L, R);
}

// 2. Soft Silky Air Whoosh (0.55s)
function generateWhoosh() {
  const dur = 0.55;
  const total = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(total);
  const R = new Float32Array(total);
  const rng = seededRand(101);
  let lpL = 0;
  let lpR = 0;

  for (let i = 0; i < total; i++) {
    const p = i / total;
    const env = Math.sin(Math.PI * p) ** 1.8;
    const cutoff = 0.02 + 0.14 * Math.sin(Math.PI * p);
    const nL = rng() * 2 - 1;
    const nR = rng() * 2 - 1;
    lpL += cutoff * (nL - lpL);
    lpR += cutoff * (nR - lpR);
    const sweepTone = Math.sin(2 * Math.PI * (160 + 260 * p) * (i / SAMPLE_RATE)) * 0.06;
    L[i] = (lpL * 0.34 + sweepTone) * env;
    R[i] = (lpR * 0.34 + sweepTone) * env;
  }
  writeWavStereo(path.join(SFX_DIR, 'whoosh-soft.wav'), L, R);
}

// 3. Crisp Muted UI Click (0.09s)
function generateClick() {
  const dur = 0.09;
  const total = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(total);
  const R = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 95) * Math.min(1, t / 0.0012);
    const body = Math.sin(2 * Math.PI * (1200 * Math.exp(-t * 25) + 420) * t);
    const crisp = Math.sin(2 * Math.PI * 2800 * t) * Math.exp(-t * 180) * 0.35;
    const v = (body * 0.45 + crisp) * env * 0.55;
    L[i] = v;
    R[i] = v;
  }
  writeWavStereo(path.join(SFX_DIR, 'click-ui.wav'), L, R);
}

// 4. Soft Glass Pop (0.18s)
function generatePop() {
  const dur = 0.18;
  const total = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(total);
  const R = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 26) * Math.min(1, t / 0.004);
    const freq = 340 + 460 * Math.min(1, t / 0.045);
    const v = (Math.sin(2 * Math.PI * freq * t) * 0.7 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.2) * env * 0.35;
    L[i] = v;
    R[i] = v;
  }
  writeWavStereo(path.join(SFX_DIR, 'pop-soft.wav'), L, R);
}

// 5. Crisp Switch Toggle (0.14s)
function generateToggle() {
  const dur = 0.14;
  const total = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(total);
  const R = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const hit1 = Math.sin(2 * Math.PI * 640 * t) * Math.exp(-t * 65) * 0.4;
    const t2 = Math.max(0, t - 0.042);
    const hit2 = t >= 0.042 ? Math.sin(2 * Math.PI * 980 * t2) * Math.exp(-t2 * 52) * 0.52 : 0;
    const v = (hit1 + hit2) * 0.5;
    L[i] = v;
    R[i] = v;
  }
  writeWavStereo(path.join(SFX_DIR, 'toggle-on.wav'), L, R);
}

// 6. Crystalline Brand Reveal Shimmer (1.8s)
function generateBrandReveal() {
  const dur = 1.8;
  const total = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(total);
  const R = new Float32Array(total);
  const notes = [60, 67, 71, 74, 79]; // Cmaj9 sparkle
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.22) * Math.exp(-Math.max(0, t - 0.15) * 2.1);
    const sub = Math.sin(2 * Math.PI * 65.4 * t) * Math.exp(-t * 2.6) * Math.min(1, t / 0.12) * 0.22;
    let l = sub;
    let r = sub;
    for (let k = 0; k < notes.length; k++) {
      const f = midiToFreq(notes[k]);
      const delay = k * 0.045;
      if (t >= delay) {
        const dt = t - delay;
        const nEnv = Math.min(1, dt / 0.04) * Math.exp(-dt * 2.4);
        const s = Math.sin(2 * Math.PI * f * dt) * nEnv * 0.11;
        l += s * (k % 2 === 0 ? 0.65 : 0.35);
        r += s * (k % 2 === 0 ? 0.35 : 0.65);
      }
    }
    L[i] = l * env + l * 0.5;
    R[i] = r * env + r * 0.5;
  }
  writeWavStereo(path.join(SFX_DIR, 'brand-reveal.wav'), L, R);
}

// 7. Clean Success Chime (0.65s)
function generateSuccessChime() {
  const dur = 0.65;
  const total = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(total);
  const R = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const n1 = Math.sin(2 * Math.PI * midiToFreq(72) * t) * Math.exp(-t * 9.0) * Math.min(1, t / 0.006);
    const t2 = Math.max(0, t - 0.085);
    const n2 = t >= 0.085
      ? (Math.sin(2 * Math.PI * midiToFreq(79) * t2) * 0.8 + Math.sin(2 * Math.PI * midiToFreq(86) * t2) * 0.25) *
        Math.exp(-t2 * 5.8) *
        Math.min(1, t2 / 0.008)
      : 0;
    L[i] = (n1 * 0.22 + n2 * 0.26);
    R[i] = (n1 * 0.2 + n2 * 0.28);
  }
  writeWavStereo(path.join(SFX_DIR, 'success-chime.wav'), L, R);
}

generateBgm();
generateWhoosh();
generateClick();
generatePop();
generateToggle();
generateBrandReveal();
generateSuccessChime();
