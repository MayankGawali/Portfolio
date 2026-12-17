'use client';

let sharedAudioCtx: AudioContext | null = null;

export type UiSoundKind = "click" | "toggle" | "nav" | "open";

export function playUiSound(kind: UiSoundKind = "click") {
  if (typeof window === "undefined") return;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new Ctor();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();

    const freqMap: Record<UiSoundKind, number> = {
      click: 520,
      toggle: 660,
      nav: 440,
      open: 590,
    };

    osc.type = "sine";
    osc.frequency.setValueAtTime(freqMap[kind], now);
    osc.frequency.exponentialRampToValueAtTime(freqMap[kind] * 1.18, now + 0.045);

    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Audio playback is strictly optional and silent if blocked
  }
}
