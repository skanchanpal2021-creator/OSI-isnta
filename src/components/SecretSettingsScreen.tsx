import React, { useEffect, useState } from 'react';
import { PUBLIC_TEST_DATASETS } from '../data/publicDatasets';
import {
  CursorStyle,
  EMPTY_PROFILE_FIELDS,
  ProfileRecord,
  SecretTabId,
  SimulationSettings,
  TargetItem,
} from '../types/osi';
import { normalizeUsername } from '../utils/simulationLogs';
import { clampSettings, DEFAULT_SETTINGS } from '../utils/storage';

interface SecretSettingsScreenProps {
  activeTab: SecretTabId;
  targets: TargetItem[];
  selectedTarget: string | null;
  customRecords: Record<string, ProfileRecord>;
  settings: SimulationSettings;
  showScanlines: boolean;
  onSaveRecord: (username: string, record: ProfileRecord) => void;
  onDeleteRecord: (username: string) => void;
  onImportRecords: (records: Record<string, ProfileRecord>) => void;
  onAddTargetFromDb: (username: string) => void;
  onUpdateSettings: (next: SimulationSettings) => void;
  onClearAllData: () => void;
  onOpenMenu: () => void;
  onBackToTerminal: () => void;
}

const SECTION_TITLES: Record<SecretTabId, string> = {
  profile: '[01] PROFILE INFORMATION',
  contact: '[02] CONTACT INFORMATION',
  location: '[03] LOCATION INFORMATION',
  troubleshoot: '[04] MAIN TROUBLESHOOT',
  accounts: '[05] CONNECTED ACCOUNTS',
  database: '[06] CUSTOM DATABASE',
  advanced: '[07] ADVANCED CONFIGURATION',
};

