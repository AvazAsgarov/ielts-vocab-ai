// Gemini API & Google Cloud TTS Configuration

const STORAGE_KEY_API_KEY = 'ielts_app_gemini_api_key';
const STORAGE_KEY_MODEL = 'ielts_app_gemini_model';
const STORAGE_KEY_TTS_API_KEY = 'ielts_app_tts_api_key';

// Read API keys from environment variables (.env)
export const DEFAULT_API_KEY = import.meta.env?.VITE_GEMINI_API_KEY || '';
export const DEFAULT_TTS_API_KEY = import.meta.env?.VITE_TTS_API_KEY || '';

// Available Gemini models for Vision & Text tasks
export const AVAILABLE_MODELS = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Recommended - Ultra Fast & Precise)' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Fast Vision)' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Standard)' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Deep Reasoning)' },
];

export const getApiKey = () => {
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY_API_KEY);
    if (saved && saved.trim()) return saved.trim();
  }
  return import.meta.env?.VITE_GEMINI_API_KEY || DEFAULT_API_KEY || '';
};

export const setApiKey = (key) => {
  if (typeof localStorage !== 'undefined') {
    if (key && key.trim()) {
      localStorage.setItem(STORAGE_KEY_API_KEY, key.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_API_KEY);
    }
  }
};

export const getTtsApiKey = () => {
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY_TTS_API_KEY);
    if (saved && saved.trim()) return saved.trim();
  }
  return import.meta.env?.VITE_TTS_API_KEY || DEFAULT_TTS_API_KEY || '';
};

export const setTtsApiKey = (key) => {
  if (typeof localStorage !== 'undefined') {
    if (key && key.trim()) {
      localStorage.setItem(STORAGE_KEY_TTS_API_KEY, key.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_TTS_API_KEY);
    }
  }
};

export const getSelectedModel = () => {
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem(STORAGE_KEY_MODEL) || 'gemini-2.5-flash';
  }
  return 'gemini-2.5-flash';
};

export const setSelectedModel = (modelId) => {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_MODEL, modelId);
  }
};
