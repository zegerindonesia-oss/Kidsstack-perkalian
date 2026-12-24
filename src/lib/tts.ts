export type TtsStatus = 'idle' | 'loading' | 'playing';

const audioUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let activeStatusCb: ((status: TtsStatus) => void) | null = null;

export function stopFlashcardSpeech(): void {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (activeStatusCb) {
    activeStatusCb('idle');
    activeStatusCb = null;
  }
}

function playFallbackSpeech(statement: string, question: string, onStatus: (s: TtsStatus) => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStatus('idle');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(`${statement}. ... ${question}`);
  utter.lang = 'id-ID';
  utter.rate = 0.9;
  utter.pitch = 1.05;

  const voices = window.speechSynthesis.getVoices();
  const bestId = voices.find((v) => v.lang.toLowerCase().startsWith('id') && /google|gadis|female|natural/i.test(v.name))
    ?? voices.find((v) => v.lang.toLowerCase().startsWith('id'));
  if (bestId) utter.voice = bestId;

  utter.onstart = () => onStatus('playing');
  utter.onend = () => {
    onStatus('idle');
    if (activeStatusCb === onStatus) activeStatusCb = null;
  };
  utter.onerror = () => {
    onStatus('idle');
    if (activeStatusCb === onStatus) activeStatusCb = null;
  };

  onStatus('playing');
  window.speechSynthesis.speak(utter);
}

export async function speakFlashcard(
  statement: string,
  question: string,
  onStatus: (status: TtsStatus) => void
): Promise<void> {
  stopFlashcardSpeech();
  activeStatusCb = onStatus;

  const cacheKey = `${statement.trim()}|${question.trim()}`;
  const cachedUrl = audioUrlCache.get(cacheKey);

  const playUrl = (url: string) => {
    const audio = new Audio(url);
    activeAudio = audio;
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      onStatus('idle');
      if (activeStatusCb === onStatus) activeStatusCb = null;
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      playFallbackSpeech(statement, question, onStatus);
    };
    onStatus('playing');
    audio.play().catch(() => {
      playFallbackSpeech(statement, question, onStatus);
    });
  };

  if (cachedUrl) {
    playUrl(cachedUrl);
    return;
  }

  onStatus('loading');
  const controller = new AbortController();
  activeAbort = controller;

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statement, question }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('audio')) {
      throw new Error('Invalid audio response');
    }

    const blob = await res.blob();
    if (controller.signal.aborted) return;

    const url = URL.createObjectURL(blob);
    audioUrlCache.set(cacheKey, url);
    activeAbort = null;
    playUrl(url);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    activeAbort = null;
    playFallbackSpeech(statement, question, onStatus);
  }
}
