import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ImageUploader from './components/ImageUploader';
import OCRVerifyDrawer from './components/OCRVerifyDrawer';
import MatchingGame from './components/MatchingGame';
import SentenceBuilder from './components/SentenceBuilder';
import ExportModal from './components/ExportModal';
import HistoryView from './components/HistoryView';
import FlashcardsView from './components/FlashcardsView';
import SettingsModal from './components/SettingsModal';
import { getUserStats, getFlashcards, saveHistoryItem, saveMistakeFlashcards } from './services/storageService';

export default function App() {
  const [activeTab, setActiveTab] = useState('game'); // 'game' | 'history' | 'flashcards'
  const [gameStep, setGameStep] = useState('upload'); // 'upload' | 'matching' | 'sentences'
  
  const [userStats, setUserStats] = useState(() => getUserStats());
  const [flashcardsCount, setFlashcardsCount] = useState(() => getFlashcards().length);

  // Active Game State
  const [extractedData, setExtractedData] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [activeWorksheet, setActiveWorksheet] = useState(null);
  const [gameResults, setGameResults] = useState(null);

  // Modals & Drawers
  const [showVerifyDrawer, setShowVerifyDrawer] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [exportModalData, setExportModalData] = useState(null);

  useEffect(() => {
    // Keep flashcards count in sync
    setFlashcardsCount(getFlashcards().length);
  }, [activeTab, gameStep]);

  // Handle OCR Extracted Data -> Open Verification Drawer
  const handleOpenVerifyDrawer = (data, imageBase64) => {
    setExtractedData(data);
    setImagePreview(imageBase64);
    setShowVerifyDrawer(true);
  };

  // Launch Matching Game after Verification
  const handleStartMatchingGame = (worksheetObj, imageBase64 = null) => {
    setActiveWorksheet(worksheetObj);
    setImagePreview(imageBase64);
    setShowVerifyDrawer(false);
    setGameStep('matching');
  };

  // Handle Matching Game Completion -> Route to Sentence Stage & Save Mistakes to Flashcards
  const handleMatchingCompleted = (resultsObj) => {
    setGameResults(resultsObj);

    // Auto-save mistake words to flashcards deck
    if (resultsObj.mistakes && resultsObj.mistakes.length > 0) {
      saveMistakeFlashcards(resultsObj.mistakes);
      setFlashcardsCount(getFlashcards().length);
    }

    setGameStep('sentences');
  };

  // Handle Sentence Stage Finished -> Save History & Open Export Modal
  const handleFinishSentenceStage = ({ sentences }) => {
    const historyEntry = {
      gameTitle: activeWorksheet.title || 'Matching Game',
      score: gameResults.score,
      totalQuestions: gameResults.total,
      scorePercentage: gameResults.percentage,
      matchedPairsOutput: gameResults.matchedPairsOutput,
      sentences,
      worksheetData: activeWorksheet,
    };

    saveHistoryItem(historyEntry);
    setUserStats(getUserStats());

    setExportModalData({
      title: activeWorksheet.title || 'Matching Game',
      matchedPairs: gameResults.matchedPairsOutput,
      sentences,
      scoreInfo: {
        correct: gameResults.score,
        total: gameResults.total,
        percentage: gameResults.percentage,
      },
    });
  };

  // Replay game from History
  const handleReplayGame = (worksheetObj) => {
    setActiveWorksheet(worksheetObj);
    setActiveTab('game');
    setGameStep('matching');
  };

  const handleStartNewGame = () => {
    setActiveTab('game');
    setGameStep('upload');
    setActiveWorksheet(null);
    setGameResults(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-sky-100 selection:text-sky-800">
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'game') setGameStep('upload');
        }}
        userStats={userStats}
        onOpenSettings={() => setShowSettingsModal(true)}
        onStartNewGame={handleStartNewGame}
      />

      {/* Main Single-Column Body Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        
        {/* TAB 1: NEW WORKSHEET & MATCHING GAME */}
        {activeTab === 'game' && (
          <div>
            {gameStep === 'upload' && (
              <ImageUploader
                onWorksheetLoaded={(data) => handleStartMatchingGame(data)}
                onOpenVerifyDrawer={handleOpenVerifyDrawer}
              />
            )}

            {gameStep === 'matching' && activeWorksheet && (
              <MatchingGame
                worksheetData={activeWorksheet}
                onGameCompleted={handleMatchingCompleted}
              />
            )}

            {gameStep === 'sentences' && gameResults && (
              <SentenceBuilder
                gameResults={gameResults}
                onFinishSentenceStage={handleFinishSentenceStage}
              />
            )}
          </div>
        )}

        {/* TAB 2: HISTORY */}
        {activeTab === 'history' && (
          <HistoryView
            onReplayGame={handleReplayGame}
            onOpenExportModal={(data) => setExportModalData(data)}
          />
        )}

        {/* TAB 3: SMART FLASHCARDS */}
        {activeTab === 'flashcards' && <FlashcardsView />}

      </main>

      {/* MODAL 1: OCR Verification Drawer */}
      {showVerifyDrawer && extractedData && (
        <OCRVerifyDrawer
          extractedData={extractedData}
          imageBase64={imagePreview}
          onConfirm={(verifiedData, base64) => handleStartMatchingGame(verifiedData, base64)}
          onClose={() => setShowVerifyDrawer(false)}
        />
      )}

      {/* MODAL 2: Teacher Homework Export Modal */}
      {exportModalData && (
        <ExportModal
          gameTitle={exportModalData.title}
          matchedPairs={exportModalData.matchedPairs}
          sentences={exportModalData.sentences}
          scoreInfo={exportModalData.scoreInfo}
          onClose={() => setExportModalData(null)}
        />
      )}

      {/* MODAL 3: App Settings */}
      {showSettingsModal && (
        <SettingsModal onClose={() => setShowSettingsModal(false)} />
      )}

    </div>
  );
}
