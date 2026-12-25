/**
 * Ledger-backed appearance adapter (`DATA_MODEL.md` storage contract).
 *
 * Once a ledger exists, appearance is a slice of `LedgerData.settings` and all
 * reads/writes go through the finance repository. Before onboarding creates the
 * ledger, the legacy pre-ledger `hesabak:v1:appearance` record remains the
 * fallback; `completeOnboarding` folds it into the ledger and removes it.
 * Corrupt or unsupported ledger records surface as `corrupt_settings` and are
 * never silently reset.
 */

import type { FinanceRepository } from '@/lib/finance/api/finance-repository';
import { AsyncStorageFinanceRepository } from '@/lib/finance/data/async-storage-finance-repository';
import type {
  FinanceErrorCode,
  LedgerData,
} from '@/lib/finance/types';

import type { AppearanceRepository } from './appearance-repository';
import { parseAppearancePatch } from './appearance-schema';
import { createAsyncStorageAppearanceRepository } from './async-storage-appearance-repository';
import type {
  AppearanceSettings,
  SettingsErrorCode,
  SettingsResult,
} from './types';

export type LedgerAppearanceRepositoryOptions = {
  financeRepository?: FinanceRepository;
  legacyRepository?: AppearanceRepository;
};

function toAppearance(data: LedgerData): AppearanceSettings {
  return {
    language: data.settings.language,
    theme: data.settings.theme,
    fontScale: data.settings.fontScale,
    currencyDisplay: data.settings.currencyDisplay,
    digits: data.settings.digits,
    calendar: data.ledger.calendar,
  };
}

function mapLoadError(error: FinanceErrorCode): SettingsErrorCode {
  return error === 'read_failed' ? 'read_failed' : 'corrupt_settings';
}

function mapUpdateError(error: FinanceErrorCode): SettingsErrorCode {
  if (error === 'read_failed') return 'read_failed';
  if (error === 'write_failed') return 'write_failed';
  if (error === 'settings_invalid') return 'invalid_patch';
  return 'corrupt_settings';
}

/**
 * Adapts the ledger repository to the `AppearanceRepository` interface used by
 * the root appearance provider. `patch` validation happens before any storage
 * access so invalid patches never write.
 */
export function createLedgerAppearanceRepository(
  options: LedgerAppearanceRepositoryOptions = {}
): AppearanceRepository {
  const financeRepository =
    options.financeRepository ?? new AsyncStorageFinanceRepository();
  const legacyRepository =
    options.legacyRepository ?? createAsyncStorageAppearanceRepository();

  return {
    async load(): Promise<SettingsResult<AppearanceSettings | null>> {
      const result = await financeRepository.load();
      if (!result.ok) {
        return { ok: false, error: mapLoadError(result.error) };
      }
      if (result.data === null) {
        return legacyRepository.load();
      }
      return { ok: true, data: toAppearance(result.data) };
    },

    async update(
      patch,
      base
    ): Promise<SettingsResult<AppearanceSettings>> {
      const sanitized = parseAppearancePatch(patch);
      if (!sanitized) {
        return { ok: false, error: 'invalid_patch' };
      }

      const { calendar, ...settingsPatch } = sanitized;
      const hasSettingsPatch = Object.keys(settingsPatch).length > 0;

      let latest: LedgerData | null = null;

      if (hasSettingsPatch) {
        const result = await financeRepository.updateSettings(settingsPatch);
        if (!result.ok) {
          if (result.error === 'ledger_missing') {
            return legacyRepository.update(sanitized, base);
          }
          return { ok: false, error: mapUpdateError(result.error) };
        }
        latest = result.data;
      }

      if (calendar !== undefined) {
        const result = await financeRepository.updateCalendar(calendar);
        if (!result.ok) {
          if (result.error === 'ledger_missing') {
            return legacyRepository.update(sanitized, base);
          }
          return { ok: false, error: mapUpdateError(result.error) };
        }
        latest = result.data;
      }

      if (!latest) return { ok: true, data: base };
      return { ok: true, data: toAppearance(latest) };
    },
  };
}

/** App-wide default appearance repository (ledger-first with legacy fallback). */
export const appearanceRepository: AppearanceRepository =
  createLedgerAppearanceRepository();
