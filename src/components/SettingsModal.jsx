import React, { useState } from 'react';
import { Key, Volume2, Check, X, ShieldCheck, Loader2, Eye, EyeOff } from 'lucide-react';
import { getApiKey, setApiKey, getTtsApiKey, setTtsApiKey, getSelectedModel, setSelectedModel, AVAILABLE_MODELS } from '../config/apiConfig';

export default function SettingsModal({ onClose }) {
  const [apiKey, setKey] = useState(() => getApiKey());
  const [ttsApiKey, setTtsKey] = useState(() => getTtsApiKey());
  const [model, setModel] = useState(() => getSelectedModel());
  
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showTtsKey, setShowTtsKey] = useState(false);
  
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleSave = () => {
    setApiKey(apiKey);
    setTtsApiKey(ttsApiKey);
    setSelectedModel(model);
    onClose();
  };

  const handleTestKey = async () => {
    setIsTesting(true);
    setTestResult(null);

    const activeKey = apiKey || getApiKey();
    if (!activeKey) {
      setTestResult({ success: false, message: 'Please enter a valid Gemini API Key first.' });
      setIsTesting(false);
      return;
    }

    const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`;

    try {
      const response = await fetch(testUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Respond with "OK"' }] }],
        }),
      });

      if (response.ok) {
        setTestResult({ success: true, message: 'Gemini API Key connection successful!' });
      } else {
        const errText = await response.text();
        setTestResult({ success: false, message: `API Error (${response.status}): Key or model invalid.` });
      }
    } catch (e) {
      setTestResult({ success: false, message: 'Network error contacting Gemini API endpoint.' });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center font-bold">
              <Key className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">App Settings</h2>
              <p className="text-xs text-slate-500">Gemini Vision & Google Cloud TTS British Audio Config</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          
          {/* Gemini API Key Input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Gemini API Key (Vision OCR & Evaluation)
              </label>
              {apiKey && (
                <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-md font-bold">
                  Active Key Set
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type={showGeminiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Enter Gemini API Key..."
                className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-sky-500 rounded-xl pl-3.5 pr-10 py-2 text-xs sm:text-sm text-slate-800 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowGeminiKey(!showGeminiKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Google Cloud TTS API Key Input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1">
                <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                <span>Google Cloud Text-to-Speech API Key</span>
              </label>
              {ttsApiKey && (
                <span className="text-[10px] bg-sky-100 text-sky-700 px-2 py-0.5 rounded-md font-bold">
                  TTS Active
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type={showTtsKey ? 'text' : 'password'}
                value={ttsApiKey}
                onChange={(e) => setTtsKey(e.target.value)}
                placeholder="Enter Google Cloud TTS Key..."
                className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-sky-500 rounded-xl pl-3.5 pr-10 py-2 text-xs sm:text-sm text-slate-800 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowTtsKey(!showTtsKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                {showTtsKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Model Selector */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Gemini Vision Model Choice</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-sky-500 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-800 font-medium"
            >
              {AVAILABLE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Connection Test Button */}
          <div className="pt-2">
            <button
              onClick={handleTestKey}
              disabled={isTesting}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              {isTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
              <span>{isTesting ? 'Testing Connection...' : 'Test API Connection'}</span>
            </button>

            {testResult && (
              <div
                className={`mt-2.5 p-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 ${
                  testResult.success ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {testResult.success ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <X className="w-4 h-4 text-rose-600 shrink-0" />}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-xs text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20"
          >
            Save Settings
          </button>
        </div>

      </div>
    </div>
  );
}
