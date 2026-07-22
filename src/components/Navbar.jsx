import React, { useState } from 'react';
import { BookOpen, Flame, Award, Volume2, VolumeX, Settings, History, Layers, PlusCircle } from 'lucide-react';
import { soundService } from '../services/soundService';

export default function Navbar({ activeTab, setActiveTab, userStats, onOpenSettings }) {
  const [isMuted, setIsMuted] = useState(soundService.muted);

  const toggleMute = () => {
    soundService.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs px-3 sm:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        
        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-2.5 cursor-pointer shrink-0" onClick={() => setActiveTab('game')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/20 text-white font-bold text-lg">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-base sm:text-lg text-slate-800 tracking-tight">IELTS Vocab AI</span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium hidden sm:block">Matching & Homework Generator</p>
          </div>
        </div>

        {/* Center Navigation Tabs (Always Visible & Responsive) */}
        <nav className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/60">
          <button
            onClick={() => setActiveTab('game')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'game'
                ? 'bg-white text-sky-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span className="inline">New Game</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'history'
                ? 'bg-white text-sky-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <History className="w-4 h-4" />
            <span className="inline">History</span>
          </button>

          <button
            onClick={() => setActiveTab('flashcards')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'flashcards'
                ? 'bg-white text-sky-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="inline">Flashcards</span>
          </button>
        </nav>

        {/* Right Stats & Controls */}
        <div className="flex items-center space-x-2 shrink-0">
          
          {/* Streak Counter */}
          <div className="flex items-center space-x-1 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full text-amber-700 font-bold text-xs shadow-xs" title="Study Streak">
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-pulse" />
            <span>{userStats?.streak || 1}d</span>
          </div>

          {/* XP Counter */}
          <div className="hidden sm:flex items-center space-x-1 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-full text-sky-700 font-bold text-xs shadow-xs" title="Total XP Points">
            <Award className="w-3.5 h-3.5 text-sky-500" />
            <span>{userStats?.xp || 150} XP</span>
          </div>

          {/* Audio Mute/Unmute */}
          <button
            onClick={toggleMute}
            className="p-1.5 text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
          </button>

          {/* Settings Modal Button */}
          <button
            onClick={onOpenSettings}
            className="p-1.5 text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            title="Settings & API Keys"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
}
