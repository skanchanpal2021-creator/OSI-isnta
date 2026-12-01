import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import { CursorStyle, TargetItem, TerminalLine } from '../types/osi';

interface TerminalPanelProps {
  lines: TerminalLine[];
  targets: TargetItem[];
  selectedTarget: string | null;
  isRunning: boolean;
  activeStage: 1 | 2 | null;
  progressPercent: number;
  currentOpCount: number;
  totalOpCount: number;
  etaSeconds: number;
  stage1Completed: boolean;
  stage2Completed: boolean;
  autoScroll: boolean;
  showScanlines: boolean;
  cursorStyle: CursorStyle;
  onSelectTarget: (username: string) => void;
  onRemoveTarget: (username: string) => void;
  onExecuteCommand: (rawCmd: string) => void;
  onRunResearch: () => void;
  onStopSimulation: () => void;
  onClearTerminal: () => void;
  onResetSession: () => void;
  onOpenSettingsMenu: () => void;
  onOpenReport: () => void;
  onOpenHistory: () => void;
  onExportTxt: () => void;
  onCopyReport: () => void;
}

const ALL_COMMANDS = [
  '/help',
  '/status',
  '/clear',
  '/back',
  '/settings',
  '/troubleshoot',
  '/targets',
  '/research',
  '/extract all details',
  '/profile',
  '/bio',
  '/contacts',
  '/location',
  '/accounts',
  '/report',
  '/reset',
];

