import { useEffect, useRef, useState } from "react";

// Procedurally-synthesised ambient soundscape for the voyage (no audio files).
// A filtered-noise "sea/wind" bed + a soft 3-note pad whose key shifts by region.
// Starts only on a user gesture (toggle), so it's autoplay-policy safe.

const REGION_TONE: Record<string, { root: number; third: number }> = {
  East_Blue: { root: 196.0, third: 4 },   // G — bright, major
  Grand_Line: { root: 220.0, third: 4 },  // A — major
  Sky: { root: 293.66, third: 4 },        // D5 — airy major
  Calm_Belt: { root: 146.83, third: 3 },  // D — low minor (eerie)
  New_World: { root: 174.61, third: 3 },  // F — minor (dramatic)
  Other: { root: 220.0, third: 4 },
};

type Nodes = {
  ctx: AudioContext;
  master: GainNode;
  oscs: OscillatorNode[];
};

export function useVoyageAudio() {
  const [playing, setPlaying] = useState(false);
  const ref = useRef<Nodes | null>(null);
  const sfxRef = useRef<AudioContext | null>(null);

  function sfxCtx(): AudioContext | null {
    if (ref.current) return ref.current.ctx;
    if (sfxRef.current) return sfxRef.current;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    sfxRef.current = new AC();
    return sfxRef.current;
  }

  /** One-shot cannon boom (procedural noise burst + low thump). */
  function boom() {
    const ctx = sfxCtx(); if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
    lp.frequency.setValueAtTime(1800, now); lp.frequency.exponentialRampToValueAtTime(160, now + 0.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.5, now + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    src.connect(lp); lp.connect(g); g.connect(ctx.destination);
    src.start(now); src.stop(now + 0.5);
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(130, now); o.frequency.exponentialRampToValueAtTime(38, now + 0.3);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.55, now); og.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    o.connect(og); og.connect(ctx.destination); o.start(now); o.stop(now + 0.4);
  }

  function ensure(): Nodes | null {
    if (ref.current) return ref.current;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // sea / wind: looping noise -> lowpass with a slow swell LFO
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf; noise.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = "lowpass"; nf.frequency.value = 600;
    const ng = ctx.createGain(); ng.gain.value = 0.12;
    noise.connect(nf); nf.connect(ng); ng.connect(master);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.12;
    const lfoG = ctx.createGain(); lfoG.gain.value = 280;
    lfo.connect(lfoG); lfoG.connect(nf.frequency);

    // pad: 3 detuned sine oscillators + slow tremolo
    const oscs = [0, 1, 2].map(() => { const o = ctx.createOscillator(); o.type = "sine"; o.detune.value = Math.random() * 8 - 4; return o; });
    const padG = ctx.createGain(); padG.gain.value = 0.05;
    oscs.forEach((o) => o.connect(padG)); padG.connect(master);
    const trem = ctx.createOscillator(); trem.frequency.value = 0.16;
    const tremG = ctx.createGain(); tremG.gain.value = 0.025;
    trem.connect(tremG); tremG.connect(padG.gain);

    noise.start(); lfo.start(); trem.start(); oscs.forEach((o) => o.start());
    ref.current = { ctx, master, oscs };
    return ref.current;
  }

  function setRegion(region: string) {
    const a = ref.current; if (!a) return;
    const t = REGION_TONE[region] || REGION_TONE.Other;
    const now = a.ctx.currentTime;
    const intervals = [0, t.third, 7]; // root, third (maj/min), fifth
    a.oscs.forEach((o, i) => {
      const f = t.root * Math.pow(2, intervals[i] / 12);
      o.frequency.cancelScheduledValues(now);
      o.frequency.setTargetAtTime(f, now, 0.8);
    });
  }

  function toggle(region?: string) {
    const a = ensure(); if (!a) return;
    if (a.ctx.state === "suspended") a.ctx.resume();
    const now = a.ctx.currentTime;
    if (!playing) {
      if (region) setRegion(region);
      a.master.gain.cancelScheduledValues(now);
      a.master.gain.setTargetAtTime(0.16, now, 0.8);
      setPlaying(true);
    } else {
      a.master.gain.cancelScheduledValues(now);
      a.master.gain.setTargetAtTime(0.0001, now, 0.4);
      setPlaying(false);
    }
  }

  useEffect(() => () => {
    try { ref.current?.ctx.close(); } catch { /* ignore */ }
    try { sfxRef.current?.close(); } catch { /* ignore */ }
  }, []);
  return { playing, toggle, setRegion, boom };
}
