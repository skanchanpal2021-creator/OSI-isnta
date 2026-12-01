import { PUBLIC_TEST_DATASETS } from '../data/publicDatasets';
import { ProfileRecord, TerminalLine, TerminalLineLevel } from '../types/osi';

export function formatTimestamp(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const ms = String(date.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

export function normalizeUsername(input: string): string {
  return input
    .trim()
    .replace(/^@+/, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function resolveProfileData(
  username: string,
  customRecords: Record<string, ProfileRecord>
): { record: ProfileRecord | null; source: 'configured' | 'public_dataset' | 'none' } {
  const key = normalizeUsername(username);
  if (customRecords[key]) {
    return { record: customRecords[key], source: 'configured' };
  }
  if (PUBLIC_TEST_DATASETS[key]) {
    return { record: PUBLIC_TEST_DATASETS[key], source: 'public_dataset' };
  }
  return { record: null, source: 'none' };
}

export interface SimulatedLogTemplate {
  text: string;
  level: TerminalLineLevel;
}

/**
 * Generates EXACTLY 200 distinct, technically styled simulated log lines for Stage 1.
 * No two lines share the same message. Includes all mandatory sequence milestones.
 */
export function buildStage1Lines(
  targets: string[],
  opIdPrefix: string,
  customRecords: Record<string, ProfileRecord>
): Omit<TerminalLine, 'id' | 'timestamp'>[] {
  const targetList = targets.length > 0 ? targets : ['sandbox_target'];
  const pickTarget = (idx: number) => `@${targetList[idx % targetList.length]}`;
  const targetSummary = targetList.map((t) => `@${t}`).join(', ');
  const configuredCount = targetList.filter((t) => Boolean(customRecords[t])).length;
  const publicDatasetCount = targetList.filter(
    (t) => !customRecords[t] && Boolean(PUBLIC_TEST_DATASETS[t])
  ).length;

  const rawMessages: { text: string; level: TerminalLineLevel }[] = [
    // 001 - 020: Core Boot & Target Ingestion
    { text: '[OSI CORE INITIALIZED]', level: 'milestone' },
    { text: 'Allocating isolated client-side research sandbox memory buffer', level: 'info' },
    { text: 'Verifying simulation boundary: private network access disabled', level: 'info' },
    { text: 'Seeding deterministic operation hash generator for session audit', level: 'info' },
    { text: '[RESEARCH ENGINE ONLINE]', level: 'milestone' },
    { text: `Loading permitted public test dataset registry (${Object.keys(PUBLIC_TEST_DATASETS).length} fixtures indexed)`, level: 'info' },
    { text: `Mounting local custom configuration vault (${Object.keys(customRecords).length} operator records available)`, level: 'info' },
    { text: 'Initializing UTF-8 handle normalizer and RFC character validator', level: 'info' },
    { text: '[TARGET RECEIVED]', level: 'milestone' },
    { text: `Queueing ${targetList.length} target handle(s) for sequential profiling: ${targetSummary}`, level: 'data' },
    { text: `Detecting configured records: ${configuredCount} manual / ${publicDatasetCount} public dataset`, level: 'info' },
    { text: 'Generating isolated workspace context per target identifier', level: 'info' },
    { text: 'Checking handle syntax compliance against Instagram username ruleset', level: 'info' },
    { text: 'Computing canonical lowercase hash keys for local dictionary lookup', level: 'info' },
    { text: 'Validating absence of unauthorized external scraping hooks', level: 'info' },
    { text: 'Mounting structured schema mapper for 14-field profile dossier', level: 'info' },
    { text: 'Calibrating non-blocking scheduler frames for responsive UI rendering', level: 'info' },
    { text: 'Binding simulated telemetry pipeline to terminal output stream', level: 'info' },
    { text: 'Verifying local persistence integrity checksum before scan sequence', level: 'info' },
    { text: `Target batch lock acquired for ${pickTarget(0)} and queued peers`, level: 'info' },

    // 021 - 055: Public Profile & Structural Analysis
    { text: '[STARTING PROFILE ANALYSIS]', level: 'milestone' },
    { text: `Opening public profile inspection envelope for ${pickTarget(0)}`, level: 'info' },
    { text: 'Checking public visibility schema flag in simulation manifest', level: 'info' },
    { text: 'Resolving handle character entropy and underscore segmentation', level: 'info' },
    { text: '[CHECKING PUBLIC PROFILE]', level: 'milestone' },
    { text: `Scanning public dataset index for handle match on ${pickTarget(1)}`, level: 'info' },
    { text: 'Evaluating public account namespace collision probability', level: 'info' },
    { text: 'Inspecting profile header descriptor schema slots', level: 'info' },
    { text: 'Auditing display name token length and unicode script boundaries', level: 'info' },
    { text: 'Checking full name field presence in local authorized store', level: 'info' },
    { text: '[ANALYZING PROFILE STRUCTURE]', level: 'milestone' },
    { text: 'Mapping profile hierarchy: identity -> bio -> links -> classification', level: 'info' },
    { text: 'Parsing structural separator patterns in handle nomenclature', level: 'info' },
    { text: 'Evaluating account category slot (Personal / Creator / Business)', level: 'info' },
    { text: `Cross-checking ${pickTarget(2)} against known public archive fixtures`, level: 'info' },
    { text: 'Measuring lexical density of configured biography segment', level: 'info' },
    { text: 'Checking external URL field syntax and protocol scheme formatting', level: 'info' },
    { text: 'Verifying domain syntax on any provided website reference', level: 'info' },
    { text: 'Scanning business information slot for commercial entity indicators', level: 'info' },
    { text: 'Evaluating profile completeness ratio across public-safe attributes', level: 'info' },
    { text: 'Confirming private account endpoints remain strictly untouched', level: 'info' },
    { text: 'Checking multi-target correlation matrix for shared public descriptors', level: 'info' },
    { text: 'Indexing handle substrings for secondary account similarity check', level: 'info' },
    { text: 'Auditing emoji and punctuation distribution in profile metadata', level: 'info' },
    { text: 'Running whitespace normalization across multi-line biography blocks', level: 'info' },
    { text: 'Extracting keyword tokens from public test dataset summary', level: 'info' },
    { text: 'Validating ISO-8601 timestamp format on stored profile metadata', level: 'info' },
    { text: 'Evaluating handle numeric suffix patterns for bot/test heuristics', level: 'info' },
    { text: `Building structural AST node tree for ${pickTarget(0)}`, level: 'info' },
    { text: 'Checking canonical URL slug alignment with normalized username', level: 'info' },
    { text: 'Testing profile record against strict anti-hallucination guardrails', level: 'info' },
    { text: 'Marking unconfigured fields as [NOT AVAILABLE] in memory table', level: 'info' },
    { text: 'Tagging public dataset entries with [PUBLIC TEST DATASET] provenance', level: 'info' },
    { text: 'Tagging operator-supplied entries with [CONFIGURED DATA] provenance', level: 'info' },
    { text: 'Finalizing Stage-1 structural schema verification pass', level: 'success' },

    // 056 - 095: Processing Available Data & Metadata Inspection
    { text: '[PROCESSING AVAILABLE DATA]', level: 'milestone' },
    { text: `Loading serialized record snapshot for ${pickTarget(0)}`, level: 'info' },
    { text: 'Checking localStorage cache partition for operator-authored fields', level: 'info' },
    { text: 'Separating public attributes from manually entered test records', level: 'info' },
    { text: 'Verifying no synthetic phone numbers are generated during processing', level: 'info' },
    { text: 'Verifying no synthetic email addresses are fabricated by engine', level: 'info' },
    { text: 'Verifying no residential street addresses are inferred or guessed', level: 'info' },
    { text: 'Inspecting biography mentions (@handle tokens) for cross-references', level: 'info' },
    { text: 'Scanning biography text for hashtag taxonomy clusters', level: 'info' },
    { text: 'Analyzing language script profile (Latin / Extended / Multilingual)', level: 'info' },
    { text: `Validating metadata integrity checksum for ${pickTarget(1)}`, level: 'info' },
    { text: 'Checking city field availability in authorized record storage', level: 'info' },
    { text: 'Checking country field availability in authorized record storage', level: 'info' },
    { text: 'Validating geographic field hierarchy (City -> Country -> Location)', level: 'info' },
    { text: 'Auditing optional belonging number slot under manual policy rules', level: 'info' },
    { text: 'Checking additional notes field for operator research annotations', level: 'info' },
    { text: 'Sanitizing HTML/script characters from all text fields', level: 'info' },
    { text: 'Computing field population percentage per queued username', level: 'info' },
    { text: 'Building normalized key-value matrix for terminal query commands', level: 'info' },
    { text: 'Populating /profile command cache from validated record buffer', level: 'info' },
    { text: 'Populating /bio command cache from validated biography stream', level: 'info' },
    { text: 'Populating /contacts command cache with explicit provenance flags', level: 'info' },
    { text: 'Populating /location command cache with geographic availability state', level: 'info' },
    { text: 'Populating /accounts command cache with linked handle references', level: 'info' },
    { text: `Checking duplicate target suppression across ${targetList.length} entry(s)`, level: 'info' },
    { text: 'Running deterministic hash comparison on bio text snapshots', level: 'info' },
    { text: 'Evaluating external link domain TLD category (.org / .com / custom)', level: 'info' },
    { text: 'Verifying business metadata formatting for institutional accounts', level: 'info' },
    { text: 'Logging missing data slots cleanly without fallback fabrication', level: 'info' },
    { text: 'Checking operator-configured notes for investigation context tags', level: 'info' },
    { text: 'Reconciling display name casing against canonical lowercase handle', level: 'info' },
    { text: 'Inspecting secondary Instagram account list delimiter formatting', level: 'info' },
    { text: 'Normalizing comma-separated linked account handles', level: 'info' },
    { text: 'Checking contact phone string formatting if manually provided', level: 'info' },
    { text: 'Checking contact email RFC-5322 syntax if manually provided', level: 'info' },
    { text: 'Measuring overall record density across 14 target attributes', level: 'info' },
    { text: 'Encrypting in-memory session state reference pointers', level: 'info' },
    { text: 'Flushing intermediate metadata buffers to staging queue', level: 'info' },
    { text: `Stage-1 data processing pass completed for ${pickTarget(2)}`, level: 'info' },
    { text: 'Confirming zero missing-field hallucinations across staging buffer', level: 'success' },

    // 096 - 140: Cross-Reference Simulation
    { text: '[RUNNING CROSS-REFERENCE SIMULATION]', level: 'milestone' },
    { text: 'Initializing simulated OSINT correlation graph across target queue', level: 'info' },
    { text: `Comparing ${pickTarget(0)} handle signature against public benchmark index`, level: 'info' },
    { text: 'Checking linked Instagram handles for reciprocal reference pairs', level: 'info' },
    { text: 'Running Levenshtein distance check between primary and alternate handles', level: 'info' },
    { text: 'Simulating domain ownership consistency check on provided website', level: 'info' },
    { text: 'Cross-referencing city and country tokens against ISO-3166 lookup', level: 'info' },
    { text: 'Evaluating timezone offset plausibility from configured region data', level: 'info' },
    { text: 'Checking business category alignment with biography keywords', level: 'info' },
    { text: 'Analyzing handle prefix/suffix reuse across connected account slots', level: 'info' },
    { text: 'Simulating public web archive reference check (sandboxed mode)', level: 'info' },
    { text: 'Verifying cross-platform alias consistency in operator notes', level: 'info' },
    { text: 'Scanning multi-target batch for shared website URLs', level: 'info' },
    { text: 'Scanning multi-target batch for shared city/country metadata', level: 'info' },
    { text: 'Scanning multi-target batch for shared organization descriptors', level: 'info' },
    { text: 'Simulating graph edge weights between configured entity nodes', level: 'info' },
    { text: 'Checking handle length distribution against standard platform bounds', level: 'info' },
    { text: 'Evaluating character class transitions (alpha -> digit -> symbol)', level: 'info' },
    { text: 'Auditing URL path structure for link-aggregator signatures', level: 'info' },
    { text: 'Checking whether public test dataset matches selected target key', level: 'info' },
    { text: 'Checking whether manual Secret Settings record overrides public fixture', level: 'info' },
    { text: 'Resolving precedence order: Manual Configured > Public Dataset > None', level: 'info' },
    { text: 'Logging provenance chain for every populated attribute slot', level: 'info' },
    { text: 'Auditing unpopulated attributes to enforce [NOT AVAILABLE] markers', level: 'info' },
    { text: `Computing correlation confidence index for ${pickTarget(1)}`, level: 'info' },
    { text: 'Running simulated namespace collision check on secondary accounts', level: 'info' },
    { text: 'Validating UTF-8 normalization form (NFC) across all correlated strings', level: 'info' },
    { text: 'Checking for trailing whitespace or control character anomalies', level: 'info' },
    { text: 'Cross-checking display name tokens against full name tokens', level: 'info' },
    { text: 'Simulating public metadata freshness verification timestamp', level: 'info' },
    { text: 'Evaluating completeness score of profile vs contact vs location groups', level: 'info' },
    { text: 'Building cross-reference adjacency table in session memory', level: 'info' },
    { text: 'Tagging simulated correlation edges with [SIMULATED RESULT] label', level: 'info' },
    { text: 'Verifying strict separation between real user input and simulated tags', level: 'info' },
    { text: 'Checking batch target index boundaries for overflow protection', level: 'info' },
    { text: 'Simulating rate-limiter compliance delay in virtual OSINT bus', level: 'info' },
    { text: 'Confirming zero live external HTTP requests dispatched to Instagram', level: 'info' },
    { text: 'Recording simulation audit trail to local history buffer', level: 'info' },
    { text: 'Compiling cross-reference findings per target username', level: 'info' },
    { text: 'Cross-reference simulation matrix stabilized', level: 'success' },
    { text: 'Preparing classified output vectors for taxonomy engine', level: 'info' },
    { text: 'Verifying thread-safe state updates for React UI render loop', level: 'info' },
    { text: 'Checking memory footprint of terminal scrollback buffer', level: 'info' },
    { text: 'Garbage-collecting temporary comparison vectors', level: 'info' },
    { text: 'Handing off validated dataset to classification subsystem', level: 'info' },

    // 141 - 175: Classification & Provenance Tagging
    { text: '[CLASSIFYING INFORMATION]', level: 'milestone' },
    { text: 'Applying 3-tier provenance taxonomy: Public / Configured / Simulated', level: 'info' },
    { text: `Classifying identity attributes for ${pickTarget(0)}`, level: 'info' },
    { text: 'Categorizing Full Name and Display Name under Identity Group', level: 'info' },
    { text: 'Categorizing Biography and Notes under Narrative Context Group', level: 'info' },
    { text: 'Categorizing Phone, Email, and Belonging Number under Restricted Contact Group', level: 'info' },
    { text: 'Categorizing City, Country, and Location under Geographic Group', level: 'info' },
    { text: 'Categorizing Other Accounts and Website under Network Graph Group', level: 'info' },
    { text: 'Categorizing Business Info under Commercial Entity Group', level: 'info' },
    { text: 'Assigning [CONFIGURED DATA] badge to manually entered fields', level: 'info' },
    { text: 'Assigning [PUBLIC TEST DATASET] badge to authorized fixture fields', level: 'info' },
    { text: 'Assigning [NOT AVAILABLE] marker to all absent fields', level: 'info' },
    { text: 'Assigning [SIMULATED RESULT] badge to engine telemetry diagnostics', level: 'info' },
    { text: 'Checking if target meets threshold for full 14-field dossier', level: 'info' },
    { text: `Evaluating entity classification label for ${pickTarget(1)}`, level: 'info' },
    { text: 'Assessing public exposure surface based solely on available fields', level: 'info' },
    { text: 'Flagging restricted contact fields when absent to confirm privacy posture', level: 'info' },
    { text: 'Building structured summary rows for multi-target terminal output', level: 'info' },
    { text: 'Generating per-target readiness signature for Stage-2 extraction', level: 'info' },
    { text: 'Validating command dispatcher readiness for /extract all details', level: 'info' },
    { text: 'Registering interactive inspection commands (/profile, /bio, /contacts)', level: 'info' },
    { text: 'Registering geographic & graph commands (/location, /accounts, /report)', level: 'info' },
    { text: 'Verifying TXT export serializer compatibility for all target schemas', level: 'info' },
    { text: 'Verifying clipboard copy formatter for clean plain-text output', level: 'info' },
    { text: 'Running final schema consistency check on classification labels', level: 'info' },
    { text: 'Checking target queue synchronization with Secret Settings store', level: 'info' },
    { text: 'Confirming real-time editability remains active post-classification', level: 'info' },
    { text: 'Writing classification metadata to target state descriptors', level: 'info' },
    { text: 'Auditing character encoding safety for special symbols in bios', level: 'info' },
    { text: 'Checking mobile & desktop viewport layout invariants', level: 'info' },
    { text: 'Locking Stage-1 classification table for report generation', level: 'info' },
    { text: 'Preparing summary metrics (field count, provenance split, target count)', level: 'info' },
    { text: 'Validating zero fabricated values in classification payload', level: 'info' },
    { text: `Classification pass finalized for ${targetList.length} queued target(s)`, level: 'success' },
    { text: 'Routing classified records to Stage-1 report generator', level: 'info' },

    // 176 - 200: Generating Research Report
    { text: '[GENERATING RESEARCH REPORT]', level: 'milestone' },
    { text: 'Initializing Stage-1 preliminary research summary formatter', level: 'info' },
    { text: 'Aggregating target handle metadata into executive overview block', level: 'info' },
    { text: 'Formatting Public Information section from authorized datasets', level: 'info' },
    { text: 'Formatting Manually Configured Information section from local vault', level: 'info' },
    { text: 'Formatting Simulated Engine Telemetry section with operation metrics', level: 'info' },
    { text: 'Inserting explicit [NOT AVAILABLE] placeholders for unpopulated fields', level: 'info' },
    { text: 'Computing SHA-like deterministic session audit fingerprint (simulated)', level: 'info' },
    { text: 'Generating per-target breakdown headers for multi-target queue', level: 'info' },
    { text: 'Verifying availability of Stage-2 extraction command (/extract all details)', level: 'info' },
    { text: 'Checking terminal command prompt unlock state', level: 'info' },
    { text: 'Attaching research history snapshot entry to persistent store', level: 'info' },
    { text: 'Validating final line sequence integrity (operations 188–200)', level: 'info' },
    { text: 'Writing preliminary summary table to terminal output stream', level: 'info' },
    { text: 'Confirming all 14 dossier fields mapped accurately without distortion', level: 'info' },
    { text: 'Verifying compliance with simulated OSINT research boundaries', level: 'info' },
    { text: 'Flushing remaining Stage-1 telemetry counters to UI progress monitor', level: 'info' },
    { text: 'Finalizing target status flags -> STAGE 1 COMPLETE', level: 'info' },
    { text: 'Unlocking Stage-2 deep extraction command interface', level: 'info' },
    { text: 'Running final pre-completion buffer verification check', level: 'info' },
    { text: 'Archiving Stage-1 operation log index', level: 'info' },
    { text: 'Marking operation progress counter at 100.0%', level: 'info' },
    { text: 'Signaling Stage-1 completion event to workstation controller', level: 'info' },
    { text: 'Releasing temporary scheduler timers and animation locks', level: 'info' },
    { text: 'Stage-1 200-operation sequence finalized successfully', level: 'success' },
  ];

  // Ensure strictly 200 unique lines
  return rawMessages.slice(0, 200).map((item, index) => {
    const num = String(index + 1).padStart(3, '0');
    const opNum = String(1001 + index);
    return {
      indexLabel: `${num}/200`,
      opId: `${opIdPrefix}-${opNum}`,
      text: item.text,
      level: item.level,
      stage: 1 as const,
    };
  });
}

/**
 * Generates EXACTLY 100 distinct, technically styled simulated log lines for Stage 2
 * (/extract all details). All messages are distinct from Stage 1.
 */
export function buildStage2Lines(
  targets: string[],
  opIdPrefix: string,
  customRecords: Record<string, ProfileRecord>
): Omit<TerminalLine, 'id' | 'timestamp'>[] {
  const targetList = targets.length > 0 ? targets : ['sandbox_target'];
  const pickTarget = (idx: number) => `@${targetList[idx % targetList.length]}`;

  const rawMessages: { text: string; level: TerminalLineLevel }[] = [
    // 001 - 015: Extraction Module Activation & Config Load
    { text: '[EXTRACTION MODULE ACTIVATED]', level: 'milestone' },
    { text: 'Mounting Stage-2 structured extraction pipeline in isolated memory', level: 'info' },
    { text: 'Verifying operator command authorization: /extract all details', level: 'info' },
    { text: 'Allocating 14-field compilation matrix for target batch', level: 'info' },
    { text: '[LOADING CONFIGURATION]', level: 'milestone' },
    { text: `Reading Secret Settings vault for ${targetList.length} active target(s)`, level: 'info' },
    { text: 'Loading permitted public test dataset fallback mappings', level: 'info' },
    { text: 'Checking Advanced Configuration formatting & export preferences', level: 'info' },
    { text: 'Binding extraction checksum validator to local record store', level: 'info' },
    { text: 'Confirming zero external scraping calls during extraction sequence', level: 'info' },
    { text: 'Opening read-only snapshot stream for configured user attributes', level: 'info' },
    { text: `Initializing field extraction cursor for ${pickTarget(0)}`, level: 'info' },
    { text: 'Preparing provenance tags: [CONFIGURED DATA] / [PUBLIC TEST DATASET] / [NOT AVAILABLE]', level: 'info' },
    { text: 'Synchronizing multi-target dossier tabs for Stage-2 output', level: 'info' },
    { text: 'Extraction environment pre-flight checks passed', level: 'success' },

    // 016 - 035: Identifying Fields & Processing Profile Data
    { text: '[IDENTIFYING AVAILABLE FIELDS]', level: 'milestone' },
    { text: 'Enumerating 14 required dossier slots per target handle', level: 'info' },
    { text: 'Checking field #01: Instagram Username canonical identifier', level: 'info' },
    { text: 'Checking field #02: Full Name manual/public string presence', level: 'info' },
    { text: 'Checking field #03: Display Name string presence', level: 'info' },
    { text: 'Checking field #04: Biography narrative block presence', level: 'info' },
    { text: 'Checking field #05: Phone Number (manual configuration only)', level: 'info' },
    { text: 'Checking field #06: Email Address (manual configuration only)', level: 'info' },
    { text: 'Checking field #07: City geographic attribute presence', level: 'info' },
    { text: 'Checking field #08: Country geographic attribute presence', level: 'info' },
    { text: 'Checking field #09: Location (manual configuration only)', level: 'info' },
    { text: 'Checking field #10: Belonging Number (manual configuration only)', level: 'info' },
    { text: 'Checking field #11: Other Instagram Accounts list presence', level: 'info' },
    { text: 'Checking field #12: Website URL attribute presence', level: 'info' },
    { text: 'Checking field #13: Business Information descriptor presence', level: 'info' },
    { text: 'Checking field #14: Additional Notes operator annotation presence', level: 'info' },
    { text: '[PROCESSING PROFILE DATA]', level: 'milestone' },
    { text: `Extracting identity header block for ${pickTarget(0)}`, level: 'info' },
    { text: 'Verifying Full Name vs Display Name separation in report schema', level: 'info' },
    { text: 'Normalizing Business Information classification descriptors', level: 'info' },

    // 036 - 055: Reading Configured Biography & Narrative Audit
    { text: '[READING CONFIGURED BIOGRAPHY]', level: 'milestone' },
    { text: `Pulling biography text block from authorized record for ${pickTarget(1)}`, level: 'info' },
    { text: 'Checking biography length and line-break preservation', level: 'info' },
    { text: 'Extracting inline @mentions inside configured biography text', level: 'info' },
    { text: 'Scanning biography for embedded website or contact references', level: 'info' },
    { text: 'Reading operator-entered Additional Notes into dossier appendix', level: 'info' },
    { text: 'Cross-checking biography availability status against missing-field rule', level: 'info' },
    { text: 'Marking empty biography slots explicitly as [NOT AVAILABLE]', level: 'info' },
    { text: 'Tagging populated biography slots with source provenance label', level: 'info' },
    { text: 'Sanitizing special punctuation for clean TXT export rendering', level: 'info' },
    { text: 'Checking multi-target biography isolation (preventing cross-bleed)', level: 'info' },
    { text: 'Computing character & word count metrics on extracted bio block', level: 'info' },
    { text: 'Verifying Unicode integrity across extracted narrative fields', level: 'info' },
    { text: 'Appending biography provenance tag to dossier metadata header', level: 'info' },
    { text: 'Confirming narrative & notes extraction sub-pass complete', level: 'success' },
    { text: 'Transitioning extraction pointer to restricted contact partition', level: 'info' },
    { text: 'Enforcing zero-guess policy on unconfigured personal contact fields', level: 'info' },
    { text: 'Auditing local vault permissions for Contact Information tab', level: 'info' },
    { text: 'Preparing contact extraction buffer with strict provenance labels', level: 'info' },
    { text: 'Contact partition handoff verified', level: 'info' },

    // 056 - 075: Checking Provided Contact Data & Location Data
    { text: '[CHECKING PROVIDED CONTACT DATA]', level: 'milestone' },
    { text: `Inspecting Phone Number slot for ${pickTarget(0)} in Secret Settings`, level: 'info' },
    { text: 'Inspecting Email Address slot for manual configuration match', level: 'info' },
    { text: 'Inspecting Belonging Number slot for manual configuration match', level: 'info' },
    { text: 'Confirming unconfigured Phone Number resolves to [NOT AVAILABLE]', level: 'info' },
    { text: 'Confirming unconfigured Email Address resolves to [NOT AVAILABLE]', level: 'info' },
    { text: 'Confirming unconfigured Belonging Number resolves to [NOT AVAILABLE]', level: 'info' },
    { text: 'Verifying manually entered contact entries carry [CONFIGURED DATA]', level: 'info' },
    { text: 'Extracting Website field into external endpoint verification group', level: 'info' },
    { text: 'Auditing contact group completeness ratio per target handle', level: 'info' },
    { text: '[CHECKING LOCATION DATA]', level: 'milestone' },
    { text: `Inspecting City field for ${pickTarget(1)} in local configuration`, level: 'info' },
    { text: 'Inspecting Country field for ISO-compliant geographic label', level: 'info' },
    { text: 'Inspecting specific Location field (manual configuration only)', level: 'info' },
    { text: 'Verifying residential location is never guessed or synthesized', level: 'info' },
    { text: 'Assigning [NOT AVAILABLE] to omitted geographic coordinates/places', level: 'info' },
    { text: 'Assigning [CONFIGURED DATA] to manually entered location fields', level: 'info' },
    { text: 'Reconciling City and Country metadata with public test fixtures', level: 'info' },
    { text: 'Formatting geographic output block for final dossier render', level: 'info' },
    { text: 'Contact and location extraction sub-passes completed cleanly', level: 'success' },

    // 076 - 090: Checking Associated Accounts & Validating Information
    { text: '[CHECKING ASSOCIATED ACCOUNTS]', level: 'milestone' },
    { text: `Extracting Other Instagram Accounts linked to ${pickTarget(2)}`, level: 'info' },
    { text: 'Parsing comma-separated alternate Instagram handles into clean list', level: 'info' },
    { text: 'Cross-checking Website URL link with connected account references', level: 'info' },
    { text: 'Validating connected account handle formatting (@prefix normalization)', level: 'info' },
    { text: 'Marking empty connected account slots as [NOT AVAILABLE]', level: 'info' },
    { text: '[VALIDATING INFORMATION]', level: 'milestone' },
    { text: 'Running 14-point completeness audit across every target report', level: 'info' },
    { text: 'Verifying provenance separation: Public vs Configured vs Simulated', level: 'info' },
    { text: 'Checking that zero personal data was invented or extrapolated', level: 'info' },
    { text: 'Validating report structure for every queued username independently', level: 'info' },
    { text: 'Checking TXT export line-wrapping and ASCII border alignment', level: 'info' },
    { text: 'Validating clipboard copy payload integrity', level: 'info' },
    { text: 'Computing Stage-2 extraction verification signature', level: 'info' },
    { text: 'All 14 target fields validated against strict data integrity rules', level: 'success' },

    // 091 - 100: Compiling Final Output
    { text: '[COMPILING FINAL OUTPUT]', level: 'milestone' },
    { text: 'Assembling structured Final Details Report view model', level: 'info' },
    { text: 'Separating Public Information block from Manual Configuration block', level: 'info' },
    { text: 'Appending Simulated Analysis Diagnostics block to report footer', level: 'info' },
    { text: 'Indexing report tabs for rapid multi-username switching', level: 'info' },
    { text: 'Binding Export TXT and Copy Report handlers to compiled payload', level: 'info' },
    { text: 'Recording Stage-2 completion record in persistent Research History', level: 'info' },
    { text: 'Updating target workflow state -> EXTRACTED / REPORT READY', level: 'info' },
    { text: 'Setting Stage-2 extraction progress indicator to 100.0%', level: 'info' },
    { text: 'Final report compilation completed and ready for inspection', level: 'success' },
  ];

  return rawMessages.slice(0, 100).map((item, index) => {
    const num = String(index + 1).padStart(3, '0');
    const opNum = String(2001 + index);
    return {
      indexLabel: `${num}/100`,
      opId: `${opIdPrefix}-EXT-${opNum}`,
      text: item.text,
      level: item.level,
      stage: 2 as const,
    };
  });
}

export function formatFieldValue(
  value: string | undefined,
  source: 'configured' | 'public_dataset' | 'none'
): { display: string; tag: string; isAvailable: boolean } {
  const trimmed = (value ?? '').trim();
  if (!trimmed) {
    return { display: '[NOT AVAILABLE]', tag: '[NOT AVAILABLE]', isAvailable: false };
  }
  const tag =
    source === 'configured'
      ? '[CONFIGURED DATA]'
      : source === 'public_dataset'
      ? '[PUBLIC TEST DATASET]'
      : '[NOT AVAILABLE]';
  return { display: trimmed, tag, isAvailable: true };
}

export function generateReportTxt(
  username: string,
  customRecords: Record<string, ProfileRecord>
): string {
  const { record, source } = resolveProfileData(username, customRecords);
  const now = new Date().toISOString();

  const field = (label: string, val?: string) => {
    const res = formatFieldValue(val, source);
    return `${label.padEnd(26, ' ')}: ${res.isAvailable ? `${res.display}  ${res.tag}` : '[NOT AVAILABLE]'}`;
  };

  const lines = [
    '========================================================================',
    'OSI INSTA DETAILS EXTRACTOR — FINAL SIMULATED RESEARCH REPORT',
    '========================================================================',
    `Generated Timestamp       : ${now}`,
    `Target Instagram Username : @${username}`,
    `Data Provenance Mode      : ${
      source === 'configured'
        ? '[CONFIGURED DATA] (Manually Entered Test Configuration)'
        : source === 'public_dataset'
        ? '[PUBLIC TEST DATASET] (Permitted Synthetic Benchmark)'
        : '[NOT AVAILABLE] (No Local/Public Record Found)'
    }`,
    'Disclaimer                : Simulated research output only. Never accesses',
    '                            private Instagram data or extracts private PII.',
    '------------------------------------------------------------------------',
    '1. PROFILE & PUBLIC IDENTIFICATION',
    '------------------------------------------------------------------------',
    field('Instagram Username', `@${username}`),
    field('Full Name', record?.fullName),
    field('Display Name', record?.displayName),
    field('Biography', record?.biography),
    field('Business Information', record?.businessInformation),
    '------------------------------------------------------------------------',
    '2. MANUALLY CONFIGURED CONTACT INFORMATION',
    '------------------------------------------------------------------------',
    field('Phone Number', record?.phoneNumber),
    field('Email Address', record?.emailAddress),
    field('Belonging Number', record?.belongingNumber),
    field('Website', record?.website),
    '------------------------------------------------------------------------',
    '3. LOCATION INFORMATION',
    '------------------------------------------------------------------------',
    field('City', record?.city),
    field('Country', record?.country),
    field('Location', record?.location),
    '------------------------------------------------------------------------',
    '4. CONNECTED ACCOUNTS & RESEARCH NOTES',
    '------------------------------------------------------------------------',
    field('Other Instagram Accounts', record?.otherInstagramAccounts),
    field('Additional Notes', record?.additionalNotes),
    '------------------------------------------------------------------------',
    '5. SIMULATED ANALYSIS RESULTS [SIMULATED RESULT]',
    '------------------------------------------------------------------------',
    `Profile Classification    : ${record?.classification || 'UNCLASSIFIED [SIMULATED RESULT]'}`,
    `Stage-1 Audit Status      : 200/200 Operations Verified [SIMULATED RESULT]`,
    `Stage-2 Extraction Status : 100/100 Operations Compiled [SIMULATED RESULT]`,
    `Populated Field Count     : ${
      record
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
        : 0
    } / 13 configurable attributes (+ username)`,
    '========================================================================',
  ];

  return lines.join('\n');
}
