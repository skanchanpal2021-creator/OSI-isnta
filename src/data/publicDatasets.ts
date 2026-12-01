import { ProfileRecord } from '../types/osi';

/**
 * Permitted synthetic public test datasets for research simulation validation.
 * Contains zero private personal data (phone numbers, private emails, and residential
 * addresses remain unpopulated unless manually entered by the operator).
 */
export const PUBLIC_TEST_DATASETS: Record<string, ProfileRecord> = {
  osint_edu_sandbox: {
    username: 'osint_edu_sandbox',
    fullName: 'Open Source Intelligence Lab',
    displayName: 'OSI Education Sandbox',
    biography:
      'Permitted academic sandbox account for demonstrating structured profile metadata parsing and public verification workflows.',
    phoneNumber: '',
    emailAddress: '',
    city: 'Zurich',
    country: 'Switzerland',
    location: '',
    belongingNumber: '',
    otherInstagramAccounts: '@osint_archive_mirror, @cyber_edu_index',
    website: 'https://example.org/osint-sandbox',
    businessInformation: 'Educational Research Collective · Public Test Fixture',
    additionalNotes:
      'Permitted public test dataset. Private contact fields intentionally omitted.',
    dataSource: 'public_dataset',
    classification: 'PUBLIC TEST DATASET · EDUCATIONAL',
    updatedAt: '2026-01-15T09:00:00.000Z',
  },
  civic_archive_demo: {
    username: 'civic_archive_demo',
    fullName: 'Civic Digital Archive',
    displayName: 'Civic Archive Project',
    biography:
      'Public open-data benchmark profile used for testing multi-target terminal queues and schema normalization.',
    phoneNumber: '',
    emailAddress: '',
    city: 'Toronto',
    country: 'Canada',
    location: '',
    belongingNumber: '',
    otherInstagramAccounts: '@open_registry_demo',
    website: 'https://example.org/civic-archive',
    businessInformation: 'Non-Profit Digital Preservation · Public Dataset',
    additionalNotes:
      'Synthetic public fixture for multi-account reporting verification.',
    dataSource: 'public_dataset',
    classification: 'PUBLIC TEST DATASET · ARCHIVAL',
    updatedAt: '2026-02-10T14:30:00.000Z',
  },
  netsec_benchmark: {
    username: 'netsec_benchmark',
    fullName: 'Network Telemetry Collective',
    displayName: 'NetSec Benchmark',
    biography:
      'Authorized training fixture for cybersecurity terminal simulation, command parsing, and report export testing.',
    phoneNumber: '',
    emailAddress: '',
    city: 'Austin',
    country: 'United States',
    location: '',
    belongingNumber: '',
    otherInstagramAccounts: '@netsec_lab_mirror',
    website: 'https://example.org/netsec-benchmark',
    businessInformation: 'Cybersecurity Training Fixture · Public Test Profile',
    additionalNotes:
      'Authorized benchmark fixture. No real individual represented.',
    dataSource: 'public_dataset',
    classification: 'PUBLIC TEST DATASET · TRAINING',
    updatedAt: '2026-03-01T11:15:00.000Z',
  },
};
