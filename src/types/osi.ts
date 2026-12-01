export type DataProvenance = 'configured' | 'public_dataset' | 'none';

export interface ProfileRecord {
  username: string;
  fullName: string;
  displayName: string;
  biography: string;
  phoneNumber: string;
  emailAddress: string;
  city: string;
  country: string;
  location: string;
  belongingNumber: string;
  otherInstagramAccounts: string;
  website: string;
  businessInformation: string;
  additionalNotes: string;
  dataSource: 'configured' | 'public_dataset';
  classification: string;
  updatedAt: string;
}

export type StageStatus = 'idle' | 'running' | 'completed';

export interface TargetItem {
  username: string;
  addedAt: string;
  stage1Status: StageStatus;
  stage2Status: StageStatus;
  stage1CompletedAt?: string;
  stage2CompletedAt?: string;
}

export type TerminalLineLevel =
  | 'info'
  | 'milestone'
  | 'success'
  | 'warn'
  | 'error'
  | 'command'
  | 'data';

export interface TerminalLine {
  id: string;
  timestamp: string;
  opId?: string;
  indexLabel?: string;
  text: string;
  level: TerminalLineLevel;
  stage?: 1 | 2 | 'system';
  animateTyping?: boolean;
}

export type CursorStyle = 'block' | 'underscore' | 'bar';

export interface SimulationSettings {
  stage1DurationSec: number; // Strictly 120–180s (default 150s = 2m30s)
  stage2DurationSec: number; // Strictly 30–60s (default 45s)
  opIdPrefix: string;
  autoScroll: boolean;
  showScanlines: boolean;
  cursorStyle: CursorStyle;
  batchSize: number;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  targets: string[];
  stage: 1 | 2;
  durationSec: number;
  operationCount: number;
}

export type SecretTabId =
  | 'troubleshoot'
  | 'profile'
  | 'contact'
  | 'location'
  | 'accounts'
  | 'database'
  | 'advanced';

export type AppView =
  | 'workstation'
  | 'settings-menu'
  | 'settings-panel'
  | 'report'
  | 'history';

export const EMPTY_PROFILE_FIELDS = (username: string): ProfileRecord => ({
  username,
  fullName: '',
  displayName: '',
  biography: '',
  phoneNumber: '',
  emailAddress: '',
  city: '',
  country: '',
  location: '',
  belongingNumber: '',
  otherInstagramAccounts: '',
  website: '',
  businessInformation: '',
  additionalNotes: '',
  dataSource: 'configured',
  classification: 'UNCLASSIFIED / MANUAL TEST RECORD',
  updatedAt: new Date().toISOString(),
});
