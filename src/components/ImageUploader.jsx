import React, { useState, useEffect } from 'react';
import { UploadCloud, Clipboard, AlertCircle, Loader2 } from 'lucide-react';
import { extractWorksheetFromImage } from '../services/geminiService';

export default function ImageUploader({ onWorksheetLoaded }) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Global Clipboard Ctrl+V Paste listener
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            processImageFile(blob);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const processImageFile = (file) => {
    setErrorMsg(null);
    if (!file || !file.type.startsWith('image/')) {
      setErrorMsg('Please paste or upload a valid worksheet screenshot image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result;
      processGeminiOCR(base64);
    };
    reader.readAsDataURL(file);
  };

  const processGeminiOCR = async (base64) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const extractedData = await extractWorksheetFromImage(base64);
      setIsLoading(false);
      if (onWorksheetLoaded) {
        onWorksheetLoaded(extractedData, base64);
      }
    } catch (err) {
      console.error(err);
      setIsLoading(false);
      setErrorMsg(err.message || 'Failed to process screenshot with Gemini AI.');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6">
      
      {/* Paste & Dropzone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`bg-white rounded-3xl border-2 border-dashed p-8 sm:p-14 text-center transition-all shadow-xs ${
          isDragOver
            ? 'border-sky-500 bg-sky-50/50 scale-[1.01]'
            : 'border-slate-300 hover:border-sky-400 bg-slate-50/30'
        }`}
      >
        {isLoading ? (
          <div className="py-12 space-y-4">
            <div className="w-16 h-16 bg-sky-100 text-sky-600 rounded-2xl flex items-center justify-center mx-auto animate-bounce">
              <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-800">Extracting Vocabulary with Gemini Vision AI...</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Parsing words, definitions, and calculating semantic ground-truth matching pairs.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6 py-4">
            
            <div className="w-20 h-20 bg-sky-100/80 text-sky-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
              <Clipboard className="w-10 h-10 text-sky-600 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
                Press <span className="bg-sky-100 text-sky-700 px-2.5 py-1 rounded-xl border border-sky-200 font-mono">Ctrl + V</span> to Paste Screenshot
              </h2>
              <p className="text-sm text-slate-500">
                or drag & drop your worksheet image file here, or click to upload
              </p>
            </div>

            <div>
              <label className="inline-flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-md shadow-sky-600/20 cursor-pointer transition-all hover:scale-105 active:scale-95">
                <UploadCloud className="w-5 h-5" />
                <span>Select Screenshot File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>

          </div>
        )}
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-start space-x-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold">Extraction Error:</span>
            <p className="text-rose-700">{errorMsg}</p>
          </div>
        </div>
      )}

    </div>
  );
}