export const SecretSettingsScreen: React.FC<SecretSettingsScreenProps> = ({
  activeTab,
  targets,
  selectedTarget,
  customRecords,
  settings,
  showScanlines,
  onSaveRecord,
  onDeleteRecord,
  onImportRecords,
  onAddTargetFromDb,
  onUpdateSettings,
  onClearAllData,
  onOpenMenu,
  onBackToTerminal,
}) => {
  const allUsernames = Array.from(
    new Set([
      ...targets.map((t) => t.username),
      ...Object.keys(customRecords),
      ...Object.keys(PUBLIC_TEST_DATASETS),
    ])
  );

  const [activeUsername, setActiveUsername] = useState<string>(
    selectedTarget || allUsernames[0] || 'test_target'
  );
  const [newUsernameInput, setNewUsernameInput] = useState('');
  const [draft, setDraft] = useState<ProfileRecord>(() => {
    const key = normalizeUsername(selectedTarget || allUsernames[0] || 'test_target');
    return customRecords[key]
      ? { ...customRecords[key] }
      : PUBLIC_TEST_DATASETS[key]
      ? { ...PUBLIC_TEST_DATASETS[key], dataSource: 'configured' }
      : EMPTY_PROFILE_FIELDS(key);
  });

  const [isEditing, setIsEditing] = useState<boolean>(
    () => !Boolean(customRecords[normalizeUsername(activeUsername)])
  );
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: 'success' | 'warn' | 'error';
    text: string;
  } | null>(null);

  const [handleToAdd, setHandleToAdd] = useState('');
  const [dbFilter, setDbFilter] = useState('');
  const [importJsonText, setImportJsonText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [advDraft, setAdvDraft] = useState<SimulationSettings>(settings);

  useEffect(() => {
    setAdvDraft(settings);
  }, [settings]);

  const loadTargetIntoDraft = (uname: string) => {
    const key = normalizeUsername(uname);
    if (!key) return;
    setActiveUsername(key);
    if (customRecords[key]) {
      setDraft({ ...customRecords[key] });
      setIsEditing(false);
    } else if (PUBLIC_TEST_DATASETS[key]) {
      setDraft({ ...PUBLIC_TEST_DATASETS[key], dataSource: 'configured' });
      setIsEditing(true);
    } else {
      setDraft(EMPTY_PROFILE_FIELDS(key));
      setIsEditing(true);
    }
    setFeedbackMsg(null);
  };

  useEffect(() => {
    if (selectedTarget && normalizeUsername(selectedTarget) !== activeUsername) {
      loadTargetIntoDraft(selectedTarget);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTarget]);

  const handleFieldChange = (field: keyof ProfileRecord, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    const cleanKey = normalizeUsername(draft.username || activeUsername);
    if (!cleanKey) {
      setFeedbackMsg({ type: 'error', text: '[ERROR] Target username cannot be empty.' });
      return;
    }
    const recordToSave: ProfileRecord = {
      ...draft,
      username: cleanKey,
      dataSource: 'configured',
      updatedAt: new Date().toISOString(),
    };
    onSaveRecord(cleanKey, recordToSave);
    setActiveUsername(cleanKey);
    setDraft(recordToSave);
    setIsEditing(false);
    setFeedbackMsg({
      type: 'success',
      text: `[SAVED] Record for @${cleanKey} persisted to local test database.`,
    });
  };

  const handleEdit = () => {
    setIsEditing(true);
    setFeedbackMsg({
      type: 'warn',
      text: `[EDIT MODE] Fields unlocked for @${activeUsername}.`,
    });
  };

  const handleReset = () => {
    setDraft(EMPTY_PROFILE_FIELDS(activeUsername));
    setIsEditing(true);
    setFeedbackMsg({
      type: 'warn',
      text: `[RESET] Form cleared for @${activeUsername}. Click SAVE to store or DELETE to remove.`,
    });
  };

  const handleDelete = () => {
    onDeleteRecord(activeUsername);
    setDraft(EMPTY_PROFILE_FIELDS(activeUsername));
    setIsEditing(true);
    setFeedbackMsg({
      type: 'error',
      text: `[DELETED] Removed local configuration for @${activeUsername}.`,
    });
  };

  const handleSelectOrCreateUsername = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeUsername(newUsernameInput);
    if (!cleaned) return;
    loadTargetIntoDraft(cleaned);
    setNewUsernameInput('');
  };

  const renderTargetSelectorBar = () => (
    <div className="border border-[#00FF41]/30 bg-[#020502] p-3 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex-1 min-w-[180px] space-y-1">
          <label
            htmlFor="secret-target-select"
            className="block text-[11px] text-[#4ADE80]/80"
          >
            TARGET USERNAME RECORD:
          </label>
          <select
            id="secret-target-select"
            value={activeUsername}
            onChange={(e) => loadTargetIntoDraft(e.target.value)}
            className="w-full min-h-[36px] bg-black border border-[#00FF41]/40 px-2.5 py-1 text-xs text-[#00FF41] focus:outline-none focus:border-[#00FF41]"
          >
            {!allUsernames.includes(activeUsername) && (
              <option value={activeUsername}>@{activeUsername} [NEW]</option>
            )}
            {allUsernames.map((uname) => (
              <option key={uname} value={uname}>
                @{uname}{' '}
                {customRecords[uname]
                  ? '[SAVED]'
                  : PUBLIC_TEST_DATASETS[uname]
                  ? '[PUBLIC DATASET]'
                  : '[QUEUED]'}
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleSelectOrCreateUsername} className="flex gap-1.5">
          <input
            type="text"
            value={newUsernameInput}
            onChange={(e) => setNewUsernameInput(e.target.value)}
            placeholder="load / create @handle"
            autoCapitalize="none"
            spellCheck={false}
            className="min-h-[36px] w-40 sm:w-48 bg-black border border-[#00FF41]/35 px-2.5 py-1 text-xs text-[#00FF41] placeholder-[#4ADE80]/40 focus:outline-none focus:border-[#00FF41]"
          />
          <button
            type="submit"
            className="min-h-[36px] px-3 py-1 border border-[#00FF41]/55 hover:bg-[#00FF41] hover:text-black text-[11px] font-bold text-[#00FF41] whitespace-nowrap cursor-pointer"
          >
            LOAD
          </button>
        </form>
      </div>

      {/* Terminal Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#00FF41]/20 text-xs">
        <span className="text-[11px] text-[#4ADE80]/80">
          STATUS:{' '}
          <strong className="text-[#00FF41]">
            {isEditing ? 'EDITING UNLOCKED' : 'SAVED / READ-ONLY'}
          </strong>
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleSave}
            className="px-3 py-1 bg-[#00FF41] hover:bg-[#22FF66] text-black text-[11px] font-bold cursor-pointer"
          >
            SAVE
          </button>
          <button
            type="button"
            onClick={handleEdit}
            disabled={isEditing}
            className="px-3 py-1 border border-[#00FF41]/55 hover:bg-[#00FF41]/15 disabled:opacity-40 text-[#00FF41] text-[11px] font-bold cursor-pointer disabled:cursor-not-allowed"
          >
            EDIT
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1 border border-amber-400/50 hover:bg-amber-400/15 text-amber-300 text-[11px] font-bold cursor-pointer"
          >
            RESET
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="px-3 py-1 border border-red-500/60 hover:bg-red-500/20 text-red-300 text-[11px] font-bold cursor-pointer"
          >
            DELETE
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div
          role="status"
          className={`text-xs px-3 py-1.5 border ${
            feedbackMsg.type === 'success'
              ? 'border-[#00FF41]/50 bg-[#00FF41]/10 text-[#00FF41]'
              : feedbackMsg.type === 'warn'
              ? 'border-amber-400/50 bg-amber-400/10 text-amber-300'
              : 'border-red-500/50 bg-red-500/10 text-red-300'
          }`}
        >
          {feedbackMsg.text}
        </div>
      )}
    </div>
  );

  const renderField = (
    label: string,
    field: keyof ProfileRecord,
    placeholder: string,
    multiline = false
  ) => {
    const disabled = !isEditing;
    return (
      <div className="space-y-1">
        <label className="flex items-center justify-between text-[11px] text-[#4ADE80]/85">
          <span>{label}</span>
          <span className="text-[10px] text-[#4ADE80]/60">
            {String(draft[field] || '').trim() ? '[CONFIGURED DATA]' : '[NOT AVAILABLE]'}
          </span>
        </label>
        {multiline ? (
          <textarea
            rows={2}
            value={String(draft[field] ?? '')}
            disabled={disabled}
            onChange={(e) => handleFieldChange(field, e.target.value)}
            placeholder={placeholder}
            className="w-full bg-black border border-[#00FF41]/35 disabled:border-[#00FF41]/15 disabled:text-[#86EFAC]/75 px-2.5 py-1.5 text-xs text-[#00FF41] placeholder-[#4ADE80]/30 focus:outline-none focus:border-[#00FF41]"
          />
        ) : (
          <input
            type="text"
            value={String(draft[field] ?? '')}
            disabled={disabled}
            onChange={(e) => handleFieldChange(field, e.target.value)}
            placeholder={placeholder}
            className="w-full min-h-[36px] bg-black border border-[#00FF41]/35 disabled:border-[#00FF41]/15 disabled:text-[#86EFAC]/75 px-2.5 py-1 text-xs text-[#00FF41] placeholder-[#4ADE80]/30 focus:outline-none focus:border-[#00FF41]"
          />
        )}
      </div>
    );
  };

  const linkedList = (draft.otherInstagramAccounts || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const addConnectedHandle = () => {
    if (!isEditing) return;
    const cleaned = handleToAdd.trim();
    if (!cleaned) return;
    const formatted = cleaned.startsWith('@') ? cleaned : `@${cleaned}`;
    if (!linkedList.includes(formatted)) {
      handleFieldChange('otherInstagramAccounts', [...linkedList, formatted].join(', '));
    }
    setHandleToAdd('');
  };

  const removeConnectedHandle = (handle: string) => {
    if (!isEditing) return;
    handleFieldChange(
      'otherInstagramAccounts',
      linkedList.filter((h) => h !== handle).join(', ')
    );
  };

  const databaseEntries = [
    ...Object.entries(customRecords).map(([key, record]) => ({
      key,
      record,
      origin: 'Configured' as const,
    })),
    ...Object.entries(PUBLIC_TEST_DATASETS)
      .filter(([key]) => !customRecords[key])
      .map(([key, record]) => ({
        key,
        record,
        origin: 'Public Dataset' as const,
      })),
  ].filter(({ key, record }) => {
    const q = dbFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      key.toLowerCase().includes(q) ||
      record.fullName.toLowerCase().includes(q) ||
      record.displayName.toLowerCase().includes(q) ||
      record.city.toLowerCase().includes(q) ||
      record.country.toLowerCase().includes(q)
    );
  });

  const handleExportDatabase = () => {
    const payload = JSON.stringify(customRecords, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'osi_custom_database.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportDatabase = () => {
    try {
      const parsed = JSON.parse(importJsonText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setFeedbackMsg({ type: 'error', text: '[ERROR] Invalid JSON object format.' });
        return;
      }
      const sanitized: Record<string, ProfileRecord> = {};
      for (const [k, v] of Object.entries(parsed)) {
        const key = normalizeUsername(k);
        if (!key || !v || typeof v !== 'object') continue;
        const val = v as Partial<ProfileRecord>;
        sanitized[key] = {
          ...EMPTY_PROFILE_FIELDS(key),
          ...val,
          username: key,
          dataSource: 'configured',
          updatedAt: new Date().toISOString(),
        };
      }
      onImportRecords(sanitized);
      setImportJsonText('');
      setShowImportBox(false);
      setFeedbackMsg({
        type: 'success',
        text: `[IMPORTED] Merged ${Object.keys(sanitized).length} record(s) into local database.`,
      });
    } catch {
      setFeedbackMsg({ type: 'error', text: '[ERROR] Failed to parse JSON.' });
    }
  };

  return (
    <div
      className={`h-[100dvh] w-full bg-black text-[#00FF41] flex flex-col overflow-hidden ${
        showScanlines ? 'terminal-scanlines' : ''
      }`}
    >
      {/* TOP BAR */}
      <header className="border-b border-[#00FF41]/30 bg-black px-3 sm:px-5 py-2 flex items-center justify-between gap-2 shrink-0 text-xs">
        <div className="min-w-0 flex items-center gap-2">
          <span className="font-bold tracking-wider text-[#00FF41] truncate">
            {SECTION_TITLES[activeTab]}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenMenu}
            className="px-2.5 py-1 border border-[#00FF41]/40 hover:bg-[#00FF41]/15 text-[#4ADE80] text-[11px] font-bold whitespace-nowrap cursor-pointer"
          >
            CONFIG MENU
          </button>
          <button
            type="button"
            onClick={onBackToTerminal}
            className="px-2.5 py-1 border border-[#00FF41] hover:bg-[#00FF41] hover:text-black text-[#00FF41] text-[11px] font-bold whitespace-nowrap cursor-pointer"
          >
            BACK TO TERMINAL
          </button>
        </div>
      </header>

      {/* SINGLE SELECTED SETTINGS SECTION */}
      <main className="flex-1 min-h-0 overflow-y-auto terminal-scrollbar p-3 sm:p-5">
        <div className="max-w-5xl mx-auto space-y-4">
          {activeTab !== 'database' && activeTab !== 'advanced' && renderTargetSelectorBar()}

          {activeTab === 'troubleshoot' && (
            <section className="border border-[#00FF41]/30 bg-[#020502] p-4 space-y-3">
              <div className="border-b border-[#00FF41]/20 pb-2">
                <h2 className="text-xs sm:text-sm font-bold text-[#00FF41]">
                  MAIN TROUBLESHOOT — MANUAL RECORD CONFIGURATION (@{activeUsername})
                </h2>
                <p className="text-[11px] text-[#4ADE80]/75 mt-0.5">
                  Configure only manually provided or authorized test data. Leave blank for [NOT AVAILABLE].
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {renderField('Full Name', 'fullName', 'Enter full name')}
                {renderField('Username', 'username', 'target_username')}
                {renderField('Display Name', 'displayName', 'Enter display name')}
                {renderField('Phone', 'phoneNumber', 'Manual test phone')}
                {renderField('Email', 'emailAddress', 'Manual test email')}
                {renderField('City', 'city', 'e.g. Seattle')}
                {renderField('Country', 'country', 'e.g. United States')}
                {renderField('Location', 'location', 'Manual location note')}
                {renderField('Belonging Number', 'belongingNumber', 'Reference number')}
                {renderField('Website', 'website', 'https://example.org')}
                {renderField('Business Information', 'businessInformation', 'Organization / category')}
                {renderField(
                  'Other Instagram Accounts',
                  'otherInstagramAccounts',
                  '@alt_one, @alt_two'
                )}
                <div className="sm:col-span-2 lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {renderField('Biography', 'biography', 'Configured profile bio...', true)}
                  {renderField('Additional Notes', 'additionalNotes', 'Operator research notes...', true)}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'profile' && (
            <section className="border border-[#00FF41]/30 bg-[#020502] p-4 space-y-3">
              <h2 className="text-xs sm:text-sm font-bold text-[#00FF41] border-b border-[#00FF41]/20 pb-2">
                PROFILE INFORMATION (@{activeUsername})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {renderField('Username', 'username', 'target_username')}
                {renderField('Full Name', 'fullName', 'Enter full name')}
                {renderField('Display Name', 'displayName', 'Enter display name')}
                {renderField('Business Information', 'businessInformation', 'Business / category')}
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-[11px] text-[#4ADE80]/85">
                    Profile Classification
                  </label>
                  <select
                    value={draft.classification}
                    disabled={!isEditing}
                    onChange={(e) => handleFieldChange('classification', e.target.value)}
                    className="w-full min-h-[36px] bg-black border border-[#00FF41]/35 disabled:opacity-60 px-2.5 py-1 text-xs text-[#00FF41] focus:outline-none focus:border-[#00FF41]"
                  >
                    <option value="UNCLASSIFIED / MANUAL TEST RECORD">
                      UNCLASSIFIED / MANUAL TEST RECORD
                    </option>
                    <option value="PUBLIC TEST DATASET · EDUCATIONAL">
                      PUBLIC TEST DATASET · EDUCATIONAL
                    </option>
                    <option value="CREATOR / PUBLIC FIGURE TEST">
                      CREATOR / PUBLIC FIGURE TEST
                    </option>
                    <option value="BUSINESS / ORGANIZATION TEST">
                      BUSINESS / ORGANIZATION TEST
                    </option>
                    <option value="RESEARCH SANDBOX FIXTURE">
                      RESEARCH SANDBOX FIXTURE
                    </option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  {renderField('Biography', 'biography', 'Profile biography...', true)}
                </div>
                <div className="sm:col-span-2">
                  {renderField('Additional Notes', 'additionalNotes', 'Research notes...', true)}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'contact' && (
            <section className="border border-[#00FF41]/30 bg-[#020502] p-4 space-y-3">
              <h2 className="text-xs sm:text-sm font-bold text-[#00FF41] border-b border-[#00FF41]/20 pb-2">
                CONTACT INFORMATION (@{activeUsername})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {renderField('Phone', 'phoneNumber', 'Manual test phone number')}
                {renderField('Email', 'emailAddress', 'Manual test email address')}
                {renderField('Belonging Number', 'belongingNumber', 'Manual reference number')}
                {renderField('Website', 'website', 'https://example.org')}
              </div>
            </section>
          )}

          {activeTab === 'location' && (
            <section className="border border-[#00FF41]/30 bg-[#020502] p-4 space-y-3">
              <h2 className="text-xs sm:text-sm font-bold text-[#00FF41] border-b border-[#00FF41]/20 pb-2">
                LOCATION INFORMATION (@{activeUsername})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {renderField('City', 'city', 'e.g. Berlin')}
                {renderField('Country', 'country', 'e.g. Germany')}
                <div className="sm:col-span-2">
                  {renderField('Location', 'location', 'Manual location note (optional)')}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'accounts' && (
            <section className="border border-[#00FF41]/30 bg-[#020502] p-4 space-y-3">
              <h2 className="text-xs sm:text-sm font-bold text-[#00FF41] border-b border-[#00FF41]/20 pb-2">
                CONNECTED ACCOUNTS (@{activeUsername})
              </h2>
              {renderField('Website', 'website', 'https://example.org')}
              <div className="space-y-1.5">
                <label className="block text-[11px] text-[#4ADE80]/85">
                  Add Secondary Instagram Handle
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={handleToAdd}
                    disabled={!isEditing}
                    onChange={(e) => setHandleToAdd(e.target.value)}
                    placeholder="@secondary_handle"
                    className="flex-1 min-h-[36px] bg-black border border-[#00FF41]/35 disabled:opacity-50 px-2.5 py-1 text-xs text-[#00FF41] focus:outline-none focus:border-[#00FF41]"
                  />
                  <button
                    type="button"
                    disabled={!isEditing}
                    onClick={addConnectedHandle}
                    className="px-3 py-1 border border-[#00FF41] bg-[#00FF41]/15 hover:bg-[#00FF41] hover:text-black disabled:opacity-40 text-xs font-bold cursor-pointer"
                  >
                    ADD
                  </button>
                </div>
              </div>

              <div className="border border-[#00FF41]/25 bg-black p-2.5 space-y-1.5 text-xs">
                <div className="text-[11px] text-[#4ADE80]/80">
                  LINKED HANDLES ({linkedList.length})
                </div>
                {linkedList.length === 0 ? (
                  <p className="text-[#4ADE80]/50">[NOT AVAILABLE]</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {linkedList.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-2 border border-[#00FF41]/35 px-2 py-1 text-xs"
                      >
                        <span>{h}</span>
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => removeConnectedHandle(h)}
                            className="text-red-400 hover:text-red-300 font-bold cursor-pointer"
                          >
                            x
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {renderField(
                'Other Instagram Accounts (Comma Separated)',
                'otherInstagramAccounts',
                '@alt_one, @alt_two'
              )}
            </section>
          )}

          {activeTab === 'database' && (
            <section className="border border-[#00FF41]/30 bg-[#020502] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#00FF41]/20 pb-2">
                <h2 className="text-xs sm:text-sm font-bold text-[#00FF41]">
                  CUSTOM DATABASE — LOCAL & PUBLIC TEST RECORDS
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImportBox((v) => !v)}
                    className="px-2.5 py-1 border border-[#00FF41]/50 hover:bg-[#00FF41]/15 text-[11px] font-bold cursor-pointer"
                  >
                    {showImportBox ? 'CLOSE IMPORT' : 'IMPORT JSON'}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportDatabase}
                    className="px-2.5 py-1 border border-[#00FF41]/50 hover:bg-[#00FF41]/15 text-[11px] font-bold cursor-pointer"
                  >
                    EXPORT JSON
                  </button>
                </div>
              </div>

              {feedbackMsg && (
                <div className="text-xs px-3 py-1.5 border border-[#00FF41]/50 bg-[#00FF41]/10">
                  {feedbackMsg.text}
                </div>
              )}

              {showImportBox && (
                <div className="border border-[#00FF41]/30 bg-black p-3 space-y-2">
                  <textarea
                    rows={4}
                    value={importJsonText}
                    onChange={(e) => setImportJsonText(e.target.value)}
                    placeholder='{"boy": {"fullName": "Test Target", "city": "Austin"}}'
                    className="w-full bg-[#020502] border border-[#00FF41]/35 p-2 text-xs text-[#00FF41] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleImportDatabase}
                    className="px-3 py-1 bg-[#00FF41] text-black text-xs font-bold cursor-pointer"
                  >
                    MERGE JSON
                  </button>
                </div>
              )}

              <input
                type="text"
                value={dbFilter}
                onChange={(e) => setDbFilter(e.target.value)}
                placeholder="Filter records by username, name, city..."
                className="w-full min-h-[36px] bg-black border border-[#00FF41]/35 px-2.5 py-1 text-xs text-[#00FF41] placeholder-[#4ADE80]/40 focus:outline-none focus:border-[#00FF41]"
              />

              <div className="overflow-x-auto border border-[#00FF41]/25">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#050c05] text-[#4ADE80] border-b border-[#00FF41]/25">
                    <tr>
                      <th className="py-2 px-3">HANDLE</th>
                      <th className="py-2 px-3">NAME</th>
                      <th className="py-2 px-3">ORIGIN</th>
                      <th className="py-2 px-3 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#00FF41]/15 bg-black">
                    {databaseEntries.map(({ key, record, origin }) => (
                      <tr key={key} className="hover:bg-[#050c05]">
                        <td className="py-2 px-3 font-bold text-[#00FF41]">@{key}</td>
                        <td className="py-2 px-3 text-[#86EFAC]">
                          {record.displayName || record.fullName || '[NOT AVAILABLE]'}
                        </td>
                        <td className="py-2 px-3 text-[#4ADE80]/80">
                          {origin === 'Configured' ? '[SAVED]' : '[PUBLIC DATASET]'}
                        </td>
                        <td className="py-2 px-3 text-right space-x-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              onAddTargetFromDb(key);
                              setFeedbackMsg({
                                type: 'success',
                                text: `[QUEUED] Added @${key} to terminal target queue.`,
                              });
                            }}
                            className="text-[#00FF41] hover:underline cursor-pointer"
                          >
                            QUEUE
                          </button>
                          {origin === 'Configured' && (
                            <button
                              type="button"
                              onClick={() => onDeleteRecord(key)}
                              className="text-red-400 hover:underline cursor-pointer"
                            >
                              DELETE
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'advanced' && (
            <section className="border border-[#00FF41]/30 bg-[#020502] p-4 space-y-4">
              <h2 className="text-xs sm:text-sm font-bold text-[#00FF41] border-b border-[#00FF41]/20 pb-2">
                ADVANCED CONFIGURATION — SIMULATION TIMING & TERMINAL
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[#4ADE80]">
                    <span>Stage 1 Duration (2–3m)</span>
                    <span className="tabular-nums text-[#00FF41] font-bold">
                      {advDraft.stage1DurationSec}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min={120}
                    max={180}
                    step={5}
                    value={advDraft.stage1DurationSec}
                    onChange={(e) =>
                      setAdvDraft((p) => ({ ...p, stage1DurationSec: Number(e.target.value) }))
                    }
                    className="w-full accent-[#00FF41] cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[#4ADE80]">
                    <span>Stage 2 Duration (30–60s)</span>
                    <span className="tabular-nums text-[#00FF41] font-bold">
                      {advDraft.stage2DurationSec}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={60}
                    step={5}
                    value={advDraft.stage2DurationSec}
                    onChange={(e) =>
                      setAdvDraft((p) => ({ ...p, stage2DurationSec: Number(e.target.value) }))
                    }
                    className="w-full accent-[#00FF41] cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] text-[#4ADE80]">Operation ID Prefix</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={advDraft.opIdPrefix}
                    onChange={(e) =>
                      setAdvDraft((p) => ({ ...p, opIdPrefix: e.target.value.toUpperCase() }))
                    }
                    className="w-full min-h-[36px] bg-black border border-[#00FF41]/35 px-2.5 py-1 text-xs text-[#00FF41]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] text-[#4ADE80]">Cursor Style</label>
                  <select
                    value={advDraft.cursorStyle}
                    onChange={(e) =>
                      setAdvDraft((p) => ({ ...p, cursorStyle: e.target.value as CursorStyle }))
                    }
                    className="w-full min-h-[36px] bg-black border border-[#00FF41]/35 px-2.5 py-1 text-xs text-[#00FF41]"
                  >
                    <option value="block">Solid Block (█)</option>
                    <option value="underscore">Underscore (_)</option>
                    <option value="bar">Vertical Bar (|)</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={advDraft.autoScroll}
                    onChange={(e) =>
                      setAdvDraft((p) => ({ ...p, autoScroll: e.target.checked }))
                    }
                    className="accent-[#00FF41]"
                  />
                  <span>Auto-Scroll Terminal</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={advDraft.showScanlines}
                    onChange={(e) =>
                      setAdvDraft((p) => ({ ...p, showScanlines: e.target.checked }))
                    }
                    className="accent-[#00FF41]"
                  />
                  <span>CRT Scanline Texture</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#00FF41]/20">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const clamped = clampSettings(advDraft);
                      setAdvDraft(clamped);
                      onUpdateSettings(clamped);
                      setFeedbackMsg({
                        type: 'success',
                        text: '[SAVED] Advanced settings applied.',
                      });
                    }}
                    className="px-3.5 py-1.5 bg-[#00FF41] text-black text-xs font-bold cursor-pointer"
                  >
                    SAVE CONFIG
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAdvDraft(DEFAULT_SETTINGS);
                      onUpdateSettings(DEFAULT_SETTINGS);
                      setFeedbackMsg({
                        type: 'warn',
                        text: '[RESET] Defaults restored (150s / 45s).',
                      });
                    }}
                    className="px-3.5 py-1.5 border border-[#00FF41]/50 text-xs font-bold cursor-pointer"
                  >
                    DEFAULTS
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setFeedbackMsg({
                      type: 'error',
                      text: '[WIPED] All local records, targets, and history cleared.',
                    });
                  }}
                  className="px-3.5 py-1.5 border border-red-500/60 text-red-300 text-xs font-bold cursor-pointer"
                >
                  WIPE LOCAL DATA
                </button>
              </div>

              {feedbackMsg && (
                <div className="text-xs px-3 py-1.5 border border-[#00FF41]/50 bg-[#00FF41]/10">
                  {feedbackMsg.text}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
