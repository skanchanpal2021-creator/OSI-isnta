import {
  HistoryEntry,
  ProfileRecord,
  SimulationSettings,
  TargetItem,
} from '../types/osi';

const STORAGE_KEYS = {
  RECORDS: 'osi_insta_custom_records_v1',
  TARGETS: 'osi_insta_targets_v1',
  SETTINGS: 'osi_insta_settings_v1',
  HISTORY: 'osi_insta_history_v1',
};

export const DEFAULT_SETTINGS: SimulationSettings = {
  stage1DurationSec: 150, // 2 minutes 30 seconds (strictly within 2–3 minutes)
  stage2DurationSec: 45, // 45 seconds (strictly within 30–60 seconds)
  opIdPrefix: 'OSI-OP',
  autoScroll: true,
  showScanlines: true,
  cursorStyle: 'block',
  batchSize: 1,
};

export function clampSettings(input: Partial<SimulationSettings>): SimulationSettings {
  const stage1 =
    typeof input.stage1DurationSec === 'number'
      ? Math.min(180, Math.max(120, Math.round(input.stage1DurationSec)))
      : DEFAULT_SETTINGS.stage1DurationSec;

  const stage2 =
    typeof input.stage2DurationSec === 'number'
      ? Math.min(60, Math.max(30, Math.round(input.stage2DurationSec)))
      : DEFAULT_SETTINGS.stage2DurationSec;

  const batchSize =
    typeof input.batchSize === 'number'
      ? Math.min(3, Math.max(1, Math.round(input.batchSize)))
      : DEFAULT_SETTINGS.batchSize;

  const opIdPrefix =
    typeof input.opIdPrefix === 'string' && input.opIdPrefix.trim().length > 0
      ? input.opIdPrefix.trim().toUpperCase().slice(0, 10)
      : DEFAULT_SETTINGS.opIdPrefix;

  const cursorStyle =
    input.cursorStyle === 'underscore' || input.cursorStyle === 'bar' || input.cursorStyle === 'block'
      ? input.cursorStyle
      : DEFAULT_SETTINGS.cursorStyle;

  return {
    stage1DurationSec: stage1,
    stage2DurationSec: stage2,
    opIdPrefix,
    autoScroll: typeof input.autoScroll === 'boolean' ? input.autoScroll : DEFAULT_SETTINGS.autoScroll,
    showScanlines:
      typeof input.showScanlines === 'boolean' ? input.showScanlines : DEFAULT_SETTINGS.showScanlines,
    cursorStyle,
    batchSize,
  };
}

export function loadCustomRecords(): Record<string, ProfileRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECORDS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomRecords(records: Record<string, ProfileRecord>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
  } catch {
    // Ignore quota errors
  }
}

export function loadTargets(): TargetItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TARGETS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Reset any stale 'running' state after page reload
    return parsed.map((t: TargetItem) => ({
      ...t,
      stage1Status: t.stage1Status === 'running' ? 'idle' : t.stage1Status,
      stage2Status: t.stage2Status === 'running' ? 'idle' : t.stage2Status,
    }));
  } catch {
    return [];
  }
}

export function saveTargets(targets: TargetItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TARGETS, JSON.stringify(targets));
  } catch {
    // Ignore quota errors
  }
}

export function loadSettings(): SimulationSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return clampSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: SimulationSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(clampSettings(settings)));
  } catch {
    // Ignore quota errors
  }
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history.slice(0, 50)));
  } catch {
    // Ignore quota errors
  }
}

export function clearAllLocalData(): void {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore
  }
}
