import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FinalReportScreen } from './components/FinalReportScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { SecretSettingsScreen } from './components/SecretSettingsScreen';
import { SettingsMenuScreen } from './components/SettingsMenuScreen';
import { SystemRequirementWarning } from './components/SystemRequirementWarning';
import { TerminalPanel } from './components/TerminalPanel';
import { PUBLIC_TEST_DATASETS } from './data/publicDatasets';
import {
  AppView,
  HistoryEntry,
  ProfileRecord,
  SecretTabId,
  SimulationSettings,
  TargetItem,
  TerminalLine,
} from './types/osi';
import {
  buildStage1Lines,
  buildStage2Lines,
  formatFieldValue,
  formatTimestamp,
  generateReportTxt,
  normalizeUsername,
  resolveProfileData,
} from './utils/simulationLogs';
import {
  clearAllLocalData,
  DEFAULT_SETTINGS,
  loadCustomRecords,
  loadHistory,
  loadSettings,
  loadTargets,
  saveCustomRecords,
  saveHistory,
  saveSettings,
  saveTargets,
} from './utils/storage';

let lineUidCounter = 0;
function nextLineId(): string {
  lineUidCounter += 1;
  return `line-${Date.now()}-${lineUidCounter}`;
}

function createBootLines(): TerminalLine[] {
  const ts = formatTimestamp();
  return [
    {
      id: nextLineId(),
      timestamp: ts,
      text: '<OSI@SYSTEM:~> INITIALIZING OSI INSTA DETAILS EXTRACTOR...',
      level: 'milestone',
      stage: 'system',
      animateTyping: true,
    },
    {
      id: nextLineId(),
      timestamp: ts,
      text: 'SYSTEM STATUS: ONLINE',
      level: 'success',
      stage: 'system',
      animateTyping: true,
    },
    {
      id: nextLineId(),
      timestamp: ts,
      text: 'RESEARCH ENGINE: READY',
      level: 'success',
      stage: 'system',
      animateTyping: true,
    },
    {
      id: nextLineId(),
      timestamp: ts,
      text: 'DATABASE: LOCAL TEST DATABASE (MANUAL & PUBLIC TEST FIXTURES ONLY)',
      level: 'info',
      stage: 'system',
      animateTyping: true,
    },
    {
      id: nextLineId(),
      timestamp: ts,
      text: 'TARGET INPUT: Enter /username (e.g. /boy, /gamer123, /osint_edu_sandbox) or type /help',
      level: 'data',
      stage: 'system',
      animateTyping: true,
    },
  ];
}

const RESERVED_SYSTEM_COMMANDS = new Set([
  '/help',
  '/status',
  '/clear',
  '/back',
  '/settings',
  '/troubleshoot',
  '/targets',
  '/research',
  '/extract',
  '/profile',
  '/bio',
  '/contacts',
  '/location',
  '/accounts',
  '/report',
  '/reset',
]);

