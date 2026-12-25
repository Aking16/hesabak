import type { FinanceRepository } from '@/lib/finance/api/finance-repository';
import { emptyLedgerData, populatedLedgerData } from '@/lib/finance/mock/fixtures';
import type { FinanceResult, LedgerData } from '@/lib/finance/types';

import type { AppearanceRepository } from '../appearance-repository';
import { createLedgerAppearanceRepository } from '../ledger-appearance-repository';
import type {
  AppearancePatch,
  AppearanceSettings,
  SettingsResult,
} from '../types';

const appearance: AppearanceSettings = {
  language: 'en',
  theme: 'dark',
  fontScale: 'large',
  currencyDisplay: 'rial',
  digits: 'persian',
  calendar: 'jalali',
};

function createLegacyRepository() {
  return {
    load: jest.fn<
      Promise<SettingsResult<AppearanceSettings | null>>,
      []
    >(async () => ({ ok: true as const, data: appearance })),
    update: jest.fn<
      Promise<SettingsResult<AppearanceSettings>>,
      [AppearancePatch, AppearanceSettings]
    >(async (patch, base) => ({
      ok: true as const,
      data: { ...base, ...patch },
    })),
  } satisfies AppearanceRepository;
}

function createFinanceRepository(
  overrides: Partial<FinanceRepository> = {}
): FinanceRepository {
  return {
    load: jest.fn(async () => ({ ok: true as const, data: populatedLedgerData })),
    completeOnboarding: jest.fn(async () => ({
      ok: true as const,
      data: emptyLedgerData,
    })),
    updateSettings: jest.fn(async (patch) => ({
      ok: true as const,
      data: {
        ...populatedLedgerData,
        settings: { ...populatedLedgerData.settings, ...patch },
      },
    })),
    updateCalendar: jest.fn(async (calendar) => ({
      ok: true as const,
      data: {
        ...populatedLedgerData,
        ledger: { ...populatedLedgerData.ledger, calendar },
      },
    })),
    updateProfileName: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    saveAccount: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    updateAccount: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    archiveAccount: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    unarchiveAccount: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    deleteAccount: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    updateOpeningBalance: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    saveCategory: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    updateCategory: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    archiveCategory: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    unarchiveCategory: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    saveTransaction: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    updateTransaction: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    deleteTransaction: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    saveBudget: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    updateBudget: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    archiveBudget: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    unarchiveBudget: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    deleteBudget: jest.fn(async () => ({
      ok: true as const,
      data: populatedLedgerData,
    })),
    ...overrides,
  };
}

