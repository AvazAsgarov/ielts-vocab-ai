import React, { useState } from 'react';
import { Copy, Check, X, FileText } from 'lucide-react';
import { generatePlainTextHomework } from '../utils/exportFormatter';

export default function ExportModal({ gameTitle, matchedPairs, sentences, onClose }) {
  const [copied, setCopied] = useState(false);

  const plainText = generatePlainTextHomework(gameTitle, matchedPairs, sentences);

  const handleCopy = () => {
    navigator.clipboard.writeText(plainText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[85vh]">
        
        {/* Modal Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center font-bold">
              <FileText className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Teacher Homework Export</h2>
              <p className="text-xs text-slate-500">Copy formatted text to submit to your teacher.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content - Plain Text Box */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <pre className="bg-white border border-slate-200/80 rounded-2xl p-5 font-mono text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap select-all shadow-inner">
            {plainText}
          </pre>
        </div>

        {/* Modal Footer - Single Copy Button */}
        <div className="bg-white border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            {copied && (
              <span className="text-xs font-bold text-emerald-600 flex items-center space-x-1 animate-pulse">
                <Check className="w-4 h-4" />
                <span>Copied to Clipboard!</span>
              </span>
            )}
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm shadow-md shadow-sky-600/20 transition-all hover:scale-105 active:scale-95"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy All Text'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