export default function App() {
  // Persistent State
  const [targets, setTargets] = useState<TargetItem[]>(() => loadTargets());
  const [customRecords, setCustomRecords] = useState<Record<string, ProfileRecord>>(() =>
    loadCustomRecords()
  );
  const [settings, setSettings] = useState<SimulationSettings>(() => loadSettings());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  // UI & Navigation State
  const [view, setView] = useState<AppView>('workstation');
  const [secretTab, setSecretTab] = useState<SecretTabId>('troubleshoot');
  const [selectedTarget, setSelectedTarget] = useState<string | null>(() => {
    const initial = loadTargets();
    return initial.length > 0 ? initial[0].username : null;
  });

  // Terminal & Simulation Runtime State
  const [lines, setLines] = useState<TerminalLine[]>(() => createBootLines());
  const [isRunning, setIsRunning] = useState(false);
  const [activeStage, setActiveStage] = useState<1 | 2 | null>(null);
  const [currentOpCount, setCurrentOpCount] = useState(0);
  const [totalOpCount, setTotalOpCount] = useState(200);
  const [etaSeconds, setEtaSeconds] = useState(0);
  const [pendingWarningTarget, setPendingWarningTarget] = useState<string | null>(null);

  // Refs for non-blocking simulation scheduler
  const timerRef = useRef<number | null>(null);
  const simAbortRef = useRef<boolean>(false);
  const customRecordsRef = useRef(customRecords);
  const targetsRef = useRef(targets);
  const settingsRef = useRef(settings);

  useEffect(() => {
    customRecordsRef.current = customRecords;
    saveCustomRecords(customRecords);
  }, [customRecords]);

  useEffect(() => {
    targetsRef.current = targets;
    saveTargets(targets);
  }, [targets]);

  useEffect(() => {
    settingsRef.current = settings;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    if (targets.length === 0) {
      setSelectedTarget(null);
    } else if (!selectedTarget || !targets.some((t) => t.username === selectedTarget)) {
      setSelectedTarget(targets[0].username);
    }
  }, [targets, selectedTarget]);

  const appendLines = useCallback(
    (newEntries: Omit<TerminalLine, 'id' | 'timestamp'>[]) => {
      const ts = formatTimestamp();
      const stamped: TerminalLine[] = newEntries.map((item) => ({
        ...item,
        id: nextLineId(),
        timestamp: ts,
      }));
      setLines((prev) => {
        const combined = [...prev, ...stamped];
        return combined.length > 1200 ? combined.slice(combined.length - 1200) : combined;
      });
    },
    []
  );

  const appendSystemLine = useCallback(
    (text: string, level: TerminalLine['level'] = 'info', animateTyping = false) => {
      appendLines([{ text, level, stage: 'system', animateTyping }]);
    },
    [appendLines]
  );

  const stopSimulation = useCallback(
    (silent = false) => {
      simAbortRef.current = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setIsRunning(false);
      setActiveStage(null);
      setTargets((prev) =>
        prev.map((t) => ({
          ...t,
          stage1Status: t.stage1Status === 'running' ? 'idle' : t.stage1Status,
          stage2Status: t.stage2Status === 'running' ? 'idle' : t.stage2Status,
        }))
      );
      if (!silent) {
        appendSystemLine('[SIMULATION ABORTED BY OPERATOR]', 'warn', true);
      }
    },
    [appendSystemLine]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Core Progressive Simulation Engine (Stage 1 = 200 lines / 2-3m, Stage 2 = 100 lines / 30-60s)
  const startSimulationStage = useCallback(
    (stage: 1 | 2) => {
      const currentTargets = targetsRef.current;
      if (currentTargets.length === 0) {
        appendSystemLine(
          '[ERROR] No targets in research queue. Enter /username (e.g. /boy) first.',
          'error',
          true
        );
        return;
      }

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const targetNames = currentTargets.map((t) => t.username);
      const currentSettings = settingsRef.current;
      const currentRecords = customRecordsRef.current;

      const queuedLines =
        stage === 1
          ? buildStage1Lines(targetNames, currentSettings.opIdPrefix, currentRecords)
          : buildStage2Lines(targetNames, currentSettings.opIdPrefix, currentRecords);

      const totalLines = queuedLines.length;
      const durationSec =
        stage === 1 ? currentSettings.stage1DurationSec : currentSettings.stage2DurationSec;
      const totalDurationMs = durationSec * 1000;
      const batchSize = currentSettings.batchSize;

      simAbortRef.current = false;
      setIsRunning(true);
      setActiveStage(stage);
      setCurrentOpCount(0);
      setTotalOpCount(totalLines);
      setEtaSeconds(durationSec);

      setTargets((prev) =>
        prev.map((t) => ({
          ...t,
          stage1Status: stage === 1 ? 'running' : t.stage1Status,
          stage2Status: stage === 2 ? 'running' : t.stage2Status,
        }))
      );

      appendSystemLine(
        stage === 1
          ? `[STAGE 1 STARTED] Targets: ${targetNames
              .map((u) => `@${u}`)
              .join(', ')} · Duration: ${durationSec}s · Operations: 200`
          : `[STAGE 2 STARTED] Targets: ${targetNames
              .map((u) => `@${u}`)
              .join(', ')} · Duration: ${durationSec}s · Operations: 100`,
        'data',
        true
      );

      const startTime = performance.now();
      let emittedIndex = 0;

      const scheduleNextTick = () => {
        if (simAbortRef.current) return;

        const now = performance.now();
        const elapsedMs = now - startTime;
        const remainingMs = Math.max(0, totalDurationMs - elapsedMs);
        setEtaSeconds(Math.ceil(remainingMs / 1000));

        const targetIndexByTime = Math.min(
          totalLines,
          Math.max(emittedIndex + 1, Math.floor((elapsedMs / totalDurationMs) * totalLines) + 1)
        );

        const countToEmit = Math.min(
          batchSize,
          totalLines - emittedIndex,
          Math.max(1, targetIndexByTime - emittedIndex)
        );

        if (countToEmit > 0 && emittedIndex < totalLines) {
          const slice = queuedLines.slice(emittedIndex, emittedIndex + countToEmit);
          emittedIndex += countToEmit;
          appendLines(slice);
          setCurrentOpCount(emittedIndex);
        }

        if (emittedIndex >= totalLines) {
          const finishNow = () => {
            if (simAbortRef.current) return;
            setIsRunning(false);
            setActiveStage(null);
            setEtaSeconds(0);
            const completedAt = new Date().toISOString();
            const actualSec = Math.round((performance.now() - startTime) / 1000);

            setTargets((prev) =>
              prev.map((t) =>
                stage === 1
                  ? { ...t, stage1Status: 'completed', stage1CompletedAt: completedAt }
                  : { ...t, stage2Status: 'completed', stage2CompletedAt: completedAt }
              )
            );

            setHistory((prev) => [
              {
                id: `hist-${Date.now()}`,
                timestamp: completedAt,
                targets: targetNames,
                stage,
                durationSec: actualSec,
                operationCount: totalLines,
              },
              ...prev.slice(0, 49),
            ]);

            if (stage === 1) {
              appendLines([
                { text: '[RESEARCH COMPLETED]', level: 'milestone', stage: 1, animateTyping: true },
                { text: '[200/200 OPERATIONS FINISHED]', level: 'milestone', stage: 1, animateTyping: true },
                { text: '[REPORT READY]', level: 'milestone', stage: 1, animateTyping: true },
              ]);

              const summaryLines: Omit<TerminalLine, 'id' | 'timestamp'>[] = [
                {
                  text: '--- AVAILABLE RESEARCH SUMMARY ---',
                  level: 'success',
                  stage: 1,
                },
              ];
              targetNames.forEach((uname) => {
                const { record, source } = resolveProfileData(
                  uname,
                  customRecordsRef.current
                );
                const sourceTag =
                  source === 'configured'
                    ? '[CONFIGURED DATA]'
                    : source === 'public_dataset'
                    ? '[PUBLIC TEST DATASET]'
                    : '[NOT AVAILABLE]';
                const populated = record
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

                summaryLines.push({
                  text: `@${uname} · Source: ${sourceTag} · Configured Fields: ${populated}/13 · Name: ${
                    record?.displayName || record?.fullName || '[NOT AVAILABLE]'
                  }`,
                  level: 'data',
                  stage: 1,
                });
              });
              summaryLines.push({
                text: 'Execute /extract all details to launch the 100-line extraction sequence and compile the Final Details Report.',
                level: 'success',
                stage: 1,
                animateTyping: true,
              });
              appendLines(summaryLines);
            } else {
              appendLines([
                { text: '[EXTRACTION SIMULATION COMPLETE]', level: 'milestone', stage: 2, animateTyping: true },
                { text: '[100/100 OPERATIONS FINISHED]', level: 'milestone', stage: 2, animateTyping: true },
                { text: '[FINAL REPORT GENERATED]', level: 'milestone', stage: 2, animateTyping: true },
              ]);
              window.setTimeout(() => {
                if (!simAbortRef.current) {
                  setView('report');
                }
              }, 700);
            }
          };

          const minRequiredMs = stage === 1 ? 120000 : 30000;
          const elapsedAtEnd = performance.now() - startTime;
          if (elapsedAtEnd < minRequiredMs) {
            timerRef.current = window.setTimeout(
              finishNow,
              minRequiredMs - elapsedAtEnd
            );
          } else {
            finishNow();
          }
          return;
        }

        const remainingOps = totalLines - emittedIndex;
        const avgRemainingStep =
          remainingOps > 0 ? Math.max(120, (remainingMs / remainingOps) * batchSize) : 300;
        const jitterFactor = 0.8 + Math.random() * 0.4;
        const nextDelay = Math.min(2000, Math.max(150, Math.round(avgRemainingStep * jitterFactor)));

        timerRef.current = window.setTimeout(scheduleNextTick, nextDelay);
      };

      timerRef.current = window.setTimeout(scheduleNextTick, 250);
    },
    [appendLines, appendSystemLine]
  );

  // Target Queue Helpers
  const commitAddTarget = useCallback(
    (cleaned: string, bypassReason?: 'saved' | 'demo') => {
      const { source } = resolveProfileData(cleaned, customRecordsRef.current);
      const dbStatus =
        source === 'configured'
          ? 'MATCH FOUND [CONFIGURED DATA]'
          : source === 'public_dataset'
          ? 'MATCH FOUND [PUBLIC TEST DATASET]'
          : 'NO LOCAL RECORD [NOT AVAILABLE]';

      if (targetsRef.current.some((t) => t.username === cleaned)) {
        setSelectedTarget(cleaned);
        appendSystemLine(
          `[TARGET ACTIVE] @${cleaned} already queued · DB: ${dbStatus}`,
          'data',
          true
        );
        return;
      }

      const newItem: TargetItem = {
        username: cleaned,
        addedAt: new Date().toISOString(),
        stage1Status: 'idle',
        stage2Status: 'idle',
      };
      setTargets((prev) => [...prev, newItem]);
      setSelectedTarget(cleaned);
      appendSystemLine(
        `[TARGET QUEUED] @${cleaned} · DB CHECK: ${dbStatus}${
          bypassReason === 'demo' ? ' · MODE: SCRIPTED DEMO' : ''
        }`,
        'success',
        true
      );
    },
    [appendSystemLine]
  );

  const handleUsernameCommand = (rawHandle: string) => {
    const cleaned = normalizeUsername(rawHandle);
    if (!cleaned || !/^[a-z0-9._]{1,30}$/.test(cleaned)) {
      appendSystemLine(
        `[INVALID USERNAME] "/${rawHandle}" is not a valid handle (use 1-30 chars: a-z, 0-9, ., _).`,
        'error',
        true
      );
      return;
    }

    if (targets.some((t) => t.username === cleaned)) {
      commitAddTarget(cleaned);
      return;
    }

    const isSavedUsername =
      Boolean(customRecords[cleaned]) || Boolean(PUBLIC_TEST_DATASETS[cleaned]);

    if (!isSavedUsername) {
      setPendingWarningTarget(cleaned);
      appendSystemLine(
        `[OSI SECURITY SYSTEM] Unregistered target @${cleaned} detected. Displaying requirement notice...`,
        'warn',
        true
      );
      return;
    }

    commitAddTarget(cleaned, 'saved');
  };

  const handleConfirmWarningDemo = () => {
    if (!pendingWarningTarget) return;
    const uname = pendingWarningTarget;
    setPendingWarningTarget(null);
    commitAddTarget(uname, 'demo');
  };

  const handleCancelWarningDemo = () => {
    if (!pendingWarningTarget) return;
    const uname = pendingWarningTarget;
    setPendingWarningTarget(null);
    appendSystemLine(
      `[ACCESS CANCELLED] Entry for @${uname} aborted by operator.`,
      'error',
      true
    );
  };

  const handleRemoveTarget = (username: string) => {
    setTargets((prev) => prev.filter((t) => t.username !== username));
    appendSystemLine(`[TARGET REMOVED] @${username} removed from queue.`, 'warn');
  };

  const handleClearTerminal = () => {
    setLines(createBootLines());
  };

  const handleResetSession = () => {
    stopSimulation(true);
    setTargets((prev) =>
      prev.map((t) => ({
        ...t,
        stage1Status: 'idle',
        stage2Status: 'idle',
        stage1CompletedAt: undefined,
        stage2CompletedAt: undefined,
      }))
    );
    setCurrentOpCount(0);
    setTotalOpCount(200);
    setEtaSeconds(0);
    setLines([
      ...createBootLines(),
      {
        id: nextLineId(),
        timestamp: formatTimestamp(),
        text: '[SESSION RESET] Active simulation state cleared. Saved local database records preserved.',
        level: 'warn',
        stage: 'system',
        animateTyping: true,
      },
    ]);
  };

  const handleExportTxt = (usernameOverride?: string) => {
    const targetName = usernameOverride || selectedTarget || targets[0]?.username;
    if (!targetName) {
      appendSystemLine('[ERROR] No target selected to export.', 'error');
      return;
    }
    const txt = generateReportTxt(targetName, customRecords);
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OSI_REPORT_${targetName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    appendSystemLine(`[EXPORTED] Downloaded OSI_REPORT_${targetName}.txt`, 'success');
  };

  const handleCopyReport = async (usernameOverride?: string) => {
    const targetName = usernameOverride || selectedTarget || targets[0]?.username;
    if (!targetName) {
      appendSystemLine('[ERROR] No target selected to copy.', 'error');
      return;
    }
    const txt = generateReportTxt(targetName, customRecords);
    try {
      await navigator.clipboard.writeText(txt);
      appendSystemLine(`[COPIED] Report for @${targetName} copied to clipboard.`, 'success');
    } catch {
      appendSystemLine('[WARN] Clipboard permission denied; use EXPORT TXT instead.', 'warn');
    }
  };

  // Terminal Command Parser (Distinguishes system commands from /username commands)
  const handleExecuteCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    appendSystemLine(`<OSI@SYSTEM:~> ${trimmed}`, 'command');

    if (!trimmed.startsWith('/')) {
      appendSystemLine(
        `[INVALID COMMAND] "${trimmed}". All commands and target handles must begin with '/' (e.g. /help or /boy).`,
        'error',
        true
      );
      return;
    }

    const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ');
    const parts = normalized.split(' ');
    const baseCmd = parts[0];
    const argHandle = parts[1] ? normalizeUsername(parts[1]) : null;

    const getInspectionTarget = (): string | null => {
      if (argHandle) return argHandle;
      if (selectedTarget) return selectedTarget;
      if (targets.length > 0) return targets[0].username;
      return null;
    };

    // Exact multi-word command: /extract all details
    if (normalized === '/extract all details') {
      if (isRunning) {
        appendSystemLine(
          `[BUSY] Stage ${activeStage} simulation is active. Abort or wait for completion.`,
          'warn'
        );
        return;
      }
      if (targets.length === 0) {
        appendSystemLine(
          '[ERROR] No targets queued. Enter /username (e.g. /boy) before running /extract all details.',
          'error'
        );
        return;
      }
      startSimulationStage(2);
      return;
    }

    // Check if it's a reserved system command
    if (RESERVED_SYSTEM_COMMANDS.has(baseCmd)) {
      if (baseCmd === '/extract') {
        appendSystemLine(
          `[INVALID COMMAND] Did you mean "/extract all details"?`,
          'error',
          true
        );
        return;
      }

      switch (baseCmd) {
        case '/help': {
          appendLines([
            { text: '--- OSI COMMAND DIRECTORY ---', level: 'milestone', stage: 'system' },
            { text: '/<username>           Queue target handle (e.g. /boy, /gamer123)', level: 'data', stage: 'system' },
            { text: '/help                 Display command directory', level: 'data', stage: 'system' },
            { text: '/status               Show system, engine & database status', level: 'data', stage: 'system' },
            { text: '/clear                Clear terminal output buffer', level: 'data', stage: 'system' },
            { text: '/back                 Return to main terminal prompt', level: 'data', stage: 'system' },
            { text: '/settings             Open [ OSI CONFIGURATION MENU ]', level: 'data', stage: 'system' },
            { text: '/troubleshoot         Open MAIN TROUBLESHOOT editor directly', level: 'data', stage: 'system' },
            { text: '/targets              List queued target usernames', level: 'data', stage: 'system' },
            { text: '/research             Start Stage-1 research (200 lines, 2-3m)', level: 'data', stage: 'system' },
            { text: '/extract all details  Start Stage-2 extraction (100 lines, 30-60s) & report', level: 'data', stage: 'system' },
            { text: '/profile              Display profile identity & classification', level: 'data', stage: 'system' },
            { text: '/bio                  Display biography & notes', level: 'data', stage: 'system' },
            { text: '/contacts             Display phone, email, belonging # & website', level: 'data', stage: 'system' },
            { text: '/location             Display city, country & location', level: 'data', stage: 'system' },
            { text: '/accounts             Display connected accounts & website', level: 'data', stage: 'system' },
            { text: '/report               Open Final Details Report view', level: 'data', stage: 'system' },
            { text: '/reset                Reset active session & timers', level: 'data', stage: 'system' },
          ]);
          return;
        }

        case '/status': {
          const s1Done = targets.filter((t) => t.stage1Status === 'completed').length;
          const s2Done = targets.filter((t) => t.stage2Status === 'completed').length;
          appendLines([
            { text: '--- SYSTEM STATUS ---', level: 'milestone', stage: 'system' },
            { text: 'SYSTEM STATUS: ONLINE · DATABASE: LOCAL TEST DATABASE', level: 'success', stage: 'system' },
            {
              text: `RESEARCH ENGINE: ${
                isRunning ? `STAGE ${activeStage} RUNNING` : 'READY'
              } · ACTIVE TARGET: ${selectedTarget ? `@${selectedTarget}` : 'NONE'}`,
              level: 'data',
              stage: 'system',
            },
            {
              text: `QUEUE: ${targets.length} TARGET(S) · STAGE 1 DONE: ${s1Done} · STAGE 2 DONE: ${s2Done} · SAVED DB RECORDS: ${Object.keys(customRecords).length}`,
              level: 'data',
              stage: 'system',
            },
          ]);
          return;
        }

        case '/clear': {
          handleClearTerminal();
          return;
        }

        case '/back': {
          setView('workstation');
          appendSystemLine('[VIEW] Active prompt: Main Terminal Workstation.', 'info');
          return;
        }

        case '/settings': {
          setView('settings-menu');
          return;
        }

        case '/troubleshoot': {
          setSecretTab('troubleshoot');
          setView('settings-panel');
          return;
        }

        case '/targets': {
          if (targets.length === 0) {
            appendSystemLine('[TARGETS] Queue is empty. Type /username (e.g. /boy) to add a target.', 'warn');
          } else {
            appendLines([
              { text: `--- TARGET QUEUE (${targets.length}) ---`, level: 'milestone', stage: 'system' },
              ...targets.map((t, idx) => {
                const { source } = resolveProfileData(t.username, customRecords);
                const tag =
                  source === 'configured'
                    ? '[CONFIGURED DATA]'
                    : source === 'public_dataset'
                    ? '[PUBLIC TEST DATASET]'
                    : '[NOT AVAILABLE]';
                return {
                  text: `${idx + 1}. @${t.username} · S1=${t.stage1Status.toUpperCase()} · S2=${t.stage2Status.toUpperCase()} · ${tag}`,
                  level: 'data' as const,
                  stage: 'system' as const,
                };
              }),
            ]);
          }
          return;
        }

        case '/research': {
          if (isRunning) {
            appendSystemLine('[WARN] A simulation is already running.', 'warn');
          } else {
            startSimulationStage(1);
          }
          return;
        }

        case '/profile': {
          const uname = getInspectionTarget();
          if (!uname) {
            appendSystemLine('[ERROR] No target selected. Type /username first.', 'error');
            return;
          }
          const { record, source } = resolveProfileData(uname, customRecords);
          const fn = formatFieldValue(record?.fullName, source);
          const dn = formatFieldValue(record?.displayName, source);
          const biz = formatFieldValue(record?.businessInformation, source);
          appendLines([
            { text: `--- PROFILE: @${uname} ---`, level: 'milestone', stage: 'system' },
            { text: `Username      : @${uname}`, level: 'data', stage: 'system' },
            { text: `Full Name     : ${fn.display} ${fn.isAvailable ? fn.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Display Name  : ${dn.display} ${dn.isAvailable ? dn.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Business Info : ${biz.display} ${biz.isAvailable ? biz.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Classification: ${record?.classification || 'UNCLASSIFIED [SIMULATED RESULT]'}`, level: 'data', stage: 'system' },
          ]);
          return;
        }

        case '/bio': {
          const uname = getInspectionTarget();
          if (!uname) {
            appendSystemLine('[ERROR] No target selected.', 'error');
            return;
          }
          const { record, source } = resolveProfileData(uname, customRecords);
          const bio = formatFieldValue(record?.biography, source);
          const notes = formatFieldValue(record?.additionalNotes, source);
          appendLines([
            { text: `--- BIOGRAPHY: @${uname} ---`, level: 'milestone', stage: 'system' },
            { text: `Biography       : ${bio.display} ${bio.isAvailable ? bio.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Additional Notes: ${notes.display} ${notes.isAvailable ? notes.tag : ''}`, level: 'data', stage: 'system' },
          ]);
          return;
        }

        case '/contacts': {
          const uname = getInspectionTarget();
          if (!uname) {
            appendSystemLine('[ERROR] No target selected.', 'error');
            return;
          }
          const { record, source } = resolveProfileData(uname, customRecords);
          const phone = formatFieldValue(record?.phoneNumber, source);
          const email = formatFieldValue(record?.emailAddress, source);
          const belonging = formatFieldValue(record?.belongingNumber, source);
          const web = formatFieldValue(record?.website, source);
          appendLines([
            { text: `--- CONTACTS: @${uname} ---`, level: 'milestone', stage: 'system' },
            { text: `Phone           : ${phone.display} ${phone.isAvailable ? phone.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Email           : ${email.display} ${email.isAvailable ? email.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Belonging Number: ${belonging.display} ${belonging.isAvailable ? belonging.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Website         : ${web.display} ${web.isAvailable ? web.tag : ''}`, level: 'data', stage: 'system' },
          ]);
          return;
        }

        case '/location': {
          const uname = getInspectionTarget();
          if (!uname) {
            appendSystemLine('[ERROR] No target selected.', 'error');
            return;
          }
          const { record, source } = resolveProfileData(uname, customRecords);
          const city = formatFieldValue(record?.city, source);
          const country = formatFieldValue(record?.country, source);
          const loc = formatFieldValue(record?.location, source);
          appendLines([
            { text: `--- LOCATION: @${uname} ---`, level: 'milestone', stage: 'system' },
            { text: `City    : ${city.display} ${city.isAvailable ? city.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Country : ${country.display} ${country.isAvailable ? country.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Location: ${loc.display} ${loc.isAvailable ? loc.tag : ''}`, level: 'data', stage: 'system' },
          ]);
          return;
        }

        case '/accounts': {
          const uname = getInspectionTarget();
          if (!uname) {
            appendSystemLine('[ERROR] No target selected.', 'error');
            return;
          }
          const { record, source } = resolveProfileData(uname, customRecords);
          const other = formatFieldValue(record?.otherInstagramAccounts, source);
          const web = formatFieldValue(record?.website, source);
          appendLines([
            { text: `--- CONNECTED ACCOUNTS: @${uname} ---`, level: 'milestone', stage: 'system' },
            { text: `Other Instagram Accounts: ${other.display} ${other.isAvailable ? other.tag : ''}`, level: 'data', stage: 'system' },
            { text: `Website                 : ${web.display} ${web.isAvailable ? web.tag : ''}`, level: 'data', stage: 'system' },
          ]);
          return;
        }

        case '/report': {
          const uname = getInspectionTarget();
          if (!uname) {
            appendSystemLine('[ERROR] No target available for report. Enter /username first.', 'error');
            return;
          }
          setSelectedTarget(uname);
          setView('report');
          return;
        }

        case '/reset': {
          handleResetSession();
          return;
        }
      }
    }

    // Multi-word unknown slash command (e.g. "/foo bar") -> invalid command
    if (parts.length > 1) {
      appendSystemLine(
        `[INVALID COMMAND] "${trimmed}" is not a recognized command. Type /help for valid commands.`,
        'error',
        true
      );
      return;
    }

    // Single-token /username command (e.g. /boy, /gamer123, /holkar_ai, /user001)
    const candidateHandle = trimmed.slice(1);
    handleUsernameCommand(candidateHandle);
  };

  // 1. Settings Selection Menu (Does NOT open any setting automatically)
  if (view === 'settings-menu') {
    return (
      <SettingsMenuScreen
        showScanlines={settings.showScanlines}
        onSelectOption={(tab) => {
          setSecretTab(tab);
          setView('settings-panel');
        }}
        onBackToTerminal={() => setView('workstation')}
      />
    );
  }

  // 2. Single Selected Settings Panel
  if (view === 'settings-panel') {
    return (
      <SecretSettingsScreen
        activeTab={secretTab}
        targets={targets}
        selectedTarget={selectedTarget}
        customRecords={customRecords}
        settings={settings}
        showScanlines={settings.showScanlines}
        onSaveRecord={(uname, rec) => {
          setCustomRecords((prev) => ({
            ...prev,
            [uname]: rec,
          }));
        }}
        onDeleteRecord={(uname) => {
          setCustomRecords((prev) => {
            const copy = { ...prev };
            delete copy[uname];
            return copy;
          });
        }}
        onImportRecords={(imported) => {
          setCustomRecords((prev) => ({
            ...prev,
            ...imported,
          }));
        }}
        onAddTargetFromDb={(uname) => {
          commitAddTarget(uname, 'saved');
        }}
        onUpdateSettings={(next) => setSettings(next)}
        onClearAllData={() => {
          stopSimulation(true);
          clearAllLocalData();
          setCustomRecords({});
          setTargets([]);
          setHistory([]);
          setSettings(DEFAULT_SETTINGS);
          setLines(createBootLines());
        }}
        onOpenMenu={() => setView('settings-menu')}
        onBackToTerminal={() => setView('workstation')}
      />
    );
  }

  // 3. Final Details Report Screen
  if (view === 'report') {
    return (
      <FinalReportScreen
        targets={targets}
        initialUsername={selectedTarget}
        customRecords={customRecords}
        showScanlines={settings.showScanlines}
        onBack={() => setView('workstation')}
        onEditInTroubleshoot={(uname) => {
          setSelectedTarget(uname);
          setSecretTab('troubleshoot');
          setView('settings-panel');
        }}
      />
    );
  }

  // 4. Research History Screen
  if (view === 'history') {
    return (
      <HistoryScreen
        history={history}
        showScanlines={settings.showScanlines}
        onLoadTargets={(loadedTargets) => {
          const items: TargetItem[] = loadedTargets.map((u) => ({
            username: u,
            addedAt: new Date().toISOString(),
            stage1Status: 'idle',
            stage2Status: 'idle',
          }));
          setTargets(items);
          setSelectedTarget(items[0]?.username || null);
          setView('workstation');
          appendSystemLine(
            `[HISTORY RESTORED] Loaded ${items.length} target(s): ${loadedTargets
              .map((u) => `@${u}`)
              .join(', ')}`,
            'data',
            true
          );
        }}
        onClearHistory={() => setHistory([])}
        onBack={() => setView('workstation')}
      />
    );
  }

  // 5. Primary 3-Zone Terminal Workstation (TOP, CENTER, BOTTOM)
  const stage1CompletedAny = targets.some((t) => t.stage1Status === 'completed');
  const stage2CompletedAny = targets.some((t) => t.stage2Status === 'completed');
  const progressPercent =
    totalOpCount > 0 ? Math.min(100, (currentOpCount / totalOpCount) * 100) : 0;

  return (
    <>
      <TerminalPanel
        lines={lines}
        targets={targets}
        selectedTarget={selectedTarget}
        isRunning={isRunning}
        activeStage={activeStage}
        progressPercent={progressPercent}
        currentOpCount={currentOpCount}
        totalOpCount={totalOpCount}
        etaSeconds={etaSeconds}
        stage1Completed={stage1CompletedAny}
        stage2Completed={stage2CompletedAny}
        autoScroll={settings.autoScroll}
        showScanlines={settings.showScanlines}
        cursorStyle={settings.cursorStyle}
        onSelectTarget={setSelectedTarget}
        onRemoveTarget={handleRemoveTarget}
        onExecuteCommand={handleExecuteCommand}
        onRunResearch={() => startSimulationStage(1)}
        onStopSimulation={() => stopSimulation(false)}
        onClearTerminal={handleClearTerminal}
        onResetSession={handleResetSession}
        onOpenSettingsMenu={() => setView('settings-menu')}
        onOpenReport={() => setView('report')}
        onOpenHistory={() => setView('history')}
        onExportTxt={() => handleExportTxt()}
        onCopyReport={() => handleCopyReport()}
      />

      {pendingWarningTarget && (
        <SystemRequirementWarning
          username={pendingWarningTarget}
          showScanlines={settings.showScanlines}
          onContinueDemo={handleConfirmWarningDemo}
          onCancel={handleCancelWarningDemo}
        />
      )}
    </>
  );
}