describe('ledger-backed appearance repository', () => {
  it('loads the appearance slice from the ledger when a ledger exists', async () => {
    const finance = createFinanceRepository();
    const legacy = createLegacyRepository();
    const repository = createLedgerAppearanceRepository({
      financeRepository: finance,
      legacyRepository: legacy,
    });

    await expect(repository.load()).resolves.toEqual({
      ok: true,
      data: {
        language: populatedLedgerData.settings.language,
        theme: populatedLedgerData.settings.theme,
        fontScale: populatedLedgerData.settings.fontScale,
        currencyDisplay: populatedLedgerData.settings.currencyDisplay,
        digits: populatedLedgerData.settings.digits,
        calendar: populatedLedgerData.ledger.calendar,
      },
    });
    expect(finance.load).toHaveBeenCalledTimes(1);
    expect(legacy.load).not.toHaveBeenCalled();
  });

  it('falls back to legacy appearance only when no ledger exists yet', async () => {
    const finance = createFinanceRepository({
      load: jest.fn(async () => ({ ok: true as const, data: null })),
    });
    const legacy = createLegacyRepository();
    const repository = createLedgerAppearanceRepository({
      financeRepository: finance,
      legacyRepository: legacy,
    });

    await expect(repository.load()).resolves.toEqual({ ok: true, data: appearance });
    expect(legacy.load).toHaveBeenCalledTimes(1);

    legacy.load.mockResolvedValueOnce({ ok: true, data: null });
    await expect(repository.load()).resolves.toEqual({ ok: true, data: null });

    legacy.load.mockResolvedValueOnce({ ok: false, error: 'read_failed' });
    await expect(repository.load()).resolves.toEqual({
      ok: false,
      error: 'read_failed',
    });
  });

  it('maps ledger load errors instead of silently resetting appearance', async () => {
    const cases: {
      finance: FinanceResult<LedgerData | null>;
      expected: SettingsResult<AppearanceSettings | null>;
    }[] = [
      {
        finance: { ok: false, error: 'read_failed' },
        expected: { ok: false, error: 'read_failed' },
      },
      {
        finance: { ok: false, error: 'corrupt_data' },
        expected: { ok: false, error: 'corrupt_settings' },
      },
      {
        finance: { ok: false, error: 'unsupported_version' },
        expected: { ok: false, error: 'corrupt_settings' },
      },
      {
        finance: { ok: false, error: 'settings_invalid' },
        expected: { ok: false, error: 'corrupt_settings' },
      },
      {
        finance: { ok: false, error: 'write_failed' },
        expected: { ok: false, error: 'corrupt_settings' },
      },
    ];
    for (const { finance: financeResult, expected } of cases) {
      const finance = createFinanceRepository({
        load: jest.fn(async () => financeResult),
      });
      const legacy = createLegacyRepository();
      const repository = createLedgerAppearanceRepository({
        financeRepository: finance,
        legacyRepository: legacy,
      });

      await expect(repository.load()).resolves.toEqual(expected);
      expect(legacy.load).not.toHaveBeenCalled();
    }
  });

  it('validates and forwards appearance patches to ledger settings', async () => {
    const finance = createFinanceRepository();
    const legacy = createLegacyRepository();
    const repository = createLedgerAppearanceRepository({
      financeRepository: finance,
      legacyRepository: legacy,
    });

    const result = await repository.update(
      { theme: 'light', currencyDisplay: 'toman' },
      appearance
    );

    expect(finance.updateSettings).toHaveBeenCalledWith({
      theme: 'light',
      currencyDisplay: 'toman',
    });
    expect(legacy.update).not.toHaveBeenCalled();
    expect(result).toEqual({
      ok: true,
      data: {
        language: populatedLedgerData.settings.language,
        theme: 'light',
        fontScale: populatedLedgerData.settings.fontScale,
        currencyDisplay: 'toman',
        digits: populatedLedgerData.settings.digits,
        calendar: populatedLedgerData.ledger.calendar,
      },
    });
  });

  it('rejects invalid or unknown patch keys before touching storage', async () => {
    const finance = createFinanceRepository();
    const legacy = createLegacyRepository();
    const repository = createLedgerAppearanceRepository({
      financeRepository: finance,
      legacyRepository: legacy,
    });

    await expect(
      repository.update({ theme: 'sepia' as never }, appearance)
    ).resolves.toEqual({ ok: false, error: 'invalid_patch' });
    await expect(
      repository.update({ unknown: true } as never, appearance)
    ).resolves.toEqual({ ok: false, error: 'invalid_patch' });
    await expect(
      repository.update(null as never, appearance)
    ).resolves.toEqual({ ok: false, error: 'invalid_patch' });
    expect(finance.updateSettings).not.toHaveBeenCalled();
    expect(finance.load).not.toHaveBeenCalled();
  });

  it('falls back to the legacy update only when the ledger is missing', async () => {
    const finance = createFinanceRepository({
      updateSettings: jest.fn(async () => ({
        ok: false as const,
        error: 'ledger_missing' as const,
      })),
    });
    const legacy = createLegacyRepository();
    const repository = createLedgerAppearanceRepository({
      financeRepository: finance,
      legacyRepository: legacy,
    });

    const result = await repository.update({ theme: 'dark' }, appearance);

    expect(legacy.update).toHaveBeenCalledWith({ theme: 'dark' }, appearance);
    expect(result).toEqual({ ok: true, data: { ...appearance, theme: 'dark' } });
  });

  it('maps ledger update errors to settings errors', async () => {
    const outcomes: {
      finance: FinanceResult<LedgerData> & { ok: false };
      expected: SettingsResult<AppearanceSettings> & { ok: false };
    }[] = [
      {
        finance: { ok: false, error: 'read_failed' },
        expected: { ok: false, error: 'read_failed' },
      },
      {
        finance: { ok: false, error: 'write_failed' },
        expected: { ok: false, error: 'write_failed' },
      },
      {
        finance: { ok: false, error: 'settings_invalid' },
        expected: { ok: false, error: 'invalid_patch' },
      },
      {
        finance: { ok: false, error: 'corrupt_data' },
        expected: { ok: false, error: 'corrupt_settings' },
      },
      {
        finance: { ok: false, error: 'unsupported_version' },
        expected: { ok: false, error: 'corrupt_settings' },
      },
    ];
    for (const outcome of outcomes) {
      const finance = createFinanceRepository({
        updateSettings: jest.fn(async () => outcome.finance),
      });
      const legacy = createLegacyRepository();
      const repository = createLedgerAppearanceRepository({
        financeRepository: finance,
        legacyRepository: legacy,
      });
      await expect(
        repository.update({ theme: 'dark' }, appearance)
      ).resolves.toEqual(outcome.expected);
      expect(legacy.update).not.toHaveBeenCalled();
    }
  });
});
