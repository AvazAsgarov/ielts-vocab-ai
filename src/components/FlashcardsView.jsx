import React, { useState, useEffect } from 'react';
import { Layers, Volume2, Sparkles, Check, ArrowRight, ArrowLeft, Trash2, Lightbulb } from 'lucide-react';
import { getFlashcards, updateFlashcardDifficulty, deleteFlashcard } from '../services/storageService';
import { soundService } from '../services/soundService';

export default function FlashcardsView() {
  const [cards, setCards] = useState(() => getFlashcards());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [filterDifficulty, setFilterDifficulty] = useState('all'); // 'all' | 'hard' | 'good' | 'mastered'

  const filteredCards = cards.filter((c) => {
    if (filterDifficulty === 'all') return true;
    return c.difficulty === filterDifficulty;
  });

  const currentCard = filteredCards[currentIndex];

  // Keyboard navigation listener (Arrow keys to navigate, Spacebar to flip)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (filteredCards.length === 0) return;
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, filteredCards.length]);

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(filteredCards.length - 1);
    }
  };

  const handleRate = (difficulty) => {
    if (!currentCard) return;
    updateFlashcardDifficulty(currentCard.id, difficulty);
    const updated = cards.map((c) => (c.id === currentCard.id ? { ...c, difficulty } : c));
    setCards(updated);
    soundService.playMatchSound();
    handleNext();
  };

  const handleDelete = () => {
    if (!currentCard) return;
    deleteFlashcard(currentCard.id);
    const updated = cards.filter((c) => c.id !== currentCard.id);
    setCards(updated);
    if (currentIndex >= updated.length) {
      setCurrentIndex(Math.max(0, updated.length - 1));
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center font-bold shrink-0">
            <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Mistake Words Flashcard Deck</h2>
            <p className="text-xs text-slate-500">
              3D flashcards automatically created for words you matched incorrectly.
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
          {['all', 'hard', 'good', 'mastered'].map((diff) => (
            <button
              key={diff}
              onClick={() => {
                setFilterDifficulty(diff);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                filterDifficulty === diff
                  ? 'bg-white text-indigo-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Main Flashcard Container */}
      {filteredCards.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 text-center space-y-3">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto">
            <Check className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-800">No Flashcards in this Category!</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Words matched incorrectly during quiz games automatically appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* Card Counter */}
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
            <span>
              Card {currentIndex + 1} of {filteredCards.length}
            </span>
            <span className="text-slate-400 font-medium">Click card or press Space to flip 🔄</span>
          </div>

          {/* 3D Flip Card */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="perspective-1000 w-full h-[340px] sm:h-[360px] cursor-pointer select-none"
          >
            <div
              className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              
              {/* FRONT SIDE OF CARD */}
              <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-white via-sky-50/30 to-blue-50/40 border-2 border-sky-200/80 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between items-center text-center">
                
                <div className="w-full flex items-center justify-between">
                  <span className="text-xs bg-sky-100 text-sky-700 px-2.5 py-0.5 rounded-full font-bold truncate max-w-[200px]">
                    {currentCard.gameTitle}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      soundService.speakWord(currentCard.word);
                    }}
                    className="p-2 bg-white text-sky-600 rounded-xl shadow-2xs hover:bg-sky-50 transition-colors"
                  >
                    <Volume2 className="w-5 h-5 text-sky-600" />
                  </button>
                </div>

                <div className="space-y-2.5 my-auto">
                  <h3 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight break-words">
                    {currentCard.word}
                  </h3>
                  <div className="inline-flex items-center space-x-1 text-xs text-sky-600 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>IELTS Vocabulary Item</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                  Tap to Reveal Definition & Usage ➔
                </div>

              </div>

              {/* BACK SIDE OF CARD */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white border-2 border-indigo-200 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-3">
                
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider truncate">
                    {currentCard.word} Definition
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete();
                    }}
                    className="text-slate-400 hover:text-rose-500 p-1 shrink-0"
                    title="Remove from Deck"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                  <p className="text-sm sm:text-base font-bold text-slate-800 leading-snug">
                    "{currentCard.definition.replace(/^[A-Z]\)\s*/, '')}"
                  </p>

                  {/* Synonyms */}
                  {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/60 text-xs space-y-1">
                      <div className="font-bold text-slate-700">Synonyms:</div>
                      <div className="flex flex-wrap gap-1">
                        {currentCard.synonyms.map((s, idx) => (
                          <span key={idx} className="bg-white border border-slate-200 text-sky-700 px-2 py-0.5 rounded-md font-semibold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contextual AI Example Usage (Static embedded sentence generated at mistake time) */}
                  <div className="bg-sky-50/70 p-2.5 rounded-xl border border-sky-100 text-xs space-y-1 text-slate-700">
                    <div className="font-bold text-sky-900 flex items-center space-x-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      <span>Example Usage:</span>
                    </div>
                    <p className="italic text-slate-800 font-medium leading-relaxed">
                      "{currentCard.aiExample || `Using "${currentCard.word}" in formal contexts requires precise lexical placement.`}"
                    </p>
                  </div>
                </div>

                {/* Rating Buttons */}
                <div className="pt-2 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                  <div className="text-[10px] text-slate-400 text-center font-bold uppercase mb-1.5">
                    How well do you know this word?
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                    <button
                      onClick={() => handleRate('hard')}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 py-1.5 rounded-xl text-xs font-bold transition-all"
                    >
                      🔴 Hard
                    </button>
                    <button
                      onClick={() => handleRate('good')}
                      className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 py-1.5 rounded-xl text-xs font-bold transition-all"
                    >
                      🟡 Good
                    </button>
                    <button
                      onClick={() => handleRate('mastered')}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 py-1.5 rounded-xl text-xs font-bold transition-all"
                    >
                      🟢 Mastered
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={handlePrev}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={handleNext}
              className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95"
            >
              <span>Next Card</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
