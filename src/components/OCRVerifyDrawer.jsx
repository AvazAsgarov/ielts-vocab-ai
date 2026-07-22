import React, { useState } from 'react';
import { CheckCircle, Edit3, Eye, Play, X, AlertTriangle } from 'lucide-react';

export default function OCRVerifyDrawer({ extractedData, imageBase64, onConfirm, onClose }) {
  const [data, setData] = useState(extractedData);
  const [showImagePreview, setShowImagePreview] = useState(true);

  const handleWordChange = (idx, newText) => {
    const updatedWords = [...data.words];
    updatedWords[idx] = { ...updatedWords[idx], text: newText };
    setData({ ...data, words: updatedWords });
  };

  const handleDefChange = (idx, newText) => {
    const updatedDefs = [...data.definitions];
    updatedDefs[idx] = { ...updatedDefs[idx], text: newText };
    setData({ ...data, definitions: updatedDefs });
  };

  const handleTitleChange = (newTitle) => {
    setData({ ...data, title: newTitle });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end transition-opacity animate-fade-in">
      <div className="bg-white w-full max-w-4xl h-full shadow-2xl flex flex-col justify-between overflow-hidden">
        
        {/* Drawer Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center font-bold">
              <CheckCircle className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Pre-Game OCR Verification</h2>
              <p className="text-xs text-slate-500">Review Gemini extracted text against your original image before playing.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body - Split View */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Worksheet Title Field */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Worksheet Header Title</label>
              <input
                type="text"
                value={data.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-sky-500 rounded-lg px-3 py-1.5 text-sm font-bold text-slate-800"
              />
            </div>
            {imageBase64 && (
              <button
                onClick={() => setShowImagePreview(!showImagePreview)}
                className="flex items-center space-x-1.5 text-xs font-semibold text-sky-600 bg-white border border-sky-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-sky-50"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showImagePreview ? 'Hide Screenshot' : 'Show Screenshot'}</span>
              </button>
            )}
          </div>

          {/* Screenshot Image Preview (Optional Toggle) */}
          {imageBase64 && showImagePreview && (
            <div className="bg-slate-900/5 p-3 rounded-2xl border border-slate-200 max-h-64 overflow-auto text-center">
              <img
                src={imageBase64}
                alt="Worksheet Source"
                className="max-h-60 mx-auto rounded-lg shadow-sm border border-slate-200 object-contain"
              />
            </div>
          )}

          {/* Parsed Vocabulary & Definitions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column: Numbered Words */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-800 flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                  <span>Extracted Words ({data.words.length})</span>
                </h3>
                <span className="text-[11px] text-slate-400">Click to edit</span>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {data.words.map((w, idx) => (
                  <div key={w.id} className="flex items-center space-x-2 bg-slate-50 border border-slate-200/80 p-2 rounded-xl">
                    <span className="w-6 h-6 bg-sky-100 text-sky-700 rounded-lg text-xs font-bold flex items-center justify-center shrink-0">
                      {w.id}
                    </span>
                    <input
                      type="text"
                      value={w.text}
                      onChange={(e) => handleWordChange(idx, e.target.value)}
                      className="flex-1 bg-white border border-slate-200 focus:border-sky-500 rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-800"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Lettered Definitions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-800 flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span>Extracted Definitions ({data.definitions.length})</span>
                </h3>
                <span className="text-[11px] text-slate-400">Click to edit</span>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {data.definitions.map((d, idx) => (
                  <div key={d.letter} className="flex items-start space-x-2 bg-slate-50 border border-slate-200/80 p-2 rounded-xl">
                    <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {d.letter}
                    </span>
                    <textarea
                      rows={2}
                      value={d.text}
                      onChange={(e) => handleDefChange(idx, e.target.value)}
                      className="flex-1 bg-white border border-slate-200 focus:border-sky-500 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-800 resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* Drawer Footer Actions */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>AI extracted {Object.keys(data.correctPairs).length} ground-truth matching pairs.</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 font-semibold text-sm text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(data, imageBase64)}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-md shadow-sky-600/20 transition-all hover:scale-105 active:scale-95"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Launch Matching Game</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
