import React, { useState } from 'react';
import { ProfileRecord, TargetItem } from '../types/osi';
import {
  formatFieldValue,
  generateReportTxt,
  resolveProfileData,
} from '../utils/simulationLogs';

interface FinalReportScreenProps {
  targets: TargetItem[];
  initialUsername: string | null;
  customRecords: Record<string, ProfileRecord>;
  showScanlines: boolean;
  onBack: () => void;
  onEditInTroubleshoot: (username: string) => void;
}

export const FinalReportScreen: React.FC<FinalReportScreenProps> = ({
  targets,
  initialUsername,
  customRecords,
  showScanlines,
  onBack,
  onEditInTroubleshoot,
}) => {
  const availableUsernames =
    targets.length > 0
      ? targets.map((t) => t.username)
      : initialUsername
      ? [initialUsername]
      : [];

  const [selectedUsername, setSelectedUsername] = useState<string>(
    initialUsername && availableUsernames.includes(initialUsername)
      ? initialUsername
      : availableUsernames[0] || ''
  );
  const [copied, setCopied] = useState(false);

  const activeTargetObj = targets.find((t) => t.username === selectedUsername);
  const { record, source } = resolveProfileData(selectedUsername, customRecords);

  const handleCopy = async () => {
    if (!selectedUsername) return;
    const txt = generateReportTxt(selectedUsername, customRecords);
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExportTxt = () => {
    if (!selectedUsername) return;
    const txt = generateReportTxt(selectedUsername, customRecords);
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OSI_REPORT_${selectedUsername}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderRow = (label: string, value: string | undefined, isUsername = false) => {
    const resolved = isUsername
      ? {
          display: value || '[NOT AVAILABLE]',
          tag:
            source === 'public_dataset'
              ? '[PUBLIC TEST DATASET]'
              : source === 'configured'
              ? '[CONFIGURED DATA]'
              : '[TARGET IDENTIFIER]',
          isAvailable: Boolean(value),
        }
      : formatFieldValue(value, source);

    return (
      <div className="py-2 px-3 grid grid-cols-1 sm:grid-cols-[220px_1fr_auto] gap-1 sm:gap-3 items-start border-b border-[#00FF41]/15 last:border-b-0 text-xs">
        <span className="text-[#4ADE80]/80">{label}</span>
        <span className={resolved.isAvailable ? 'text-[#00FF41] break-words' : 'text-[#4ADE80]/45'}>
          {resolved.display}
        </span>
        <span
          className={`text-[11px] font-bold whitespace-nowrap ${
            resolved.tag === '[CONFIGURED DATA]'
              ? 'text-[#00FF41]'
              : resolved.tag === '[PUBLIC TEST DATASET]'
              ? 'text-cyan-300'
              : 'text-[#4ADE80]/55'
          }`}
        >
          {resolved.tag}
        </span>
      </div>
    );
  };

  const populatedCount = record
    ? [
        record.fullName,
        record.displayName,
        record.biography,
        record.phoneNumber,
        record.emailAddress,
        record.city,
        record.country,
        record.location,
        record.belongingNumber,
        record.otherInstagramAccounts,
        record.website,
        record.businessInformation,
        record.additionalNotes,
      ].filter((v) => v && v.trim().length > 0).length
    : 0;

  return (
    <div
      className={`h-[100dvh] w-full bg-black text-[#00FF41] flex flex-col overflow-hidden ${
        showScanlines ? 'terminal-scanlines' : ''
      }`}
    >
      {/* TOP BAR */}
      <header className="border-b border-[#00FF41]/30 bg-black px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-bold tracking-wider text-[#00FF41] truncate">
            &lt;OSI@SYSTEM:~&gt; FINAL DETAILS REPORT
          </span>
          {selectedUsername && (
            <span className="text-[#4ADE80]/80 truncate">
              TARGET: @{selectedUsername}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {selectedUsername && (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="px-2.5 py-1 border border-[#00FF41]/45 hover:bg-[#00FF41]/15 text-[11px] font-bold cursor-pointer"
              >
                {copied ? 'COPIED' : 'COPY REPORT'}
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                className="px-2.5 py-1 border border-[#00FF41]/45 hover:bg-[#00FF41]/15 text-[11px] font-bold cursor-pointer"
              >
                EXPORT TXT
              </button>
              <button
                type="button"
                onClick={() => onEditInTroubleshoot(selectedUsername)}
                className="px-2.5 py-1 border border-[#00FF41]/45 hover:bg-[#00FF41]/15 text-[#86EFAC] text-[11px] font-bold cursor-pointer"
              >
                TROUBLESHOOT
              </button>
            </>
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

      {/* REPORT CONTENT */}
      <main className="flex-1 min-h-0 overflow-y-auto terminal-scrollbar p-3 sm:p-5">
        <div className="max-w-5xl mx-auto space-y-4">
          {!selectedUsername ? (
            <div className="border border-[#00FF41]/30 bg-[#020502] p-5 text-xs space-y-2">
              <p className="font-bold">[NO TARGET AVAILABLE]</p>
              <p className="text-[#4ADE80]/80">
                Return to terminal and enter a target using /username (e.g. /boy), then run /research.
              </p>
            </div>
          ) : (
            <>
              {availableUsernames.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 border border-[#00FF41]/25 bg-[#020502] p-2.5 text-xs">
                  <span className="text-[#4ADE80]/80 mr-1">TARGET REPORTS:</span>
                  {availableUsernames.map((uname) => (
                    <button
                      key={uname}
                      type="button"
                      onClick={() => setSelectedUsername(uname)}
                      className={`px-2.5 py-1 border text-xs font-bold cursor-pointer ${
                        selectedUsername === uname
                          ? 'border-[#00FF41] bg-[#00FF41] text-black'
                          : 'border-[#00FF41]/30 text-[#00FF41] hover:border-[#00FF41]'
                      }`}
                    >
                      @{uname}
                    </button>
                  ))}
                </div>
              )}

              <div className="border border-[#00FF41]/30 bg-[#020502] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#00FF41]">@{selectedUsername}</span>
                  <span className="mx-2 text-[#00FF41]/30">|</span>
                  <span className="text-[#4ADE80]/85">
                    PROVENANCE:{' '}
                    {source === 'configured'
                      ? '[CONFIGURED DATA]'
                      : source === 'public_dataset'
                      ? '[PUBLIC TEST DATASET]'
                      : '[NOT AVAILABLE]'}
                  </span>
                </div>
                <div className="text-[11px] text-[#4ADE80]/80 tabular-nums">
                  STAGE 1:{' '}
                  {activeTargetObj?.stage1Status === 'completed' ? '200/200' : 'PENDING'}
                  {' · '}
                  STAGE 2:{' '}
                  {activeTargetObj?.stage2Status === 'completed' ? '100/100' : 'PENDING'}
                </div>
              </div>

              <section className="border border-[#00FF41]/30 bg-black">
                <div className="px-3 py-2 border-b border-[#00FF41]/25 bg-[#040a04] text-xs font-bold">
                  [01] ACCOUNT & PUBLIC PROFILE INFORMATION
                </div>
                {renderRow('Instagram Username', `@${selectedUsername}`, true)}
                {renderRow('Full Name', record?.fullName)}
                {renderRow('Display Name', record?.displayName)}
                {renderRow('Biography', record?.biography)}
                {renderRow('Business Information', record?.businessInformation)}
              </section>

              <section className="border border-[#00FF41]/30 bg-black">
                <div className="px-3 py-2 border-b border-[#00FF41]/25 bg-[#040a04] text-xs font-bold">
                  [02] MANUALLY CONFIGURED CONTACT & LOCATION
                </div>
                {renderRow('Phone Number', record?.phoneNumber)}
                {renderRow('Email Address', record?.emailAddress)}
                {renderRow('Belonging Number', record?.belongingNumber)}
                {renderRow('City', record?.city)}
                {renderRow('Country', record?.country)}
                {renderRow('Location', record?.location)}
              </section>

              <section className="border border-[#00FF41]/30 bg-black">
                <div className="px-3 py-2 border-b border-[#00FF41]/25 bg-[#040a04] text-xs font-bold">
                  [03] CONNECTED ACCOUNTS & ADDITIONAL NOTES
                </div>
                {renderRow('Other Instagram Accounts', record?.otherInstagramAccounts)}
                {renderRow('Website', record?.website)}
                {renderRow('Additional Notes', record?.additionalNotes)}
              </section>

              <section className="border border-[#00FF41]/30 bg-black">
                <div className="px-3 py-2 border-b border-[#00FF41]/25 bg-[#040a04] flex items-center justify-between text-xs font-bold">
                  <span>[04] SIMULATED RESEARCH DIAGNOSTICS</span>
                  <span className="text-amber-300">[SIMULATED RESULT]</span>
                </div>
                <div className="py-2 px-3 grid grid-cols-1 sm:grid-cols-[220px_1fr_auto] gap-1 sm:gap-3 border-b border-[#00FF41]/15 text-xs">
                  <span className="text-[#4ADE80]/80">Profile Classification</span>
                  <span>{record?.classification || 'UNCLASSIFIED / NO LOCAL RECORD'}</span>
                  <span className="text-[11px] font-bold text-amber-300">[SIMULATED RESULT]</span>
                </div>
                <div className="py-2 px-3 grid grid-cols-1 sm:grid-cols-[220px_1fr_auto] gap-1 sm:gap-3 text-xs">
                  <span className="text-[#4ADE80]/80">Configured Field Coverage</span>
                  <span className="tabular-nums">{populatedCount} / 13 attributes (+ username)</span>
                  <span className="text-[11px] font-bold text-amber-300">[SIMULATED RESULT]</span>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
