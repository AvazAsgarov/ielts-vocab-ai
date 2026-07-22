import React, { useState } from 'react';
import { Sparkles, FileText, Loader2, Award, Lightbulb, Volume2, Copy, Check, Zap } from 'lucide-react';
import { evaluateSentenceWithAI, evaluateAllSentencesBatchWithAI } from '../services/geminiService';
import { soundService } from '../services/soundService';

export default function SentenceBuilder({ gameResults, onFinishSentenceStage }) {
  const { matchedPairsOutput } = gameResults;

  // Sentences map: { [wordId]: "Student sentence text" }
  const [sentences, setSentences] = useState({});

  // AI Feedback map: { [wordId]: { bandScore, feedback, improvedSentence, loading } }
  const [aiFeedback, setAiFeedback] = useState({});
  const [isBatchAnalyzing, setIsBatchAnalyzing] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const handleSentenceChange = (wordId, text) => {
    setSentences((prev) => ({ ...prev, [wordId]: text }));
  };

  const handleCheckSentenceWithAI = async (wordId, word, definition) => {
    const userText = sentences[wordId];
    if (!userText || !userText.trim()) return;

    setAiFeedback((prev) => ({
      ...prev,
      [wordId]: { ...prev[wordId], loading: true },
    }));

    const cleanDef = definition.replace(/^[A-Z]\)\s*/, '');
    const result = await evaluateSentenceWithAI(word, cleanDef, userText);

    setAiFeedback((prev) => ({
      ...prev,
      [wordId]: {
        loading: false,
        bandScore: result?.bandScore || 'Band 7.5',
        feedback: result?.feedback || 'Good vocabulary context!',
        improvedSentence: result?.improvedSentence || '',
      },
    }));
  };

  const handleBatchAnalyzeAll = async () => {
    const itemsToEvaluate = matchedPairsOutput.map((item) => ({
      wordId: item.wordId,
      word: item.word,
      definition: item.definition.replace(/^[A-Z]\)\s*/, ''),
      sentence: sentences[item.wordId] || '',
    })).filter((i) => i.sentence && i.sentence.trim());

    if (itemsToEvaluate.length === 0) return;

    setIsBatchAnalyzing(true);

    const batchResults = await evaluateAllSentencesBatchWithAI(itemsToEvaluate);

    const updatedFeedback = { ...aiFeedback };
    Object.keys(batchResults).forEach((wId) => {
      const itemRes = batchResults[wId];
      updatedFeedback[wId] = {
        loading: false,
        bandScore: itemRes.bandScore || 'Band 7.5',
        feedback: itemRes.feedback || 'Good grammar usage.',
        improvedSentence: itemRes.improvedSentence || '',
      };
    });

    setAiFeedback(updatedFeedback);
    setIsBatchAnalyzing(false);
  };

  const handleKeyDown = (e, wordId, word, definition) => {
    if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault();
      handleCheckSentenceWithAI(wordId, word, definition);
    }
  };

  const handleCopySuggestion = (wordId, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(wordId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleApplySuggestion = (wordId, text) => {
    setSentences((prev) => ({ ...prev, [wordId]: text }));
  };

  const handleComplete = () => {
    const compiledSentences = matchedPairsOutput.map((pair) => ({
      wordId: pair.wordId,
      word: pair.word,
      sentence: sentences[pair.wordId] || '',
      aiEvaluation: aiFeedback[pair.wordId] || null,
    }));

    onFinishSentenceStage({
      sentences: compiledSentences,
    });
  };

  const completedCount = Object.values(sentences).filter((s) => s && s.trim()).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-sky-600 to-indigo-700 rounded-3xl p-5 sm:p-6 text-white shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-sky-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
            <span>Stage 2: Sentence Usage</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">Write IELTS Practice Sentences</h2>
          <p className="text-xs text-sky-100 max-w-xl">
            Type your sentence then press <kbd className="bg-white/20 px-1.5 py-0.5 rounded font-mono text-[11px]">Shift + Enter</kbd> or click <strong>AI Band Rating</strong>.
          </p>
        </div>

        {/* Batch Analyze Button (Updated label: Batch AI Analyze) */}
        <button
          onClick={handleBatchAnalyzeAll}
          disabled={completedCount === 0 || isBatchAnalyzing}
          className={`flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl font-extrabold text-xs sm:text-sm shadow-md transition-all shrink-0 ${
            completedCount > 0 && !isBatchAnalyzing
              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 hover:scale-105 active:scale-95'
              : 'bg-white/20 text-white/50 cursor-not-allowed'
          }`}
        >
          {isBatchAnalyzing ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
          ) : (
            <Sparkles className="w-4 h-4 text-slate-950" />
          )}
          <span>{isBatchAnalyzing ? 'Analyzing...' : 'Batch AI Analyze'}</span>
        </button>
      </div>

      {/* Sentence Input Cards */}
      <div className="space-y-4">
        {matchedPairsOutput.map((item, idx) => {
          const feedback = aiFeedback[item.wordId];
          const hasSentence = sentences[item.wordId] && sentences[item.wordId].trim().length > 0;
          const cleanDefinition = item.definition.replace(/^[A-Z]\)\s*/, '');
          const isEvaluatingThisCard = feedback?.loading || isBatchAnalyzing;

          return (
            <div
              key={item.wordId}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-3 transition-all hover:border-sky-300 relative overflow-hidden"
            >
              {/* Word & Definition Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="w-6 h-6 bg-sky-100 text-sky-700 rounded-lg text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-extrabold text-sm sm:text-base text-slate-800">{item.word}</span>
                    <button
                      onClick={() => soundService.speakWord(item.word)}
                      className="text-slate-400 hover:text-sky-600 p-1 rounded-lg"
                      title="Listen British Pronunciation"
                    >
                      <Volume2 className="w-4 h-4 text-sky-600" />
                    </button>
                  </div>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-medium break-words">
                    {cleanDefinition}
                  </span>
                </div>

                {/* AI Check Button */}
                <button
                  onClick={() => handleCheckSentenceWithAI(item.wordId, item.word, cleanDefinition)}
                  disabled={!hasSentence || feedback?.loading}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    hasSentence
                      ? 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 hover:scale-105'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {feedback?.loading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  )}
                  <span>{feedback?.loading ? 'Analyzing...' : 'AI Band Rating'}</span>
                </button>
              </div>

              {/* Text Input with AI Radar Scanner Overlay */}
              <div className="relative rounded-xl overflow-hidden">
                <textarea
                  rows={2}
                  placeholder={`Write a custom sentence using "${item.word}"... (Press Shift+Enter to AI Check)`}
                  value={sentences[item.wordId] || ''}
                  onChange={(e) => handleSentenceChange(item.wordId, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, item.wordId, item.word, cleanDefinition)}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-500 rounded-xl p-3 text-xs sm:text-sm text-slate-800 placeholder-slate-400 resize-none font-medium transition-all"
                />

                {isEvaluatingThisCard && (
                  <div className="absolute inset-0 bg-sky-500/10 pointer-events-none overflow-hidden rounded-xl">
                    <div className="w-full h-full bg-gradient-to-r from-transparent via-sky-400/40 to-transparent animate-shimmer-sweep" />
                  </div>
                )}
              </div>

              {/* AI Feedback Box */}
              {feedback && !feedback.loading && (
                <div className="bg-gradient-to-r from-sky-50 to-indigo-50 border border-sky-200/80 rounded-xl p-3.5 space-y-2.5 text-xs animate-pop-stamp">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex items-center space-x-1.5 text-sky-900 font-bold bg-white/80 px-2.5 py-1 rounded-lg border border-sky-200 shadow-2xs">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span>{feedback.bandScore}</span>
                    </div>
                    <span className="text-[11px] text-sky-700 font-semibold">{feedback.feedback}</span>
                  </div>

                  {feedback.improvedSentence && (
                    <div className="bg-white/90 p-3 rounded-xl border border-sky-100 text-slate-700 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 flex items-center space-x-1">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                          <span>Band 8.5+ Suggestion:</span>
                        </span>
                        
                        <div className="flex items-center space-x-1.5">
                          <button
                            onClick={() => handleCopySuggestion(item.wordId, feedback.improvedSentence)}
                            className="flex items-center space-x-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[11px] font-semibold transition-colors"
                            title="Copy Suggestion"
                          >
                            {copiedId === item.wordId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedId === item.wordId ? 'Copied' : 'Copy'}</span>
                          </button>

                          <button
                            onClick={() => handleApplySuggestion(item.wordId, feedback.improvedSentence)}
                            className="flex items-center space-x-1 px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-md text-[11px] font-bold shadow-2xs transition-all hover:scale-105 active:scale-95"
                            title="Replace sentence with suggestion"
                          >
                            <Zap className="w-3 h-3 text-amber-300 animate-pulse" />
                            <span>Apply</span>
                          </button>
                        </div>
                      </div>

                      <p className="italic text-slate-800 font-medium">"{feedback.improvedSentence}"</p>
                    </div>
                  )}
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Bottom Action Bar */}
      <div className="sticky bottom-6 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-slate-500 font-medium">
          Sentences Completed: <strong>{completedCount}</strong> / {matchedPairsOutput.length}
        </div>

        <button
          onClick={handleComplete}
          className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-2.5 sm:py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-sky-600/20 transition-all hover:scale-105 active:scale-95"
        >
          <FileText className="w-4 h-4" />
          <span>Export Teacher Homework</span>
        </button>
      </div>

    </div>
  );
}
