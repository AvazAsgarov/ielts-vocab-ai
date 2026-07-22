import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, XCircle, ArrowRight, RotateCcw, Check, Trophy } from 'lucide-react';
import { soundService } from '../services/soundService';

export default function MatchingGame({ worksheetData, onGameCompleted }) {
  const { title, words, definitions, correctPairs, enrichments } = worksheetData;

  // Bi-directional selection states: User can select a Word FIRST or a Definition FIRST!
  const [selectedWordId, setSelectedWordId] = useState(null);
  const [selectedDefLetter, setSelectedDefLetter] = useState(null);

  // User matches map: { [wordId]: defLetter }
  const [matches, setMatches] = useState({});

  // Game state: 'playing' | 'submitted'
  const [gameState, setGameState] = useState('playing');

  // Results calculation: { score, total, percentage, mistakes }
  const [results, setResults] = useState(null);

  // Animated Percentage State for Victory Gauge
  const [animatedScore, setAnimatedScore] = useState(0);

  // --- Bi-Directional Click Handlers ---

  const createPairing = (wordId, defLetter) => {
    const updated = { ...matches };
    // Remove any previous match using this definition letter or word ID
    Object.keys(updated).forEach((wId) => {
      if (updated[wId] === defLetter) {
        delete updated[wId];
      }
    });

    updated[wordId] = defLetter;
    setMatches(updated);
    setSelectedWordId(null);
    setSelectedDefLetter(null);
    soundService.playMatchSound();
  };

  const handleSelectWord = (wordId) => {
    if (gameState === 'submitted') return;
    soundService.initAudio();

    // If a definition was selected first, complete the pair!
    if (selectedDefLetter) {
      createPairing(wordId, selectedDefLetter);
    } else if (selectedWordId === wordId) {
      // Toggle unselect
      setSelectedWordId(null);
    } else {
      // Select this word first
      setSelectedWordId(wordId);
      setSelectedDefLetter(null);
    }
  };

  const handleSelectDefinition = (defLetter) => {
    if (gameState === 'submitted') return;
    soundService.initAudio();

    // If a word was selected first, complete the pair!
    if (selectedWordId) {
      createPairing(selectedWordId, defLetter);
    } else if (selectedDefLetter === defLetter) {
      // Toggle unselect
      setSelectedDefLetter(null);
    } else {
      // Select this definition first
      setSelectedDefLetter(defLetter);
      setSelectedWordId(null);
    }
  };

  // --- Drag & Drop Handlers (Bi-Directional) ---

  const handleDragStartWord = (e, wordId) => {
    if (gameState === 'submitted') return;
    e.dataTransfer.setData('type', 'word');
    e.dataTransfer.setData('id', String(wordId));
  };

  const handleDragStartDef = (e, defLetter) => {
    if (gameState === 'submitted') return;
    e.dataTransfer.setData('type', 'def');
    e.dataTransfer.setData('letter', defLetter);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDropOnDef = (e, defLetter) => {
    e.preventDefault();
    if (gameState === 'submitted') return;
    const type = e.dataTransfer.getData('type');
    if (type === 'word') {
      const wordIdStr = e.dataTransfer.getData('id');
      if (wordIdStr) {
        createPairing(Number(wordIdStr), defLetter);
      }
    }
  };

  const handleDropOnWord = (e, wordId) => {
    e.preventDefault();
    if (gameState === 'submitted') return;
    const type = e.dataTransfer.getData('type');
    if (type === 'def') {
      const defLetter = e.dataTransfer.getData('letter');
      if (defLetter) {
        createPairing(wordId, defLetter);
      }
    }
  };

  const handleUnmatch = (wordId, e) => {
    e.stopPropagation();
    if (gameState === 'submitted') return;
    const updated = { ...matches };
    delete updated[wordId];
    setMatches(updated);
  };

  // --- Submission Logic ---

  const handleSubmitAnswers = () => {
    let correctCount = 0;
    const total = words.length;
    const mistakeList = [];
    const matchedPairsOutput = [];

    words.forEach((wordObj) => {
      const userDefLetter = matches[wordObj.id];
      const correctDefLetter = correctPairs[wordObj.id] || correctPairs[String(wordObj.id)];
      const defObj = definitions.find((d) => d.letter === userDefLetter);
      const correctDefObj = definitions.find((d) => d.letter === correctDefLetter);

      const isCorrect = userDefLetter && correctDefLetter && userDefLetter.toUpperCase() === correctDefLetter.toUpperCase();

      if (isCorrect) {
        correctCount += 1;
      } else {
        mistakeList.push({
          word: wordObj.text,
          defLetter: correctDefLetter,
          definition: correctDefObj ? correctDefObj.text : 'Unknown definition',
          userMatchedLetter: userDefLetter || 'None',
          gameTitle: title,
          synonyms: enrichments?.[wordObj.text]?.synonyms || [],
          collocations: enrichments?.[wordObj.text]?.collocations || [],
          aiExample: enrichments?.[wordObj.text]?.aiExample || null,
        });
      }

      matchedPairsOutput.push({
        wordId: wordObj.id,
        word: wordObj.text,
        defLetter: userDefLetter || '?',
        definition: defObj ? defObj.text : 'Not matched',
        isCorrect,
        correctDefLetter,
        correctDefinition: correctDefObj ? correctDefObj.text : '',
      });
    });

    const percentage = Math.round((correctCount / total) * 100);
    const resultObj = {
      score: correctCount,
      total,
      percentage,
      mistakes: mistakeList,
      matchedPairsOutput,
    };

    setResults(resultObj);
    setGameState('submitted');

    // Score ring count up animation
    let count = 0;
    const interval = setInterval(() => {
      count += 2;
      if (count >= percentage) {
        setAnimatedScore(percentage);
        clearInterval(interval);
      } else {
        setAnimatedScore(count);
      }
    }, 15);

    if (percentage === 100) {
      soundService.playVictorySound();
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
      });
    } else if (percentage >= 70) {
      soundService.playMatchSound();
    } else {
      soundService.playMismatchSound();
    }
  };

  const handleResetGame = () => {
    setMatches({});
    setSelectedWordId(null);
    setSelectedDefLetter(null);
    setGameState('playing');
    setResults(null);
    setAnimatedScore(0);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">{title}</h2>
            <span className="bg-sky-100 text-sky-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-sky-200">
              {words.length} Items
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Bi-directional Matching: Click a <strong>word first</strong> OR a <strong>definition first</strong> to pair them!
          </p>
        </div>

        {/* Matches Counter & Action Button */}
        <div className="flex items-center space-x-3 w-full sm:w-auto shrink-0 justify-between">
          <div className="bg-slate-100 px-3.5 py-1.5 rounded-xl text-center">
            <div className="text-[10px] text-slate-500 font-bold uppercase">Matched</div>
            <div className="text-sm sm:text-base font-black text-sky-600">
              {Object.keys(matches).length} / {words.length}
            </div>
          </div>

          {gameState === 'playing' ? (
            <button
              onClick={handleSubmitAnswers}
              disabled={Object.keys(matches).length === 0}
              className={`flex-1 sm:flex-none flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm shadow-md transition-all ${
                Object.keys(matches).length > 0
                  ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-600/20 hover:scale-105 active:scale-95'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>Check Answers</span>
            </button>
          ) : (
            <button
              onClick={handleResetGame}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          )}
        </div>
      </div>

      {/* Victory & Animated Gauge Banner */}
      {gameState === 'submitted' && results && (
        <div
          className={`rounded-3xl p-5 sm:p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-5 transition-all animate-fade-in ${
            results.percentage >= 80
              ? 'bg-gradient-to-r from-emerald-500 via-teal-600 to-emerald-700'
              : results.percentage >= 50
              ? 'bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600'
              : 'bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600'
          }`}
        >
          <div className="flex items-center space-x-5">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-white/20"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-white transition-all duration-300"
                  strokeDasharray={`${animatedScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute font-black text-base sm:text-xl">{animatedScore}%</span>
            </div>

            <div>
              <div className="flex items-center space-x-2">
                {results.percentage >= 80 && <Trophy className="w-5 h-5 text-amber-300 animate-bounce" />}
                <h3 className="text-base sm:text-xl font-black">
                  {results.percentage === 100
                    ? 'Perfect Score! Outstanding Mastery!'
                    : results.percentage >= 80
                    ? 'Great Job! Almost Flawless!'
                    : 'Good Effort! Review your mistake flashcards.'}
                </h3>
              </div>
              <p className="text-xs text-white/90 mt-1">
                Correct: <strong>{results.score}</strong> / {results.total} | Added to Flashcards: <strong>{results.mistakes.length}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={() => onGameCompleted(results)}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white text-slate-900 font-extrabold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-md hover:bg-slate-50 transition-all hover:scale-105 active:scale-95 shrink-0"
          >
            <span>Proceed to Sentence Builder</span>
            <ArrowRight className="w-4 h-4 text-sky-600" />
          </button>
        </div>
      )}

      {/* Grid Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Left Column: Words */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs sm:text-sm text-slate-700 uppercase tracking-wider flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
              <span>IELTS Words</span>
            </h3>
            {selectedWordId ? (
              <span className="text-[11px] font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full animate-pulse">
                Click definition on right ➔
              </span>
            ) : selectedDefLetter ? (
              <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full animate-pulse">
                Select word to pair with ({selectedDefLetter}) ➔
              </span>
            ) : (
              <span className="text-[11px] text-slate-400">Click word or definition</span>
            )}
          </div>

          <div className="space-y-2">
            {words.map((w) => {
              const matchedDefLetter = matches[w.id];
              const isSelected = selectedWordId === w.id;

              let statusStyle = 'bg-white border-slate-200/80 hover:border-sky-300 text-slate-800 shadow-2xs';
              if (gameState === 'submitted' && results) {
                const pairRes = results.matchedPairsOutput.find((p) => p.wordId === w.id);
                if (pairRes?.isCorrect) {
                  statusStyle = 'bg-emerald-50/90 border-emerald-400 text-emerald-950 animate-glow-emerald';
                } else {
                  statusStyle = 'bg-rose-50/90 border-rose-400 text-rose-950 animate-shake';
                }
              } else if (isSelected) {
                statusStyle = 'bg-sky-50 border-2 border-sky-500 shadow-md scale-[1.01] text-sky-900';
              } else if (matchedDefLetter) {
                statusStyle = 'bg-slate-50/90 border-slate-300 text-slate-800';
              }

              return (
                <div
                  key={w.id}
                  draggable={gameState === 'playing'}
                  onDragStart={(e) => handleDragStartWord(e, w.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDropOnWord(e, w.id)}
                  onClick={() => handleSelectWord(w.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between space-x-2 select-none ${statusStyle}`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                    <span className="w-6 h-6 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold flex items-center justify-center shrink-0">
                      {w.id}
                    </span>
                    <span className="font-bold text-sm sm:text-base truncate">{w.text}</span>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        soundService.speakWord(w.text);
                      }}
                      className="p-1 text-slate-400 hover:text-sky-600 rounded-lg transition-colors shrink-0"
                      title="Listen British Pronunciation"
                    >
                      <Volume2 className="w-4 h-4 text-sky-600" />
                    </button>
                  </div>

                  {matchedDefLetter ? (
                    <div className="flex items-center space-x-1.5 shrink-0">
                      <span className="bg-sky-600 text-white font-black text-xs px-2 py-0.5 rounded-md shadow-2xs">
                        ➔ {matchedDefLetter}
                      </span>
                      {gameState === 'playing' && (
                        <button
                          onClick={(e) => handleUnmatch(w.id, e)}
                          className="text-slate-400 hover:text-rose-500 p-0.5 rounded-md"
                          title="Clear Match"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-300 font-medium shrink-0">Select</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Definitions */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs sm:text-sm text-slate-700 uppercase tracking-wider flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <span>Definitions</span>
            </h3>
            {selectedDefLetter ? (
              <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full animate-pulse">
                Active definition ({selectedDefLetter}) ➔
              </span>
            ) : (
              <span className="text-[11px] text-slate-400">Click definition or drag</span>
            )}
          </div>

          <div className="space-y-2">
            {definitions.map((d) => {
              const matchedWordId = Object.keys(matches).find((wId) => matches[wId] === d.letter);
              const matchedWordObj = words.find((w) => w.id === Number(matchedWordId));
              const isDefSelected = selectedDefLetter === d.letter;

              let defStyle = 'bg-white border-slate-200/80 hover:border-indigo-300 text-slate-800 shadow-2xs';
              if (isDefSelected) {
                defStyle = 'bg-indigo-50 border-2 border-indigo-500 shadow-md scale-[1.01] text-indigo-950';
              } else if (matchedWordId) {
                defStyle = 'bg-indigo-50/50 border-indigo-200 text-indigo-950';
              }

              return (
                <div
                  key={d.letter}
                  draggable={gameState === 'playing'}
                  onDragStart={(e) => handleDragStartDef(e, d.letter)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDropOnDef(e, d.letter)}
                  onClick={() => handleSelectDefinition(d.letter)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between space-x-2 select-none ${defStyle}`}
                >
                  <div className="flex items-start space-x-2.5 flex-1 min-w-0">
                    <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {d.letter}
                    </span>
                    <span className="text-xs sm:text-sm font-medium leading-relaxed break-words">{d.text}</span>
                  </div>

                  {matchedWordObj && (
                    <span className="bg-indigo-600 text-white font-bold text-xs px-2 py-0.5 rounded-md shrink-0 shadow-2xs truncate max-w-[100px]">
                      {matchedWordObj.text}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
