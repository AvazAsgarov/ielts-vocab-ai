// Web Audio API Sound Generator & Google Cloud Text-to-Speech (British English)

import { getTtsApiKey } from '../config/apiConfig';

class SoundService {
  constructor() {
    this.audioCtx = null;
    this.muted = false;
    this.audioCache = new Map(); // Cache audio base64 for fast playback
    this.currentAudio = null;
  }

  initAudio() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  playMatchSound() {
    if (this.muted) return;
    try {
      this.initAudio();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';

      // Chime notes: E5 (659.25 Hz) then B5 (987.77 Hz)
      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.1); // E5
      osc2.frequency.setValueAtTime(783.99, now + 0.05); // G5
      osc2.frequency.exponentialRampToValueAtTime(1046.5, now + 0.15); // C6

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc1.start(now);
      osc2.start(now + 0.05);
      osc1.stop(now + 0.3);
      osc2.stop(now + 0.3);
    } catch (e) {
      console.warn('Audio playback error', e);
    }
  }

  playMismatchSound() {
    if (this.muted) return;
    try {
      this.initAudio();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(120, now + 0.2);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch (e) {
      console.warn('Audio playback error', e);
    }
  }

  playVictorySound() {
    if (this.muted) return;
    try {
      this.initAudio();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.15, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.25);
      });
    } catch (e) {
      console.warn('Audio victory error', e);
    }
  }

  /**
   * High-quality British English pronunciation using Google Cloud Text-to-Speech API
   * Fallback to Web Speech Synthesis if API key fails or network is offline
   */
  async speakWord(text) {
    if (!text || !text.trim() || this.muted) return;

    const trimmedText = text.trim();

    // Stop any playing audio
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }

    // 1. Check memory cache first
    if (this.audioCache.has(trimmedText)) {
      const audioUrl = this.audioCache.get(trimmedText);
      this.currentAudio = new Audio(audioUrl);
      this.currentAudio.play().catch((e) => console.warn('Audio play error', e));
      return;
    }

    const ttsApiKey = getTtsApiKey();

    if (ttsApiKey) {
      try {
        const url = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${ttsApiKey}`;
        const payload = {
          input: { text: trimmedText },
          voice: {
            languageCode: 'en-GB',
            name: 'en-GB-Neural2-B', // High-fidelity British English male voice
            ssmlGender: 'MALE',
          },
          audioConfig: {
            audioEncoding: 'MP3',
            speakingRate: 0.9, // Clear pronunciation speed for IELTS
          },
        };

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.audioContent) {
            const audioUrl = `data:audio/mp3;base64,${data.audioContent}`;
            this.audioCache.set(trimmedText, audioUrl);
            this.currentAudio = new Audio(audioUrl);
            this.currentAudio.play().catch((e) => console.warn('Audio play error', e));
            return;
          }
        }
      } catch (err) {
        console.warn('Google Cloud TTS failed, falling back to browser speech synth:', err);
      }
    }

    // 2. Fallback to Browser Speech Synthesis with en-GB voice
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(trimmedText);
        utterance.rate = 0.9;
        utterance.lang = 'en-GB';

        // Select British voice if available in browser
        const voices = window.speechSynthesis.getVoices();
        const gbVoice = voices.find((v) => v.lang === 'en-GB' || v.lang.startsWith('en-GB'));
        if (gbVoice) {
          utterance.voice = gbVoice;
        }

        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.warn('Speech synthesis error', e);
      }
    }
  }
}

export const soundService = new SoundService();