const TypedLineText: React.FC<{
  text: string;
  animate: boolean;
  className?: string;
}> = ({ text, animate, className }) => {
  const [visibleLen, setVisibleLen] = useState<number>(() =>
    animate ? Math.min(text.length, 2) : text.length
  );

  useEffect(() => {
    if (!animate) {
      setVisibleLen(text.length);
      return;
    }
    if (visibleLen >= text.length) return;

    const step = text.length > 90 ? 4 : text.length > 45 ? 3 : 2;
    const timer = window.setTimeout(() => {
      setVisibleLen((prev) => Math.min(text.length, prev + step));
    }, 16);

    return () => window.clearTimeout(timer);
  }, [animate, visibleLen, text.length]);

  return <span className={className}>{text.slice(0, visibleLen)}</span>;
};

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  lines,
  targets,
  selectedTarget,
  isRunning,
  activeStage,
  progressPercent,
  currentOpCount,
  totalOpCount,
  etaSeconds,
  stage1Completed,
  stage2Completed,
  autoScroll,
  showScanlines,
  cursorStyle,
  onSelectTarget,
  onRemoveTarget,
  onExecuteCommand,
  onRunResearch,
  onStopSimulation,
  onClearTerminal,
  onResetSession,
  onOpenSettingsMenu,
  onOpenReport,
  onOpenHistory,
  onExportTxt,
  onCopyReport,
}) => {
  const [commandInput, setCommandInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [userScrolledUp, setUserScrolledUp] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll when new lines arrive unless user manually scrolled up
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !autoScroll || userScrolledUp) return;
    el.scrollTop = el.scrollHeight;
  }, [lines.length, autoScroll, userScrolledUp]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setUserScrolledUp(distanceFromBottom > 40);
  };

  const jumpToBottom = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    setUserScrolledUp(false);
  };

  const autocompleteSuggestion = useMemo(() => {
    const lower = commandInput.trim().toLowerCase();
    if (!lower || !lower.startsWith('/')) return null;
    const found = ALL_COMMANDS.find((c) => c.startsWith(lower) && c !== lower);
    return found || null;
  }, [commandInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commandInput.trim();
    if (!trimmed) return;
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryIdx(-1);
    onExecuteCommand(trimmed);
    setCommandInput('');
    setUserScrolledUp(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(cmdHistory.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setCommandInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setCommandInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setCommandInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (autocompleteSuggestion) {
        setCommandInput(autocompleteSuggestion);
      }
    }
  };

  const renderCursor = () => {
    if (cursorStyle === 'underscore') {
      return (
        <span
          aria-hidden="true"
          className="inline-block w-2 h-[2px] bg-[#00FF41] align-baseline animate-terminal-blink ml-1"
        />
      );
    }
    if (cursorStyle === 'bar') {
      return (
        <span
          aria-hidden="true"
          className="inline-block w-[2px] h-3.5 bg-[#00FF41] align-middle animate-terminal-blink ml-1"
        />
      );
    }
    return (
      <span
        aria-hidden="true"
        className="inline-block w-2 h-3.5 bg-[#00FF41] align-middle animate-terminal-blink ml-1"
      />
    );
  };

  const getLineColor = (level: TerminalLine['level']) => {
    switch (level) {
      case 'milestone':
        return 'text-[#00FF41] font-bold bg-[#00FF41]/10 px-1 inline-block';
      case 'success':
        return 'text-[#4ADE80] font-semibold';
      case 'warn':
        return 'text-amber-300';
      case 'error':
        return 'text-red-400 font-semibold';
      case 'command':
        return 'text-white font-semibold';
      case 'data':
        return 'text-[#86EFAC]';
      default:
        return 'text-[#00FF41]/90';
    }
  };

  const formatEta = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.max(0, Math.floor(sec % 60));
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const engineLabel = isRunning
    ? `STAGE ${activeStage} ACTIVE`
    : stage2Completed
    ? 'EXTRACTION COMPLETE'
    : stage1Completed
    ? 'REPORT READY'
    : 'READY';

  return (
    <div className="h-[100dvh] w-full bg-black text-[#00FF41] flex flex-col overflow-hidden">
      {/* ================================================================= */}
      {/* TOP: SYSTEM IDENTIFICATION & STATUS                               */}
      {/* ================================================================= */}
      <header className="border-b border-[#00FF41]/30 bg-black px-2.5 sm:px-4 py-1.5 shrink-0 space-y-1">
        {/* Primary Identification Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 min-w-0 text-[11px] sm:text-xs">
            <h1 className="font-bold tracking-wider text-[#00FF41] whitespace-nowrap">
              OSI INSTA DETAILS EXTRACTOR
            </h1>
            <span className="hidden md:inline text-[#00FF41]/30">|</span>
            <span className="text-[#4ADE80]/85 whitespace-nowrap">
              SYSTEM: <strong className="text-[#00FF41]">ONLINE</strong>
            </span>
            <span className="text-[#4ADE80]/85 whitespace-nowrap">
              ENGINE: <strong className="text-[#00FF41]">{engineLabel}</strong>
            </span>
            <span className="hidden lg:inline text-[#4ADE80]/85 whitespace-nowrap">
              DB: <strong className="text-[#00FF41]">LOCAL TEST DATABASE</strong>
            </span>
          </div>

          {/* Compact Terminal Action Bar + Small Settings Gear Icon */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {!isRunning ? (
              targets.length > 0 && (
                <button
                  type="button"
                  onClick={onRunResearch}
                  className="px-2 py-1 border border-[#00FF41] bg-[#00FF41]/15 hover:bg-[#00FF41] hover:text-black text-[10px] sm:text-[11px] font-bold whitespace-nowrap cursor-pointer"
                >
                  RUN RESEARCH
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onStopSimulation}
                className="px-2 py-1 border border-red-500 text-red-300 hover:bg-red-500/20 text-[10px] sm:text-[11px] font-bold whitespace-nowrap cursor-pointer"
              >
                ABORT
              </button>
            )}

            {(stage1Completed || stage2Completed) && selectedTarget && (
              <>
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="px-2 py-1 border border-[#00FF41]/45 hover:bg-[#00FF41]/15 text-[10px] sm:text-[11px] font-bold whitespace-nowrap cursor-pointer"
                >
                  REPORT
                </button>
                <button
                  type="button"
                  onClick={onExportTxt}
                  className="hidden sm:inline-block px-2 py-1 border border-[#00FF41]/30 hover:border-[#00FF41] text-[#86EFAC] text-[10px] sm:text-[11px] whitespace-nowrap cursor-pointer"
                >
                  TXT
                </button>
                <button
                  type="button"
                  onClick={onCopyReport}
                  className="hidden sm:inline-block px-2 py-1 border border-[#00FF41]/30 hover:border-[#00FF41] text-[#86EFAC] text-[10px] sm:text-[11px] whitespace-nowrap cursor-pointer"
                >
                  COPY
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenHistory}
              className="hidden sm:inline-block px-2 py-1 border border-[#00FF41]/30 hover:border-[#00FF41] text-[#4ADE80] text-[10px] sm:text-[11px] whitespace-nowrap cursor-pointer"
            >
              HISTORY
            </button>
            <button
              type="button"
              onClick={onClearTerminal}
              className="px-2 py-1 border border-[#00FF41]/30 hover:border-[#00FF41] text-[#4ADE80] text-[10px] sm:text-[11px] whitespace-nowrap cursor-pointer"
            >
              CLEAR
            </button>
            <button
              type="button"
              onClick={onResetSession}
              className="hidden md:inline-block px-2 py-1 border border-red-500/35 hover:border-red-400 text-red-300 text-[10px] sm:text-[11px] whitespace-nowrap cursor-pointer"
            >
              RESET
            </button>

            {/* Small Settings Gear Icon -> Opens Selection Menu (Does NOT auto-open settings) */}
            <button
              type="button"
              onClick={onOpenSettingsMenu}
              aria-label="Open OSI Configuration Menu"
              title="Configuration Menu (/settings)"
              className="w-7 h-7 flex items-center justify-center border border-[#00FF41]/40 hover:border-[#00FF41] hover:bg-[#00FF41]/15 text-[#00FF41] transition-colors cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Compact Target Queue & Progress Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] border-t border-[#00FF41]/15 pt-1">
          <div className="flex items-center gap-1.5 overflow-x-auto terminal-scrollbar min-w-0">
            <span className="text-[#4ADE80]/70 shrink-0">TARGETS:</span>
            {targets.length === 0 ? (
              <span className="text-[#4ADE80]/55 whitespace-nowrap">
                NONE (enter /username e.g. /boy)
              </span>
            ) : (
              targets.map((t) => {
                const isActive = t.username === selectedTarget;
                return (
                  <span
                    key={t.username}
                    className={`inline-flex items-center gap-1 px-1 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#00FF41] text-black font-bold'
                        : 'text-[#4ADE80]/85 hover:text-[#00FF41]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectTarget(t.username)}
                      className="cursor-pointer"
                    >
                      [@{t.username}
                      {t.stage2Status === 'completed'
                        ? ':EXT'
                        : t.stage1Status === 'completed'
                        ? ':S1'
                        : ''}
                      ]
                    </button>
                    {!isRunning && (
                      <button
                        type="button"
                        onClick={() => onRemoveTarget(t.username)}
                        aria-label={`Remove @${t.username}`}
                        className={
                          isActive
                            ? 'text-black/80 hover:text-black ml-0.5 cursor-pointer'
                            : 'text-red-400/80 hover:text-red-300 ml-0.5 cursor-pointer'
                        }
                      >
                        x
                      </button>
                    )}
                  </span>
                );
              })
            )}
          </div>

          <div className="flex items-center gap-2 tabular-nums shrink-0 text-[#4ADE80]">
            <span>
              PROGRESS: <strong className="text-[#00FF41]">{progressPercent.toFixed(1)}%</strong>
            </span>
            <span>
              OPS: {currentOpCount}/{totalOpCount}
            </span>
            {isRunning && <span>ETA: {formatEta(etaSeconds)}</span>}
          </div>
        </div>

        {/* Thin 2px Progress Line */}
        {(isRunning || currentOpCount > 0) && (
          <div className="w-full h-[2px] bg-[#071507] overflow-hidden">
            <div
              className="h-full bg-[#00FF41] transition-[width] duration-200"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            />
          </div>
        )}
      </header>

      {/* ================================================================= */}
      {/* CENTER: MAIN TERMINAL OUTPUT & RESEARCH ACTIVITY                  */}
      {/* ================================================================= */}
      <main className="relative flex-1 min-h-0 bg-black">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          onClick={() => inputRef.current?.focus()}
          className={`h-full overflow-y-auto terminal-scrollbar px-2.5 sm:px-4 py-2.5 space-y-0.5 text-[11px] sm:text-xs md:text-[13px] leading-relaxed touch-pan-y ${
            showScanlines ? 'terminal-scanlines' : ''
          }`}
        >
          {lines.map((line) => (
            <div key={line.id} className="flex items-start gap-1.5 sm:gap-2 break-words">
              <span className="text-[#4ADE80]/45 tabular-nums shrink-0 select-none">
                [{line.timestamp}]
              </span>
              {line.indexLabel && (
                <span className="text-[#00FF41]/70 tabular-nums shrink-0 select-none">
                  [{line.indexLabel}]
                </span>
              )}
              {line.opId && (
                <span className="hidden sm:inline text-[#22C55E]/65 tabular-nums shrink-0 select-none">
                  {line.opId}
                </span>
              )}
              <TypedLineText
                text={line.text}
                animate={Boolean(line.animateTyping)}
                className={`min-w-0 flex-1 whitespace-pre-wrap ${getLineColor(line.level)}`}
              />
            </div>
          ))}

          {/* Active Prompt Echo + Blinking Cursor */}
          <div className="pt-1.5 flex items-center text-[11px] sm:text-xs md:text-[13px] text-[#00FF41]">
            <span className="text-[#4ADE80]/80 mr-1">
              {isRunning
                ? `<OSI@SYSTEM:~/stage-${activeStage}> scanning...`
                : '<OSI@SYSTEM:~>'}
            </span>
            {renderCursor()}
          </div>
        </div>

        {/* Stage 1 -> Stage 2 Hint Bar when Stage 1 Done */}
        {stage1Completed && !stage2Completed && !isRunning && (
          <div className="absolute bottom-2 left-2.5 right-2.5 sm:left-4 sm:right-auto sm:max-w-xl border border-[#00FF41]/55 bg-black/95 px-3 py-1.5 flex items-center justify-between gap-3 text-[11px]">
            <span className="text-[#86EFAC] truncate">
              Stage 1 complete. Run <strong className="text-[#00FF41]">/extract all details</strong>
            </span>
            <button
              type="button"
              onClick={() => onExecuteCommand('/extract all details')}
              className="px-2 py-0.5 bg-[#00FF41] text-black font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              RUN /extract all details
            </button>
          </div>
        )}

        {userScrolledUp && (
          <button
            type="button"
            onClick={jumpToBottom}
            className="absolute bottom-2 right-3 px-2.5 py-1 bg-black/95 border border-[#00FF41] text-[#00FF41] text-[11px] font-bold cursor-pointer"
          >
            [FOLLOW OUTPUT]
          </button>
        )}
      </main>

      {/* ================================================================= */}
      {/* BOTTOM: COMMAND INPUT LINE                                        */}
      {/* ================================================================= */}
      <footer className="border-t border-[#00FF41]/30 bg-black px-2.5 sm:px-4 py-1.5 shrink-0 space-y-1">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <label
            htmlFor="osi-terminal-cmd-input"
            className="text-[11px] sm:text-xs font-bold text-[#00FF41] whitespace-nowrap shrink-0 select-none"
          >
            &lt;OSI@SYSTEM:~&gt;
          </label>
          <input
            ref={inputRef}
            id="osi-terminal-cmd-input"
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter /username (e.g. /boy) or /help..."
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="flex-1 min-w-0 min-h-[34px] bg-transparent text-xs sm:text-sm text-[#00FF41] placeholder-[#4ADE80]/40 focus:outline-none"
          />
          {autocompleteSuggestion && (
            <button
              type="button"
              onClick={() => setCommandInput(autocompleteSuggestion)}
              className="hidden sm:inline-block text-[10px] text-[#4ADE80]/75 border border-[#00FF41]/25 px-1.5 py-0.5 whitespace-nowrap cursor-pointer"
            >
              TAB: {autocompleteSuggestion}
            </button>
          )}
          <button
            type="submit"
            className="min-h-[32px] px-3 py-1 border border-[#00FF41]/60 hover:bg-[#00FF41] hover:text-black text-[#00FF41] text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
          >
            ENTER
          </button>
        </form>

        {/* Compact Single-Line Scrollable Command Suggestions */}
        <div className="flex items-center gap-2.5 overflow-x-auto terminal-scrollbar pb-0.5 text-[10px] sm:text-[11px] text-[#4ADE80]/75 whitespace-nowrap">
          <span className="shrink-0 text-[#4ADE80]/55">CMDS:</span>
          {[
            '/help',
            '/status',
            '/targets',
            '/research',
            '/extract all details',
            '/profile',
            '/bio',
            '/contacts',
            '/location',
            '/accounts',
            '/report',
            '/settings',
            '/troubleshoot',
            '/clear',
            '/reset',
          ].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => onExecuteCommand(cmd)}
              className="hover:text-[#00FF41] underline underline-offset-2 shrink-0 cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
};
