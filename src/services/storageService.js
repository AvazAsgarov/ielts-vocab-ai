/**
 * LocalStorage Database Service for History, Flashcards, Streak & XP Tracking.
 * Handles automatic background AI example sentence generation for mistake flashcards.
 */

import { generateAiExampleSentence } from './geminiService';

const STORAGE_KEYS = {
  HISTORY: 'ielts_app_history',
  FLASHCARDS: 'ielts_app_flashcards',
  STATS: 'ielts_app_user_stats',
};

/**
 * Retrieves past game sessions from LocalStorage.
 */
export const getHistory = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('[StorageService] Error reading history:', e);
    return [];
  }
};

/**
 * Saves a completed game session and updates user streak/XP stats.
 */
export const saveHistoryItem = (gameSession) => {
  try {
    const history = getHistory();
    const newItem = {
      id: 'game_' + Date.now(),
      createdAt: new Date().toISOString(),
      ...gameSession,
    };
    history.unshift(newItem);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));

    updateUserStats(gameSession.scorePercentage || 100, gameSession.totalQuestions || 20);
    return newItem;
  } catch (e) {
    console.error('[StorageService] Error saving history item:', e);
  }
};

/**
 * Retrieves the current mistake flashcards deck.
 */
export const getFlashcards = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FLASHCARDS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('[StorageService] Error reading flashcards:', e);
    return [];
  }
};

/**
 * Saves mistake words to the flashcards deck.
 * Automatically triggers background AI example sentence generation for words lacking a unique sentence.
 */
export const saveMistakeFlashcards = (mistakeItems) => {
  try {
    const flashcards = getFlashcards();

    mistakeItems.forEach((item) => {
      const existingIdx = flashcards.findIndex(f => f.word.toLowerCase() === item.word.toLowerCase());
      const cleanDef = item.definition ? item.definition.replace(/^[A-Z]\)\s*/, '') : '';
      
      const cardData = {
        id: existingIdx >= 0 ? flashcards[existingIdx].id : 'card_' + Math.random().toString(36).substr(2, 9),
        word: item.word,
        definition: cleanDef,
        defLetter: item.defLetter || '',
        gameTitle: item.gameTitle || 'Matching Game',
        difficulty: 'hard',
        synonyms: item.synonyms || [],
        collocations: item.collocations || [],
        aiExample: item.aiExample || `Using "${item.word}" in formal contexts requires precise lexical placement.`,
        userSentence: item.userSentence || '',
        dateAdded: new Date().toISOString(),
      };

      if (existingIdx >= 0) {
        flashcards[existingIdx] = { ...flashcards[existingIdx], ...cardData };
      } else {
        flashcards.unshift(cardData);
      }

      // If no custom AI example was provided, trigger background AI generation
      if (!item.aiExample) {
        triggerBackgroundExampleGeneration(cardData.id, item.word, cleanDef);
      }
    });

    localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(flashcards));
  } catch (e) {
    console.error('[StorageService] Error saving mistake flashcards:', e);
  }
};

/**
 * Asynchronously generates a contextual AI sentence in the background and updates the saved flashcard.
 */
async function triggerBackgroundExampleGeneration(cardId, word, definition) {
  try {
    const generatedSentence = await generateAiExampleSentence(word, definition);
    if (generatedSentence) {
      const flashcards = getFlashcards();
      const idx = flashcards.findIndex(f => f.id === cardId);
      if (idx >= 0) {
        flashcards[idx].aiExample = generatedSentence;
        localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(flashcards));
      }
    }
  } catch (err) {
    console.warn('[Background AI Sentence Generation Failed]:', err);
  }
}

/**
 * Updates difficulty rating (hard/good/mastered) for a flashcard.
 */
export const updateFlashcardDifficulty = (cardId, difficulty) => {
  try {
    const flashcards = getFlashcards();
    const idx = flashcards.findIndex(f => f.id === cardId);
    if (idx >= 0) {
      flashcards[idx].difficulty = difficulty;
      localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(flashcards));
    }
  } catch (e) {
    console.error('[StorageService] Error updating flashcard difficulty:', e);
  }
};

/**
 * Deletes a flashcard from the deck.
 */
export const deleteFlashcard = (cardId) => {
  try {
    const flashcards = getFlashcards().filter(f => f.id !== cardId);
    localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(flashcards));
  } catch (e) {
    console.error('[StorageService] Error deleting flashcard:', e);
  }
};

// --- User Stats & Streak Tracking ---

export const getUserStats = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STATS);
    const defaultStats = {
      streak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      xp: 150,
      gamesCompleted: 0,
      totalMatches: 0,
    };
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(defaultStats));
      return defaultStats;
    }
    return JSON.parse(raw);
  } catch (e) {
    return { streak: 1, xp: 150, gamesCompleted: 0, totalMatches: 0, lastActiveDate: '' };
  }
};

export const updateUserStats = (scorePercent, matchCount) => {
  try {
    const stats = getUserStats();
    const todayStr = new Date().toISOString().split('T')[0];

    if (stats.lastActiveDate) {
      const lastDate = new Date(stats.lastActiveDate);
      const currentDate = new Date(todayStr);
      const diffTime = Math.abs(currentDate - lastDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        stats.streak += 1;
      } else if (diffDays > 1) {
        stats.streak = 1;
      }
    } else {
      stats.streak = 1;
    }

    stats.lastActiveDate = todayStr;
    stats.gamesCompleted = (stats.gamesCompleted || 0) + 1;
    stats.totalMatches = (stats.totalMatches || 0) + matchCount;

    const xpGained = matchCount * 10 + Math.round((scorePercent / 100) * 50);
    stats.xp = (stats.xp || 0) + xpGained;

    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    return stats;
  } catch (e) {
    console.error('[StorageService] Error updating user stats:', e);
  }
};
