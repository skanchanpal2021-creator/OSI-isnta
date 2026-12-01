import React, { useEffect, useRef, useState } from 'react';
import { SecretTabId } from '../types/osi';

interface SettingsMenuScreenProps {
  showScanlines: boolean;
  onSelectOption: (tab: SecretTabId) => void;
  onBackToTerminal: () => void;
}

export const CONFIGURATION_MENU_OPTIONS: {
  code: string;
  id: SecretTabId;
  label: string;
}[] = [
  { code: '01', id: 'profile', label: 'PROFILE INFORMATION' },
  { code: '02', id: 'contact', label: 'CONTACT INFORMATION' },
  { code: '03', id: 'location', label: 'LOCATION INFORMATION' },
  { code: '04', id: 'troubleshoot', label: 'MAIN TROUBLESHOOT' },
  { code: '05', id: 'accounts', label: 'CONNECTED ACCOUNTS' },
  { code: '06', id: 'database', label: 'CUSTOM DATABASE' },
  { code: '07', id: 'advanced', label: 'ADVANCED CONFIGURATION' },
];

export const SettingsMenuScreen: React.FC<SettingsMenuScreenProps> = ({
  showScanlines,
  onSelectOption,
  onBackToTerminal,
}) => {
  const [optionInput, setOptionInput] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBackToTerminal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackToTerminal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = optionInput.trim().toLowerCase();
    if (!raw) return;

    if (raw === '/back' || raw === 'back' || raw === 'exit') {
      onBackToTerminal();
      return;
    }

    const padded = /^\d+$/.test(raw) ? raw.padStart(2, '0') : raw;
    const match = CONFIGURATION_MENU_OPTIONS.find(
      (opt) =>
        opt.code === padded ||
        opt.id === raw ||
        opt.label.toLowerCase() === raw ||
        `/${opt.id}` === raw
    );

    if (match) {
      setErrorText(null);
      setOptionInput('');
      onSelectOption(match.id);
    } else {
      setErrorText(
        `[INVALID OPTION] "${optionInput.trim()}". Enter 01-07, click an option, or type /back.`
      );
    }
  };

  return (
    <div
      className={`h-[100dvh] w-full bg-black text-[#00FF41] flex flex-col overflow-hidden ${
        showScanlines ? 'terminal-scanlines' : ''
      }`}
    >
      {/* TOP BAR */}
      <header className="border-b border-[#00FF41]/30 bg-black px-3 sm:px-5 py-2 flex items-center justify-between gap-3 shrink-0 text-xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-bold tracking-wider text-[#00FF41] truncate">
            &lt;OSI@SYSTEM:~&gt; CONFIGURATION MENU
          </span>
          <span className="hidden sm:inline text-[#4ADE80]/70">
            STATUS: AWAITING MODULE SELECTION
          </span>
        </div>
        <button
          type="button"
          onClick={onBackToTerminal}
          className="px-2.5 py-1 border border-[#00FF41]/45 hover:bg-[#00FF41] hover:text-black text-[#00FF41] text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          BACK TO TERMINAL
        </button>
      </header>

      {/* CENTER SELECTION LIST */}
      <main className="flex-1 min-h-0 overflow-y-auto terminal-scrollbar flex items-center justify-center p-3 sm:p-6">
        <div className="w-full max-w-xl border border-[#00FF41]/35 bg-[#020502] p-4 sm:p-6 space-y-4">
          <div className="border-b border-[#00FF41]/25 pb-2.5 flex items-center justify-between text-xs sm:text-sm font-bold tracking-wider">
            <span>[ OSI CONFIGURATION MENU ]</span>
            <span className="text-[11px] text-[#4ADE80]/70 font-normal">
              SELECT 01–07
            </span>
          </div>

          <div className="space-y-1.5" role="menu" aria-label="OSI Configuration Options">
            {CONFIGURATION_MENU_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="menuitem"
                onClick={() => onSelectOption(opt.id)}
                className="w-full text-left px-3 py-2 sm:py-2.5 border border-[#00FF41]/20 hover:border-[#00FF41] hover:bg-[#00FF41]/10 text-xs sm:text-sm text-[#00FF41] flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[#00FF41]"
              >
                <span>
                  <span className="text-[#4ADE80] font-bold mr-2">[{opt.code}]</span>
                  <span className="font-semibold tracking-wide">{opt.label}</span>
                </span>
                <span className="text-[11px] text-[#4ADE80]/60">&gt;_</span>
              </button>
            ))}
          </div>

          {errorText && (
            <p role="alert" className="text-xs text-red-400">
              {errorText}
            </p>
          )}
        </div>
      </main>

      {/* BOTTOM PROMPT */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-[#00FF41]/30 bg-black px-3 sm:px-5 py-2.5 flex items-center gap-2 shrink-0"
      >
        <label
          htmlFor="config-menu-select-input"
          className="text-xs sm:text-sm font-bold text-[#00FF41] whitespace-nowrap shrink-0 select-none"
        >
          &lt;OSI@SYSTEM:~&gt; SELECT OPTION:
        </label>
        <input
          ref={inputRef}
          id="config-menu-select-input"
          type="text"
          value={optionInput}
          onChange={(e) => setOptionInput(e.target.value)}
          placeholder="01-07 or /back"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#00FF41] placeholder-[#4ADE80]/40 focus:outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1 border border-[#00FF41]/50 hover:bg-[#00FF41] hover:text-black text-[11px] font-bold text-[#00FF41] whitespace-nowrap shrink-0 cursor-pointer"
        >
          OPEN
        </button>
      </form>
    </div>
  );
};
