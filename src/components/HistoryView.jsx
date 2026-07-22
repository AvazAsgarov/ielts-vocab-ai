import React, { useState } from 'react';
import { History, Play, FileText, Calendar, Trash2 } from 'lucide-react';
import { getHistory } from '../services/storageService';

export default function HistoryView({ onReplayGame, onOpenExportModal }) {
  const [historyItems, setHistoryItems] = useState(() => getHistory());

  const handleDelete = (id, e) => {
    e.stopPropagation();
    const filtered = historyItems.filter((item) => item.id !== id);
    setHistoryItems(filtered);
    localStorage.setItem('ielts_app_history', JSON.stringify(filtered));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center font-bold shrink-0">
            <History className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Game History & Archive</h2>
            <p className="text-xs text-slate-500">
              Review completed vocabulary sets, replay games, or re-export homework files.
            </p>
          </div>
        </div>

        <span className="bg-slate-100 text-slate-700 text-xs font-extrabold px-3 py-1 rounded-full border border-slate-200 shrink-0">
          {historyItems.length} Sessions Saved
        </span>
      </div>

      {/* History Items List */}
      {historyItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 text-center space-y-3">
          <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
            <History className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-800">No Past Games Saved Yet</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Paste a worksheet screenshot to start tracking your IELTS progress.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {historyItems.map((item) => {
            const scorePct = item.scorePercentage || Math.round(((item.score || 18) / (item.totalQuestions || 20)) * 100);
            const dateStr = item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent';

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:border-sky-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm sm:text-base text-white shrink-0 ${
                      scorePct >= 90
                        ? 'bg-emerald-500'
                        : scorePct >= 70
                        ? 'bg-sky-500'
                        : 'bg-amber-500'
                    }`}
                  >
                    {scorePct}%
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-800 truncate">{item.gameTitle || 'Matching Game'}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{dateStr}</span>
                      </span>
                      <span>•</span>
                      <span>Score: {item.score || 18}/{item.totalQuestions || 20}</span>
                      <span>•</span>
                      <span>Sentences: {item.sentences?.length || 20}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto justify-end shrink-0">
                  {item.matchedPairsOutput && (
                    <button
                      onClick={() =>
                        onOpenExportModal({
                          title: item.gameTitle || 'Matching Game',
                          matchedPairs: item.matchedPairsOutput,
                          sentences: item.sentences || [],
                          scoreInfo: { percentage: scorePct },
                        })
                      }
                      className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-slate-500" />
                      <span>Re-Export</span>
                    </button>
                  )}

                  {item.worksheetData && (
                    <button
                      onClick={() => onReplayGame(item.worksheetData)}
                      className="flex items-center space-x-1 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs transition-all hover:scale-105"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Replay</span>
                    </button>
                  )}

                  <button
                    onClick={(e) => handleDelete(item.id, e)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Delete History Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
