import React from 'react';
import { HistoryEntry } from '../types/osi';

interface HistoryScreenProps {
  history: HistoryEntry[];
  showScanlines: boolean;
  onLoadTargets: (targets: string[]) => void;
  onClearHistory: () => void;
  onBack: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  history,
  showScanlines,
  onLoadTargets,
  onClearHistory,
  onBack,
}) => {
  return (
    <div
      className={`h-[100dvh] w-full bg-black text-[#00FF41] flex flex-col overflow-hidden ${
        showScanlines ? 'terminal-scanlines' : ''
      }`}
    >
      <header className="border-b border-[#00FF41]/30 bg-black px-3 sm:px-5 py-2 flex items-center justify-between gap-2 shrink-0 text-xs">
        <span className="font-bold tracking-wider truncate">
          &lt;OSI@SYSTEM:~&gt; RESEARCH HISTORY
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="px-2.5 py-1 border border-red-500/50 hover:bg-red-500/15 text-red-300 text-[11px] font-bold cursor-pointer"
            >
              CLEAR HISTORY
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="px-2.5 py-1 border border-[#00FF41] bg-[#00FF41]/15 hover:bg-[#00FF41] hover:text-black text-[11px] font-bold cursor-pointer"
          >
            BACK TO TERMINAL
          </button>
        </div>
      </header>

      <main className="flex-1 min-h-0 overflow-y-auto terminal-scrollbar p-3 sm:p-5">
        <div className="max-w-4xl mx-auto">
          {history.length === 0 ? (
            <div className="border border-[#00FF41]/30 bg-[#020502] p-5 text-xs">
              <p className="font-bold">[HISTORY EMPTY]</p>
              <p className="text-[#4ADE80]/75 mt-1">
                Completed Stage 1 (200 operations) and Stage 2 (100 operations) simulations will appear here.
              </p>
            </div>
          ) : (
            <div className="border border-[#00FF41]/30 divide-y divide-[#00FF41]/20 bg-black">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-[#00FF41]">
                      STAGE {entry.stage} · {entry.operationCount} OPS ·{' '}
                      <span className="tabular-nums text-[#86EFAC]">{entry.durationSec}s</span>
                    </div>
                    <div className="text-[#4ADE80]/85">
                      TARGETS: {entry.targets.map((t) => `@${t}`).join(', ')}
                    </div>
                    <div className="text-[11px] text-[#4ADE80]/60 tabular-nums">
                      {new Date(entry.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLoadTargets(entry.targets)}
                    className="px-3 py-1 border border-[#00FF41]/55 hover:bg-[#00FF41] hover:text-black text-[11px] font-bold cursor-pointer"
                  >
                    RELOAD TARGETS
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
