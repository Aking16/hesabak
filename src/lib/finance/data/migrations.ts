/**
 * Pure schema migrations for the persisted ledger document.
 *
 * Version 1 is the first shipped schema. When a later branch bumps
 * `ledger.schemaVersion`, add a pure step keyed by the version it upgrades
 * *from* in `LEDGER_MIGRATIONS` and add fixture tests for it. Corrupt JSON and
 * unsupported/future versions stay typed errors and never reset the ledger.
 */

import type { FinanceResult, LedgerData } from '../types';
import { validateLedgerData } from '../schemas/ledger-schema';
import { isRecord } from '../schemas/primitives';
import { fail } from '../schemas/result';

export const CURRENT_LEDGER_SCHEMA_VERSION = 1;

export type LedgerMigrationStep = (
  document: Record<string, unknown>
) => Record<string, unknown>;

/** Steps keyed by source version; each returns a document for version + 1. */
export const LEDGER_MIGRATIONS: Readonly<Record<number, LedgerMigrationStep>> =
  {};

/**
 * Runs migrations from the document's `schemaVersion` up to the current
 * version, then validates the complete document. Pure: no storage access.
 */
export function migrateLedgerDocument(raw: unknown): FinanceResult<LedgerData> {
  if (!isRecord(raw) || !isRecord(raw.ledger)) return fail('corrupt_data');

  const version = raw.ledger.schemaVersion;
  if (
    typeof version !== 'number' ||
    !Number.isSafeInteger(version) ||
    version < 1
  ) {
    return fail('corrupt_data');
  }
  if (version > CURRENT_LEDGER_SCHEMA_VERSION) {
    return fail('unsupported_version');
  }

  let document = raw;
  for (
    let from = version;
    from < CURRENT_LEDGER_SCHEMA_VERSION;
    from += 1
  ) {
    const step = LEDGER_MIGRATIONS[from];
    if (!step) return fail('unsupported_version');
    document = step(document);
  }

  return validateLedgerData(document);
}

/** Parses stored JSON and migrates/validates it into a `LedgerData`. */
export function parseStoredLedger(raw: string): FinanceResult<LedgerData> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return fail('corrupt_data');
  }
  return migrateLedgerDocument(parsed);
}
