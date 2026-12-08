// Offline audio: synthesize a short "Jingle Bells" loop into a WAV Blob URL.
// No network requests, so the single-file build stays fully self-contained.

const NOTE: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
};

// [note, beats] — quarter note = 1 beat
const MELODY: [string, number][] = [
  ['E4', 1], ['E4', 1], ['E4', 2],
  ['E4', 1], ['E4', 1], ['E4', 2],
  ['E4', 1], ['G4', 1], ['C4', 1], ['D4', 1],
  ['E4', 4],
  ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5],
  ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
  ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1],
  ['D4', 2], ['G4', 2],
];

const BASS: [string, number][] = [
  ['C4', 4], ['C4', 4], ['C4', 2], ['G4', 2],
  ['C4', 4], ['C4', 4], ['C4', 2], ['G4', 2],
];

const SAMPLE_RATE = 22050;
const BPM = 160;
const BEAT = 60 / BPM;

const renderTrack = (
  notes: [string, number][],
  gain: number,
  length: number
): Float32Array => {
  const out = new Float32Array(Math.ceil(length * SAMPLE_RATE));
  let cursor = 0;
  for (const [name, beats] of notes) {
    const freq = NOTE[name];
    const dur = beats * BEAT;
    const start = Math.floor(cursor * SAMPLE_RATE);
    const samples = Math.floor(dur * SAMPLE_RATE);
    for (let i = 0; i < samples && start + i < out.length; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.exp(-t * 3.2) * Math.min(1, i / 80);
      const wave =
        Math.sin(2 * Math.PI * freq * t) +
        0.45 * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.2 * Math.sin(2 * Math.PI * freq * 3 * t);
      out[start + i] += wave * env * gain;
    }
    cursor += dur;
  }
  return out;
};

let cachedUrl: string | null = null;

export const createJingleBellsUrl = (): string => {
  if (cachedUrl) return cachedUrl;

  const totalBeats = MELODY.reduce((sum, [, b]) => sum + b, 0);
  const length = totalBeats * BEAT;

  const lead = renderTrack(MELODY, 0.32, length);
  const bass = renderTrack(BASS, 0.16, length);

  const pcm = new Float32Array(lead.length);
  for (let i = 0; i < pcm.length; i++) {
    pcm[i] = Math.max(-1, Math.min(1, lead[i] + bass[i]));
  }

  const buffer = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, 'RIFF');
  view.setUint32(4, 36 + pcm.length * 2, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) {
    view.setInt16(44 + i * 2, Math.round(pcm[i] * 32767), true);
  }

  cachedUrl = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  return cachedUrl;
};
