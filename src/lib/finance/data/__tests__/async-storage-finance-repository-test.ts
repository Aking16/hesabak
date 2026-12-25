import type { FinanceRepository } from '../../api/finance-repository';
import type { FinanceResult, LedgerData } from '../../types';
import {
  emptyLedgerData,
  FIXTURE_TIMESTAMP,
  populatedLedgerData,
} from '../../mock/fixtures';
import { LEDGER_STORAGE_KEY } from '../storage-keys';
import {
  AsyncStorageFinanceRepository,
  type FinanceStorage,
} from '../async-storage-finance-repository';
import { APPEARANCE_STORAGE_KEY } from '@/lib/settings/types';

type StorageControl = {
  data: Record<string, string>;
  setCalls: string[];
  removeCalls: string[];
  failReads: boolean;
  failWrites: boolean;
  failRemoves: boolean;
  writeGate: Promise<void> | null;
};

function createMemoryStorage(initial: Record<string, string> = {}) {
  const data: Record<string, string> = { ...initial };
  const control: StorageControl = {
    data,
    setCalls: [],
    removeCalls: [],
    failReads: false,
    failWrites: false,
    failRemoves: false,
    writeGate: null,
  };

  const storage: FinanceStorage = {
    async getItem(key) {
      if (control.failReads) throw new Error('read failed');
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    async setItem(key, value) {
      if (control.writeGate) await control.writeGate;
      if (control.failWrites) throw new Error('write failed');
      control.setCalls.push(key);
      data[key] = value;
    },
    async removeItem(key) {
      if (control.failRemoves) throw new Error('remove failed');
      control.removeCalls.push(key);
      delete data[key];
    },
  };

  return { storage, control };
}

function createGate() {
  let release!: () => void;
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { promise, release };
}

function cloneLedger(data: LedgerData): LedgerData {
  return JSON.parse(JSON.stringify(data)) as LedgerData;
}

function createRepository(
  initial: Record<string, string> = {},
  options: { now?: () => string; today?: () => string } = {}
) {
  const memory = createMemoryStorage(initial);
  let counter = 0;
  let currentNow = options.now ?? (() => FIXTURE_TIMESTAMP);
  const repository = new AsyncStorageFinanceRepository(memory.storage, {
    now: () => currentNow(),
    today: options.today ?? (() => '2026-01-01'),
    newId: (prefix) => `${prefix}_${(counter += 1)}`,
  });
  return {
    repository,
    control: memory.control,
    setIdCounter(value: number) {
      counter = value;
    },
    setNow(value: () => string) {
      currentNow = value;
    },
  };
}

function storedLedger(data: LedgerData): Record<string, string> {
  return { [LEDGER_STORAGE_KEY]: JSON.stringify(data) };
}

function expectOk<T>(result: FinanceResult<T>): T {
  if (!result.ok) throw new Error(`Expected ok, got ${result.error}`);
  return result.data;
}

async function loadLedger(repository: FinanceRepository): Promise<LedgerData> {
  const data = expectOk(await repository.load());
  if (data === null) throw new Error('Expected a stored ledger');
  return data;
}

const onboardingInput = {
  language: 'fa',
  calendar: 'jalali',
  profileName: '  سارا  ',
  account: { name: '  کیف پول  ', type: 'cash', openingBalance: -50000 },
} as const;

const legacyAppearance = JSON.stringify({
  schemaVersion: 1,
  language: 'fa',
  theme: 'dark',
  fontScale: 'large',
  currencyDisplay: 'rial',
});

describe('AsyncStorageFinanceRepository load and onboarding', () => {
  it('returns null before onboarding and creates a complete seeded ledger on onboarding', async () => {
    const { repository, control } = createRepository();

    await expect(repository.load()).resolves.toEqual({ ok: true, data: null });
    expect(control.setCalls).toEqual([]);

    const result = await repository.completeOnboarding(onboardingInput);
    const data = expectOk(result);

    expect(data.ledger).toEqual({
      schemaVersion: 1,
      profileName: 'سارا',
      calendar: 'jalali',
      currency: 'toman',
      onboardingComplete: true,
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    });
    expect(data.settings).toEqual({
      language: 'fa',
      theme: 'system',
      fontScale: 'medium',
      currencyDisplay: 'toman',
      appLockEnabled: false,
      updatedAt: FIXTURE_TIMESTAMP,
    });
    expect(data.accounts).toEqual([
      {
        id: 'acct_1',
        name: 'کیف پول',
        type: 'cash',
        openingBalance: -50000,
        archived: false,
        sortOrder: 0,
        createdAt: FIXTURE_TIMESTAMP,
      },
    ]);
    expect(data.categories).toHaveLength(16);
    expect(data.categories.filter((item) => item.kind === 'expense')).toHaveLength(10);
    expect(data.categories.filter((item) => item.kind === 'income')).toHaveLength(6);
    expect(data.categories.every((item) => item.name === null && item.nameKey !== null)).toBe(true);
    expect(data.transactions).toEqual([]);
    expect(data.recurringRules).toEqual([]);
    expect(data.jobs).toEqual([]);
    expect(data.hourLogs).toEqual([]);
    expect(data.budgets).toEqual([]);

    expect(control.setCalls).toEqual([LEDGER_STORAGE_KEY]);
    await expect(repository.load()).resolves.toEqual({ ok: true, data });
  });

  it('is idempotent when the ledger already exists', async () => {
    const { repository, control } = createRepository();

    const first = expectOk(await repository.completeOnboarding(onboardingInput));
    const second = await repository.completeOnboarding({
      language: 'en',
      calendar: 'gregorian',
      profileName: 'Other',
      account: { name: 'Other', type: 'bank', openingBalance: 999 },
    });

    expect(second).toEqual({ ok: true, data: first });
    expect(control.setCalls).toEqual([LEDGER_STORAGE_KEY]);
  });

  it('folds a valid legacy appearance record into the new ledger and clears the legacy key', async () => {
    const { repository, control } = createRepository({
      [APPEARANCE_STORAGE_KEY]: legacyAppearance,
    });

    const data = expectOk(await repository.completeOnboarding(onboardingInput));

    expect(data.settings).toEqual({
      language: 'fa',
      theme: 'dark',
      fontScale: 'large',
      currencyDisplay: 'rial',
      appLockEnabled: false,
      updatedAt: FIXTURE_TIMESTAMP,
    });
    expect(control.data[APPEARANCE_STORAGE_KEY]).toBeUndefined();
    expect(control.removeCalls).toEqual([APPEARANCE_STORAGE_KEY]);
  });

  it('ignores a corrupt legacy appearance record and still creates the ledger', async () => {
    const { repository, control } = createRepository({
      [APPEARANCE_STORAGE_KEY]: '{not json',
    });

    const data = expectOk(await repository.completeOnboarding(onboardingInput));
    expect(data.settings.theme).toBe('system');
    expect(data.settings.fontScale).toBe('medium');
    expect(data.settings.currencyDisplay).toBe('toman');
    expect(control.removeCalls).toEqual([APPEARANCE_STORAGE_KEY]);
  });

  it('keeps the legacy key when onboarding write fails', async () => {
    const { repository, control } = createRepository({
      [APPEARANCE_STORAGE_KEY]: legacyAppearance,
    });
    control.failWrites = true;

    await expect(repository.completeOnboarding(onboardingInput)).resolves.toEqual({
      ok: false,
      error: 'write_failed',
    });
    expect(control.data[APPEARANCE_STORAGE_KEY]).toBe(legacyAppearance);
    expect(control.data[LEDGER_STORAGE_KEY]).toBeUndefined();
    expect(control.removeCalls).toEqual([]);
  });

  it('propagates corrupt and unsupported stored ledgers without overwriting them', async () => {
    const corrupt = createRepository({ [LEDGER_STORAGE_KEY]: '{not json' });
    await expect(corrupt.repository.load()).resolves.toEqual({
      ok: false,
      error: 'corrupt_data',
    });
    await expect(
      corrupt.repository.completeOnboarding(onboardingInput)
    ).resolves.toEqual({ ok: false, error: 'corrupt_data' });
    expect(corrupt.control.data[LEDGER_STORAGE_KEY]).toBe('{not json');
    expect(corrupt.control.setCalls).toEqual([]);

    const futureRaw = JSON.stringify({ ledger: { schemaVersion: 2 } });
    const future = createRepository({ [LEDGER_STORAGE_KEY]: futureRaw });
    await expect(future.repository.load()).resolves.toEqual({
      ok: false,
      error: 'unsupported_version',
    });
    await expect(
      future.repository.completeOnboarding(onboardingInput)
    ).resolves.toEqual({ ok: false, error: 'unsupported_version' });
    expect(future.control.data[LEDGER_STORAGE_KEY]).toBe(futureRaw);
  });

  it('surfaces read failures and fails closed on broken referential data', async () => {
    const failing = createRepository();
    failing.control.failReads = true;
    await expect(failing.repository.load()).resolves.toEqual({
      ok: false,
      error: 'read_failed',
    });

    const broken = cloneLedger(populatedLedgerData);
    const firstTransaction = broken.transactions[0];
    if (!firstTransaction) throw new Error('Missing fixture transaction');
    broken.transactions[0] = {
      ...firstTransaction,
      accountId: 'acct_missing',
    };
    const brokenResult = await createRepository(storedLedger(broken)).repository.load();
    expect(brokenResult).toEqual({ ok: false, error: 'corrupt_data' });
  });
});

describe('AsyncStorageFinanceRepository serialization and write failures', () => {
  it('requires onboarding before mutations and returns typed errors without writing', async () => {
    const { repository, control } = createRepository();

    await expect(
      repository.saveAccount({ name: 'Cash', type: 'cash', openingBalance: 0 })
    ).resolves.toEqual({ ok: false, error: 'ledger_missing' });
    expect(control.setCalls).toEqual([]);
  });

  it('serializes concurrent mutations so none of them overwrite each other', async () => {
    const { repository, control } = createRepository();
    expectOk(await repository.completeOnboarding(onboardingInput));

    const [second, third] = await Promise.all([
      repository.saveAccount({ name: 'Bank', type: 'bank', openingBalance: 100 }),
      repository.saveAccount({ name: 'Card', type: 'card', openingBalance: -50 }),
    ]);

    expect(second.ok).toBe(true);
    expect(third.ok).toBe(true);
    expect(control.setCalls).toHaveLength(3);
    const loaded = await loadLedger(repository);
    expect(loaded.accounts.map((item) => item.id)).toEqual([
      'acct_1',
      'acct_2',
      'acct_3',
    ]);
    expect(loaded.accounts.map((item) => item.sortOrder)).toEqual([0, 1, 2]);
    expect(loaded.accounts.map((item) => item.name)).toEqual([
      'کیف پول',
      'Bank',
      'Card',
    ]);
  });

  it('leaves the stored snapshot untouched on a failed write and keeps the queue alive', async () => {
    const stored = storedLedger(populatedLedgerData);
    const { repository, control } = createRepository(stored);
    control.failWrites = true;

    await expect(
      repository.saveAccount({ name: 'New', type: 'cash', openingBalance: 0 })
    ).resolves.toEqual({ ok: false, error: 'write_failed' });
    expect(control.data[LEDGER_STORAGE_KEY]).toBe(stored[LEDGER_STORAGE_KEY]);

    control.failWrites = false;
    const saved = await repository.saveAccount({
      name: 'New',
      type: 'cash',
      openingBalance: 0,
    });
    expect(saved.ok).toBe(true);
    const loaded = await loadLedger(repository);
    expect(loaded.accounts).toHaveLength(populatedLedgerData.accounts.length + 1);
  });

  it('waits for an in-flight write before applying the next queued mutation', async () => {
    const stored = storedLedger(emptyLedgerData);
    const { repository, control } = createRepository(stored);
    const gate = createGate();
    control.writeGate = gate.promise;

    const first = repository.saveAccount({
      name: 'First',
      type: 'bank',
      openingBalance: 10,
    });
    const second = repository.saveAccount({
      name: 'Second',
      type: 'card',
      openingBalance: 20,
    });
    await Promise.resolve();
    expect(control.setCalls).toEqual([]);

    gate.release();
    const results = await Promise.all([first, second]);
    expect(results.every((result) => result.ok)).toBe(true);
    const loaded = await loadLedger(repository);
    expect(loaded.accounts.map((item) => item.name)).toEqual([
      'Main account',
      'First',
      'Second',
    ]);
  });
});

describe('AsyncStorageFinanceRepository accounts (AC-1, AC-4, AC-5, AC-6)', () => {
  it('AC-1: creates, renames, and retypes accounts with trimmed names', async () => {
    const { repository, control } = createRepository(storedLedger(emptyLedgerData));
    const created = await repository.saveAccount({
      name: '  Wallet  ',
      type: 'cash',
      openingBalance: -1000,
    });
    expect(created.ok).toBe(true);
    let loaded = expectOk(created);
    const added = loaded.accounts.find((item) => item.id === 'acct_1');
    expect(added).toMatchObject({
      id: 'acct_1',
      name: 'Wallet',
      type: 'cash',
      openingBalance: -1000,
      archived: false,
      sortOrder: 1,
    });

    const renamed = await repository.updateAccount('acct_1', {
      name: '  Bank account ',
      type: 'bank',
    });
    expect(renamed.ok).toBe(true);
    loaded = expectOk(renamed);
    expect(loaded.accounts.find((item) => item.id === 'acct_1')).toMatchObject({
      name: 'Bank account',
      type: 'bank',
      openingBalance: -1000,
    });

    const writesBefore = control.setCalls.length;
    await expect(
      repository.updateAccount('acct_1', { name: '   ', type: 'bank' })
    ).resolves.toEqual({ ok: false, error: 'account_name_required' });
    await expect(
      repository.updateAccount('acct_missing', { name: 'X', type: 'bank' })
    ).resolves.toEqual({ ok: false, error: 'account_not_found' });
    await expect(
      repository.saveAccount({ name: 'X', type: 'gold' as never, openingBalance: 0 })
    ).resolves.toEqual({ ok: false, error: 'account_type_invalid' });
    expect(control.setCalls.length).toBe(writesBefore);
  });

  it('AC-4: edits opening balance only while the account has zero transactions', async () => {
    const { repository, control } = createRepository(
      storedLedger(populatedLedgerData)
    );

    await expect(
      repository.updateOpeningBalance('acct_card', -12345)
    ).resolves.toMatchObject({ ok: true });
    const loaded = await loadLedger(repository);
    expect(
      loaded.accounts.find((item) => item.id === 'acct_card')?.openingBalance
    ).toBe(-12345);
    expect(loaded.transactions).toEqual(populatedLedgerData.transactions);

    const writesBefore = control.setCalls.length;
    await expect(
      repository.updateOpeningBalance('acct_cash', 500)
    ).resolves.toEqual({ ok: false, error: 'account_has_transactions' });
    await expect(
      repository.updateOpeningBalance('acct_card', undefined as never)
    ).resolves.toEqual({ ok: false, error: 'opening_balance_required' });
    await expect(
      repository.updateOpeningBalance('acct_card', 1.5)
    ).resolves.toEqual({ ok: false, error: 'opening_balance_invalid' });
    await expect(
      repository.updateOpeningBalance('acct_missing', 0)
    ).resolves.toEqual({ ok: false, error: 'account_not_found' });
    expect(control.setCalls.length).toBe(writesBefore);
  });

  it('AC-5: deletes only empty accounts that are not the last active account and not in use', async () => {
    const { repository } = createRepository(storedLedger(emptyLedgerData));

    await expect(repository.deleteAccount('acct_main')).resolves.toEqual({
      ok: false,
      error: 'last_active_account',
    });
    await expect(repository.deleteAccount('acct_missing')).resolves.toEqual({
      ok: false,
      error: 'account_not_found',
    });

    const populated = createRepository(storedLedger(populatedLedgerData)).repository;
    await expect(populated.deleteAccount('acct_cash')).resolves.toEqual({
      ok: false,
      error: 'account_has_transactions',
    });
    const deleted = await populated.deleteAccount('acct_card');
    expect(deleted.ok).toBe(true);
    expect(
      (await loadLedger(populated)).accounts.some(
        (item) => item.id === 'acct_card'
      )
    ).toBe(false);

    const ruleInUse = cloneLedger(emptyLedgerData);
    const ruleTemplate = populatedLedgerData.recurringRules[0];
    if (!ruleTemplate) throw new Error('Missing fixture rule');
    ruleInUse.accounts.push({
      id: 'acct_extra',
      name: 'Extra',
      type: 'bank',
      openingBalance: 0,
      archived: false,
      sortOrder: 1,
      createdAt: FIXTURE_TIMESTAMP,
    });
    ruleInUse.recurringRules.push({
      ...ruleTemplate,
      id: 'rule_extra',
      accountId: 'acct_extra',
    });
    await expect(
      createRepository(storedLedger(ruleInUse)).repository.deleteAccount('acct_extra')
    ).resolves.toEqual({ ok: false, error: 'account_in_use' });

    const jobInUse = cloneLedger(emptyLedgerData);
    const jobTemplate = populatedLedgerData.jobs[0];
    if (!jobTemplate) throw new Error('Missing fixture job');
    jobInUse.accounts.push({
      id: 'acct_extra',
      name: 'Extra',
      type: 'bank',
      openingBalance: 0,
      archived: false,
      sortOrder: 1,
      createdAt: FIXTURE_TIMESTAMP,
    });
    jobInUse.jobs.push({
      ...jobTemplate,
      id: 'job_extra',
      accountId: 'acct_extra',
    });
    await expect(
      createRepository(storedLedger(jobInUse)).repository.deleteAccount('acct_extra')
    ).resolves.toEqual({ ok: false, error: 'account_in_use' });

    const deletable = cloneLedger(emptyLedgerData);
    deletable.accounts.push({
      id: 'acct_extra',
      name: 'Extra',
      type: 'bank',
      openingBalance: 0,
      archived: false,
      sortOrder: 1,
      createdAt: FIXTURE_TIMESTAMP,
    });
    const deletableRepository = createRepository(storedLedger(deletable)).repository;
    const removed = await deletableRepository.deleteAccount('acct_extra');
    expect(removed.ok).toBe(true);
    expect(
      (await loadLedger(deletableRepository)).accounts.map((item) => item.id)
    ).toEqual(['acct_main']);
  });

  it('AC-6: archiving pauses active bound rules and deactivates bound jobs; unarchive does not resume them', async () => {
    const { repository } = createRepository(storedLedger(populatedLedgerData));

    const archived = expectOk(await repository.archiveAccount('acct_cash'));
    expect(
      archived.accounts.find((item) => item.id === 'acct_cash')?.archived
    ).toBe(true);
    const rule = (id: string) =>
      archived.recurringRules.find((item) => item.id === id)?.paused;
    expect(rule('rule_bill_cash')).toBe(true);
    expect(rule('rule_debt_pay')).toBe(true);
    expect(rule('rule_sub_bank')).toBe(false);
    expect(rule('rule_debt_rec')).toBe(false);
    expect(rule('rule_archived')).toBe(false);
    expect(rule('rule_completed')).toBe(false);
    const job = (id: string) =>
      archived.jobs.find((item) => item.id === id)?.active;
    expect(job('job_hourly')).toBe(false);
    expect(job('job_monthly')).toBe(true);
    expect(job('job_project')).toBe(false);

    const unarchived = expectOk(await repository.unarchiveAccount('acct_cash'));
    expect(
      unarchived.accounts.find((item) => item.id === 'acct_cash')?.archived
    ).toBe(false);
    expect(unarchived.recurringRules).toEqual(archived.recurringRules);
    expect(unarchived.jobs).toEqual(archived.jobs);
  });

  it('AC-6: refuses to archive the last active account and missing accounts', async () => {
    const { repository, control } = createRepository(storedLedger(emptyLedgerData));

    await expect(repository.archiveAccount('acct_main')).resolves.toEqual({
      ok: false,
      error: 'last_active_account',
    });
    await expect(repository.archiveAccount('acct_missing')).resolves.toEqual({
      ok: false,
      error: 'account_not_found',
    });
    await expect(repository.unarchiveAccount('acct_missing')).resolves.toEqual({
      ok: false,
      error: 'account_not_found',
    });
    expect(control.setCalls).toEqual([]);

    const populated = createRepository(storedLedger(populatedLedgerData)).repository;
    // Archiving an already-archived account is a no-op, not an error.
    await expect(populated.archiveAccount('acct_old')).resolves.toMatchObject({
      ok: true,
    });
    // Unarchiving an already-active account is a no-op, not an error.
    await expect(populated.unarchiveAccount('acct_card')).resolves.toMatchObject({
      ok: true,
    });
  });
});

describe('AsyncStorageFinanceRepository settings and profile', () => {
  it('updates settings and profile name through validation', async () => {
    let tick = 0;
    const base = new Date('2026-03-01T00:00:00.000Z').getTime();
    const advancingMemory = createMemoryStorage(storedLedger(populatedLedgerData));
    const advancing = new AsyncStorageFinanceRepository(advancingMemory.storage, {
      now: () => new Date(base + (tick += 1) * 1000).toISOString(),
      today: () => '2026-01-01',
      newId: (prefix) => `${prefix}_test`,
    });

    const settings = expectOk(
      await advancing.updateSettings({ theme: 'dark', currencyDisplay: 'rial' })
    );
    expect(settings.settings).toEqual({
      ...populatedLedgerData.settings,
      theme: 'dark',
      currencyDisplay: 'rial',
      updatedAt: '2026-03-01T00:00:01.000Z',
    });
    expect(settings.ledger.updatedAt).toBe('2026-03-01T00:00:01.000Z');

    const renamed = expectOk(await advancing.updateProfileName('  علی  '));
    expect(renamed.ledger.profileName).toBe('علی');
    expect(renamed.ledger.updatedAt).toBe('2026-03-01T00:00:02.000Z');
    const cleared = expectOk(await advancing.updateProfileName('   '));
    expect(cleared.ledger.profileName).toBe('');

    const writesBefore = advancingMemory.control.setCalls.length;
    await expect(
      advancing.updateSettings({ theme: 'sepia' as never })
    ).resolves.toEqual({ ok: false, error: 'settings_invalid' });
    await expect(
      advancing.updateProfileName('a'.repeat(41))
    ).resolves.toEqual({ ok: false, error: 'profile_name_too_long' });
    expect(advancingMemory.control.setCalls.length).toBe(writesBefore);
  });
});

describe('AsyncStorageFinanceRepository categories (AC-8, AC-9)', () => {
  it('AC-8: saves and updates custom categories with trimmed names', async () => {
    const { repository, control } = createRepository(
      storedLedger(populatedLedgerData)
    );

    const saved = expectOk(
      await repository.saveCategory({
        kind: 'expense',
        name: '  کتاب  ',
        color: 'chart-2',
        icon: 'book',
      })
    );
    const created = saved.categories.find((item) => item.id === 'cat_1');
    expect(created).toEqual({
      id: 'cat_1',
      kind: 'expense',
      nameKey: null,
      name: 'کتاب',
      color: 'chart-2',
      icon: 'book',
      archived: false,
      sortOrder: 12,
      createdAt: FIXTURE_TIMESTAMP,
    });

    const updated = expectOk(
      await repository.updateCategory('cat_books', {
        name: '  Novels ',
        color: 'chart-1',
        icon: 'star',
      })
    );
    expect(updated.categories.find((item) => item.id === 'cat_books')).toMatchObject({
      name: 'Novels',
      color: 'chart-1',
      icon: 'star',
    });

    const writesBefore = control.setCalls.length;
    await expect(
      repository.updateCategory('expense:food', {
        name: 'Renamed seeded',
        color: 'chart-1',
        icon: 'food',
      })
    ).resolves.toEqual({ ok: false, error: 'category_seeded_readonly' });
    await expect(
      repository.updateCategory('cat_missing', {
        name: 'X',
        color: 'chart-1',
        icon: 'food',
      })
    ).resolves.toEqual({ ok: false, error: 'category_not_found' });
    await expect(
      repository.updateCategory('cat_books', {
        name: '   ',
        color: 'chart-1',
        icon: 'food',
      })
    ).resolves.toEqual({ ok: false, error: 'category_name_required' });
    await expect(
      repository.saveCategory({
        kind: 'other' as never,
        name: 'X',
        color: 'chart-1',
        icon: 'food',
      })
    ).resolves.toEqual({ ok: false, error: 'category_kind_invalid' });
    expect(control.setCalls.length).toBe(writesBefore);
  });

  it('AC-9: archives and unarchives custom categories without touching usage', async () => {
    const { repository } = createRepository(storedLedger(populatedLedgerData));

    const archived = expectOk(await repository.archiveCategory('cat_books'));
    expect(
      archived.categories.find((item) => item.id === 'cat_books')?.archived
    ).toBe(true);
    expect(archived.transactions).toEqual(populatedLedgerData.transactions);
    expect(archived.recurringRules).toEqual(populatedLedgerData.recurringRules);
    expect(archived.jobs).toEqual(populatedLedgerData.jobs);
    expect(archived.budgets).toEqual(populatedLedgerData.budgets);

    const unarchived = expectOk(await repository.unarchiveCategory('cat_books'));
    expect(
      unarchived.categories.find((item) => item.id === 'cat_books')?.archived
    ).toBe(false);

    await expect(repository.archiveCategory('cat_missing')).resolves.toEqual({
      ok: false,
      error: 'category_not_found',
    });
    await expect(repository.unarchiveCategory('cat_missing')).resolves.toEqual({
      ok: false,
      error: 'category_not_found',
    });
    // Seeded categories can be archived/unarchived but never renamed.
    const seededArchived = expectOk(await repository.archiveCategory('expense:food'));
    expect(
      seededArchived.categories.find((item) => item.id === 'expense:food')?.archived
    ).toBe(true);
    const seededRestored = expectOk(await repository.unarchiveCategory('expense:food'));
    expect(
      seededRestored.categories.find((item) => item.id === 'expense:food')?.archived
    ).toBe(false);
  });
});

describe('AsyncStorageFinanceRepository transactions (AC-1, AC-2, AC-3, AC-6, AC-9)', () => {
  it('saves, updates, and deletes expenses with typed errors and no writes on failure', async () => {
    const { repository, control } = createRepository(
      storedLedger(populatedLedgerData)
    );
    const saved = expectOk(
      await repository.saveTransaction({
        type: 'expense',
        amount: 90000,
        accountId: 'acct_cash',
        categoryId: 'expense:food',
        date: '2025-12-20',
        note: '  Lunch ',
      })
    );
    const created = saved.transactions.find((item) => item.id === 'txn_1');
    expect(created).toEqual({
      id: 'txn_1',
      type: 'expense',
      amount: 90000,
      accountId: 'acct_cash',
      categoryId: 'expense:food',
      recurringId: null,
      occurrenceDate: null,
      date: '2025-12-20',
      note: 'Lunch',
      createdAt: FIXTURE_TIMESTAMP,
    });
    expect(control.setCalls).toEqual([LEDGER_STORAGE_KEY]);
    const loaded = await loadLedger(repository);
    expect(loaded).toEqual(saved);

    const updated = expectOk(
      await repository.updateTransaction('txn_1', {
        type: 'expense',
        amount: 95000,
        accountId: 'acct_bank',
        categoryId: null,
        date: '2025-12-21',
        note: null,
      })
    );
    expect(
      updated.transactions.find((item) => item.id === 'txn_1')
    ).toMatchObject({
      amount: 95000,
      accountId: 'acct_bank',
      categoryId: null,
      date: '2025-12-21',
      note: null,
      createdAt: FIXTURE_TIMESTAMP,
    });

    const deleted = expectOk(await repository.deleteTransaction('txn_1'));
    expect(deleted.transactions.some((item) => item.id === 'txn_1')).toBe(false);
    expect(control.setCalls).toHaveLength(3);

    const writesBefore = control.setCalls.length;
    await expect(
      repository.updateTransaction('txn_missing', {
        type: 'expense',
        amount: 1000,
        accountId: 'acct_cash',
        categoryId: null,
        date: '2025-12-21',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'transaction_not_found' });
    await expect(repository.deleteTransaction('txn_missing')).resolves.toEqual({
      ok: false,
      error: 'transaction_not_found',
    });
    await expect(
      repository.saveTransaction({
        type: 'expense',
        amount: 0,
        accountId: 'acct_cash',
        categoryId: 'expense:food',
        date: '2025-12-21',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'transaction_amount_zero' });
    await expect(
      repository.saveTransaction({
        type: 'expense',
        amount: 1000,
        accountId: 'acct_cash',
        categoryId: 'expense:food',
        date: '2027-01-01',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'transaction_date_future' });
    expect(control.setCalls.length).toBe(writesBefore);
    expect(await loadLedger(repository)).toEqual(deleted);
  });

  it('saves transfers as paired legs and deletes both legs from either id', async () => {
    const { repository, control, setIdCounter } = createRepository(
      storedLedger(populatedLedgerData)
    );
    setIdCounter(100);
    const saved = expectOk(
      await repository.saveTransaction({
        type: 'transfer',
        fromAccountId: 'acct_cash',
        toAccountId: 'acct_bank',
        amount: 75000,
        date: '2025-12-22',
        note: null,
      })
    );
    const legs = saved.transactions.filter(
      (item) => item.type === 'transfer' && item.date === '2025-12-22'
    );
    expect(legs).toHaveLength(2);
    const transferIds = new Set(
      legs.map((item) => (item.type === 'transfer' ? item.transferId : ''))
    );
    expect(transferIds.size).toBe(1);
    expect(
      legs.filter((item) => item.type === 'transfer' && item.direction === 'out')
    ).toHaveLength(1);
    expect(
      legs.filter((item) => item.type === 'transfer' && item.direction === 'in')
    ).toHaveLength(1);
    expect(control.setCalls).toEqual([LEDGER_STORAGE_KEY]);

    const legId = legs[0]?.id;
    if (!legId) throw new Error('Expected a saved transfer leg');
    const deleted = expectOk(await repository.deleteTransaction(legId));
    expect(
      deleted.transactions.filter(
        (item) => item.type === 'transfer' && transferIds.has(item.transferId)
      )
    ).toEqual([]);
    expect(await loadLedger(repository)).toEqual(deleted);
  });

  it('requires onboarding before saving transactions', async () => {
    const { repository, control } = createRepository();

    await expect(
      repository.saveTransaction({
        type: 'expense',
        amount: 1000,
        accountId: 'acct_main',
        categoryId: null,
        date: '2025-12-20',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'ledger_missing' });
    expect(control.setCalls).toEqual([]);
  });
});

describe('AsyncStorageFinanceRepository salary materialization and settlement', () => {
  it('materializes due salaries on load and persists only when changed', async () => {
    const { repository, control } = createRepository(
      storedLedger(populatedLedgerData),
      { today: () => '2026-02-01' }
    );

    const loaded = await loadLedger(repository);

    expect(loaded.transactions.find((item) => item.id === 'txn_salary_job_monthly_2026-01-01')).toEqual({
      id: 'txn_salary_job_monthly_2026-01-01',
      type: 'income',
      amount: 8000000,
      accountId: 'acct_bank',
      categoryId: 'income:salary',
      recurringId: null,
      occurrenceDate: null,
      jobId: 'job_monthly',
      periodKey: '2026-01-01',
      hourLogId: null,
      date: '2026-01-25',
      note: null,
      createdAt: populatedLedgerData.ledger.updatedAt,
    });
    expect(
      loaded.jobs.find((item) => item.id === 'job_monthly')
    ).toMatchObject({
      postedPeriodKeys: ['2026-01-01'],
      updatedAt: populatedLedgerData.ledger.updatedAt,
    });
    expect(control.setCalls).toEqual([LEDGER_STORAGE_KEY]);
    expect(JSON.parse(control.data[LEDGER_STORAGE_KEY] ?? '')).toEqual(loaded);

    const writesAfterFirstLoad = control.setCalls.length;
    const again = await loadLedger(repository);
    expect(again).toEqual(loaded);
    expect(control.setCalls).toHaveLength(writesAfterFirstLoad);
  });

  it('does not write on load when no salary is due, and fails closed when materialization cannot persist', async () => {
    const idle = createRepository(storedLedger(populatedLedgerData), {
      today: () => '2026-01-24',
    });
    const unchanged = await loadLedger(idle.repository);
    expect(unchanged.jobs.find((item) => item.id === 'job_monthly')?.postedPeriodKeys).toEqual([]);
    expect(idle.control.setCalls).toEqual([]);

    const failing = createRepository(storedLedger(populatedLedgerData), {
      today: () => '2026-02-01',
    });
    failing.control.failWrites = true;
    await expect(failing.repository.load()).resolves.toEqual({
      ok: false,
      error: 'write_failed',
    });
    expect(failing.control.data[LEDGER_STORAGE_KEY]).toBe(
      JSON.stringify(populatedLedgerData)
    );
  });

  it('settles a recurring occurrence, persists it, and rejects stale or invalid inputs without writing', async () => {
    const now = '2026-02-20T12:00:00.000Z';
    const { repository, control } = createRepository(
      storedLedger(populatedLedgerData),
      { now: () => now, today: () => '2026-02-20' }
    );
    // Materialize due salaries on load before the user settles an occurrence.
    const loaded = await loadLedger(repository);
    expect(
      loaded.jobs.find((item) => item.id === 'job_monthly')?.postedPeriodKeys
    ).toEqual(['2026-01-01']);
    control.setCalls.length = 0;

    const settled = expectOk(
      await repository.settleRecurringOccurrence('rule_bill_cash', {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-18',
        amount: 150000,
        accountId: 'acct_cash',
        note: '  February rent ',
      })
    );
    expect(settled.transactions.find((item) => item.id === 'txn_1')).toEqual({
      id: 'txn_1',
      type: 'expense',
      amount: 150000,
      accountId: 'acct_cash',
      categoryId: 'expense:bills',
      recurringId: 'rule_bill_cash',
      occurrenceDate: '2026-02-15',
      date: '2026-02-18',
      note: 'February rent',
      createdAt: now,
    });
    expect(
      settled.recurringRules.find((item) => item.id === 'rule_bill_cash')
    ).toMatchObject({
      currentDueDate: '2026-03-15',
      updatedAt: now,
    });
    expect(control.setCalls).toEqual([LEDGER_STORAGE_KEY]);
    expect(JSON.parse(control.data[LEDGER_STORAGE_KEY] ?? '')).toEqual(settled);
    expect(await loadLedger(repository)).toEqual(settled);

    const writesBefore = control.setCalls.length;
    await expect(
      repository.settleRecurringOccurrence('rule_bill_cash', {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-18',
        amount: 150000,
        accountId: 'acct_cash',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'recurring_occurrence_mismatch' });
    await expect(
      repository.settleRecurringOccurrence('rule_bill_cash', {
        occurrenceDate: '2026-03-15',
        settledDate: '2026-02-18',
        amount: 0,
        accountId: 'acct_cash',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'recurring_amount_invalid' });
    await expect(
      repository.settleRecurringOccurrence('rule_missing', {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-18',
        accountId: 'acct_cash',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'recurring_not_found' });
    expect(control.setCalls).toHaveLength(writesBefore);
    expect(JSON.parse(control.data[LEDGER_STORAGE_KEY] ?? '')).toEqual(settled);
  });
});
