import type { TtsSpeed } from './storage';

const RATE_MAP: Record<TtsSpeed, number> = {
  slow: 0.78,
  normal: 0.96,
  fast: 1.18,
};

export function speakIndonesian(text: string, speed: TtsSpeed = 'normal') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = RATE_MAP[speed] ?? 0.96;
    utter.pitch = 1.05;
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
    if (idVoice) utter.voice = idVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // noop
  }
}
