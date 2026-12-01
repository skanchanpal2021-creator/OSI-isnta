import React, { useEffect } from 'react';
import { AlertTriangle, Cpu, HardDrive, ShieldAlert, Wifi } from 'lucide-react';

interface SystemRequirementWarningProps {
  username: string;
  showScanlines: boolean;
  onContinueDemo: () => void;
  onCancel: () => void;
}

export const SystemRequirementWarning: React.FC<SystemRequirementWarningProps> = ({
  username,
  showScanlines,
  onContinueDemo,
  onCancel,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="osi-security-warning-title"
      className={`fixed inset-0 z-50 bg-black text-[#00FF41] flex items-center justify-center p-3 sm:p-5 overflow-y-auto ${
        showScanlines ? 'terminal-scanlines' : ''
      }`}
    >
      <div className="w-full max-w-2xl border border-red-500/80 bg-black">
        {/* Top Security Alert Bar */}
        <div className="bg-red-500/15 border-b border-red-500/50 px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <span
              id="osi-security-warning-title"
              className="text-xs sm:text-sm font-bold tracking-widest text-red-400"
            >
              [OSI SECURITY SYSTEM]
            </span>
          </div>
          <span className="text-[11px] sm:text-xs font-bold tracking-wider text-amber-300 whitespace-nowrap">
            [ACCESS RESTRICTED]
          </span>
        </div>

        {/* Main Terminal Warning Body */}
        <div className="p-4 sm:p-6 space-y-4">
          <div className="space-y-1 border-b border-red-500/30 pb-3">
            <div className="flex items-center gap-2 text-amber-300 text-xs sm:text-sm font-bold tracking-wider">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>NEW UNREGISTERED TARGET DETECTED</span>
            </div>
            <p className="text-xs text-[#86EFAC]">
              TARGET HANDLE: <span className="text-[#00FF41] font-bold">@{username}</span>
            </p>
          </div>

          {/* Scripted System Requirements Block */}
          <div className="border border-[#00FF41]/30 bg-[#020502] p-3.5 sm:p-4 space-y-2.5">
            <div className="text-xs font-bold tracking-wider text-[#00FF41]">
              SYSTEM REQUIREMENTS:
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3 border-b border-[#00FF41]/15 pb-1.5">
                <span className="inline-flex items-center gap-2 text-[#4ADE80]">
                  <Wifi className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>NETWORK REQUIREMENT: 110 Mbps MINIMUM</span>
                </span>
                <span className="text-red-400 font-bold whitespace-nowrap">
                  NOT VERIFIED
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-[#00FF41]/15 pb-1.5">
                <span className="inline-flex items-center gap-2 text-[#4ADE80]">
                  <HardDrive className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>RAM REQUIREMENT: 16 GB MINIMUM</span>
                </span>
                <span className="text-red-400 font-bold whitespace-nowrap">
                  NOT VERIFIED
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[#4ADE80]">
                  <Cpu className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>PROCESSING: PRO-LEVEL REQUIRED</span>
                </span>
                <span className="text-red-400 font-bold whitespace-nowrap">
                  NOT VERIFIED
                </span>
              </div>
            </div>
          </div>

          {/* Access Restricted & Status Box */}
          <div className="border border-red-500/50 bg-red-500/10 px-3.5 py-2.5 space-y-0.5 text-xs">
            <div className="font-bold tracking-wider text-red-400">
              [ACCESS RESTRICTED]
            </div>
            <div className="font-bold tracking-wide text-amber-300">
              STATUS: REQUIREMENTS NOT VERIFIED
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[40px] px-4 py-2 border border-red-500/70 bg-black hover:bg-red-500/15 text-red-300 text-xs font-bold tracking-wider transition-colors whitespace-nowrap cursor-pointer"
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={onContinueDemo}
              className="min-h-[40px] px-4 py-2 border border-[#00FF41] bg-[#00FF41]/15 hover:bg-[#00FF41] hover:text-black text-[#00FF41] text-xs font-bold tracking-wider transition-colors whitespace-nowrap cursor-pointer"
            >
              CONTINUE DEMO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
