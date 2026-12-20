import type {
  AppearancePatch,
  AppearanceSettings,
  SettingsResult,
} from './types';

/**
 * Persistence boundary for the pre-ledger appearance slice.
 *
 * `finance-core` replaces this implementation with the ledger repository
 * (`updateSettings(patch)` over `LedgerData.settings`); hooks and screens only
 * depend on this interface.
 */
export interface AppearanceRepository {
  /** Returns `{ ok: true, data: null }` when no appearance record exists yet. */
  load(): Promise<SettingsResult<AppearanceSettings | null>>;

  /**
   * Merges `patch` over `base` (the in-memory state) and persists the full
   * record. Writes are serialised so rapid changes cannot reorder on disk.
   */
  update(
    patch: AppearancePatch,
    base: AppearanceSettings
  ): Promise<SettingsResult<AppearanceSettings>>;
}
