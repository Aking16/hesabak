import { act, render, waitFor } from '@testing-library/react-native';
import { useEffect } from 'react';

import {
  LedgerProvider,
  useLedger,
  type LedgerContextValue,
} from '../ledger-context';
import {
  emptyLedgerState,
  populatedLedgerData,
  seededCategories,
} from '../mock/fixtures';
import {
  createMockFinanceRepository,
  type MockFinanceRepository,
} from '../mock/finance-repository.mock';
import type {
  Category,
  FinanceResult,
  LedgerData,
  OnboardingInput,
} from '../types';

type LedgerProbeRef = { current: LedgerContextValue | null };

/**
 * Captures the live context value on every render so tests can invoke context
 * methods and assert on committed state without relying on UI snapshots.
 */
function LedgerProbe({ probeRef }: { probeRef: LedgerProbeRef }) {
  const ledger = useLedger();
  useEffect(() => {
    probeRef.current = ledger;
  }, [ledger, probeRef]);
  return null;
}

async function renderLedger(options: {
  initialData: LedgerData | null;
  repository: MockFinanceRepository;
}) {
  const probeRef: LedgerProbeRef = { current: null };
  const utils = await render(
    <LedgerProvider
      initialData={options.initialData}
      repository={options.repository}>
      <LedgerProbe probeRef={probeRef} />
    </LedgerProvider>
  );

  const getLedger = (): LedgerContextValue => {
    const current = probeRef.current;
    if (!current) throw new Error('LedgerProbe did not render');
    return current;
  };

  return { ...utils, getLedger };
}

function expectOk(result: FinanceResult<LedgerData>): LedgerData {
  if (!result.ok) throw new Error(`Expected ok, got ${result.error}`);
  return result.data;
}

function requireData(data: LedgerData | null): LedgerData {
  if (!data) throw new Error('Expected ledger data to be present');
  return data;
}

function categoryContent(category: Category) {
  return {
    id: category.id,
    kind: category.kind,
    nameKey: category.nameKey,
    name: category.name,
    color: category.color,
    icon: category.icon,
    archived: category.archived,
    sortOrder: category.sortOrder,
  };
}

const onboardingInput: OnboardingInput = {
  language: 'fa',
  calendar: 'jalali',
  profileName: '  Sara  ',
  account: { name: '  Main cash ', type: 'cash', openingBalance: -25000 },
};

describe('LedgerProvider.completeOnboarding', () => {
  it('AC-6: creates a complete seeded ledger from a null starting state', async () => {
    const repository = createMockFinanceRepository({ initial: null });
    const { getLedger } = await renderLedger({
      initialData: null,
      repository,
    });

    expect(getLedger().data).toBeNull();
    expect(getLedger().status).toBe('ready');
    expect(repository.getStored()).toBeNull();

    let result!: FinanceResult<LedgerData>;
    await act(async () => {
      result = await getLedger().completeOnboarding(onboardingInput);
    });

    const returned = expectOk(result);
    await waitFor(() => {
      expect(getLedger().data).not.toBeNull();
    });

    const context = getLedger();
    expect(context.status).toBe('ready');
    expect(context.error).toBeNull();
    const data = requireData(context.data);

    expect(data).toEqual(returned);
    expect(data.ledger).toMatchObject({
      schemaVersion: 1,
      profileName: 'Sara',
      calendar: 'jalali',
      currency: 'toman',
      onboardingComplete: true,
    });
    expect(data.settings).toMatchObject({
      language: 'fa',
      theme: 'system',
      fontScale: 'medium',
      currencyDisplay: 'toman',
      appLockEnabled: false,
    });

    expect(data.accounts).toHaveLength(1);
    expect(data.accounts[0]).toMatchObject({
      name: 'Main cash',
      type: 'cash',
      openingBalance: -25000,
      archived: false,
      sortOrder: 0,
    });
    expect(typeof data.accounts[0].id).toBe('string');
    expect(data.accounts[0].id.length).toBeGreaterThan(0);

    expect(data.categories.map(categoryContent)).toEqual(
      seededCategories.map(categoryContent)
    );
    expect(data.categories).toHaveLength(seededCategories.length);
    expect(
      data.categories.filter((category) => category.kind === 'expense')
    ).toHaveLength(
      seededCategories.filter((category) => category.kind === 'expense').length
    );
    expect(
      data.categories.filter((category) => category.kind === 'income')
    ).toHaveLength(
      seededCategories.filter((category) => category.kind === 'income').length
    );

    expect(data.transactions).toEqual([]);
    expect(data.recurringRules).toEqual([]);
    expect(data.jobs).toEqual([]);
    expect(data.hourLogs).toEqual([]);
    expect(data.budgets).toEqual([]);

    expect(repository.getStored()).toEqual(data);
    expect(repository.getStored()).toBe(data);
  });

  it('allows an empty profile name and a zero opening balance', async () => {
    const repository = createMockFinanceRepository({ initial: null });
    const { getLedger } = await renderLedger({
      initialData: null,
      repository,
    });

    const input: OnboardingInput = {
      language: 'en',
      calendar: 'gregorian',
      profileName: '   ',
      account: { name: 'Cash', type: 'cash', openingBalance: 0 },
    };

    let result!: FinanceResult<LedgerData>;
    await act(async () => {
      result = await getLedger().completeOnboarding(input);
    });

    const returned = expectOk(result);
    const context = getLedger();
    const data = requireData(context.data);

    expect(data.ledger.profileName).toBe('');
    expect(data.ledger.onboardingComplete).toBe(true);
    expect(data.accounts).toHaveLength(1);
    expect(data.accounts[0].openingBalance).toBe(0);
    expect(data.accounts[0].name).toBe('Cash');
    expect(data).toEqual(returned);
    expect(repository.getStored()).toEqual(data);
  });

  it('is idempotent when the ledger already exists', async () => {
    const repository = createMockFinanceRepository({
      initial: emptyLedgerState,
    });
    const { getLedger } = await renderLedger({
      initialData: emptyLedgerState,
      repository,
    });

    const before = getLedger().data;
    expect(before).toBe(emptyLedgerState);

    let result!: FinanceResult<LedgerData>;
    await act(async () => {
      result = await getLedger().completeOnboarding(onboardingInput);
    });

    expect(result.ok).toBe(true);
    const returned = expectOk(result);
    expect(returned).toBe(emptyLedgerState);

    const context = getLedger();
    const data = requireData(context.data);
    expect(data).toBe(emptyLedgerState);
    expect(data.ledger.onboardingComplete).toBe(true);
    expect(data.accounts).toHaveLength(1);
    expect(data.accounts[0].name).toBe('Main account');
    expect(data.categories).toHaveLength(seededCategories.length);
    expect(new Set(data.categories.map((category) => category.id)).size).toBe(
      data.categories.length
    );
    expect(data.categories.map(categoryContent)).toEqual(
      seededCategories.map(categoryContent)
    );
    expect(repository.getStored()).toBe(emptyLedgerState);
  });

  it('returns the error without committing on failure and can retry', async () => {
    const repository = createMockFinanceRepository({ initial: null });
    const { getLedger } = await renderLedger({
      initialData: null,
      repository,
    });

    repository.failNextMutation('write_failed');

    let failed!: FinanceResult<LedgerData>;
    await act(async () => {
      failed = await getLedger().completeOnboarding(onboardingInput);
    });

    expect(failed).toEqual({ ok: false, error: 'write_failed' });
    expect(getLedger().data).toBeNull();
    expect(getLedger().status).toBe('ready');
    expect(getLedger().error).toBeNull();
    expect(repository.getStored()).toBeNull();

    let retried!: FinanceResult<LedgerData>;
    await act(async () => {
      retried = await getLedger().completeOnboarding(onboardingInput);
    });

    const returned = expectOk(retried);
    await waitFor(() => {
      expect(getLedger().data).not.toBeNull();
    });
    const context = getLedger();
    const data = requireData(context.data);
    expect(context.status).toBe('ready');
    expect(context.error).toBeNull();
    expect(data).toEqual(returned);
    expect(data.ledger.profileName).toBe('Sara');
    expect(repository.getStored()).toEqual(data);
  });

  it('shares one in-flight completion across double calls', async () => {
    const repository = createMockFinanceRepository({ initial: null });
    const originalComplete = repository.completeOnboarding.bind(repository);
    let releaseGate!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseGate = resolve;
    });
    const completeSpy = jest.fn(
      async (input: OnboardingInput): Promise<FinanceResult<LedgerData>> => {
        await gate;
        return originalComplete(input);
      }
    );
    repository.completeOnboarding = completeSpy;

    const { getLedger } = await renderLedger({
      initialData: null,
      repository,
    });

    let first!: Promise<FinanceResult<LedgerData>>;
    let second!: Promise<FinanceResult<LedgerData>>;
    await act(async () => {
      const { completeOnboarding } = getLedger();
      first = completeOnboarding(onboardingInput);
      second = completeOnboarding(onboardingInput);
    });

    expect(completeSpy).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
    expect(getLedger().data).toBeNull();

    releaseGate();
    let firstResult!: FinanceResult<LedgerData>;
    let secondResult!: FinanceResult<LedgerData>;
    await act(async () => {
      firstResult = await first;
      secondResult = await second;
    });

    expect(completeSpy).toHaveBeenCalledTimes(1);
    expect(secondResult).toEqual(firstResult);
    const returned = expectOk(secondResult);
    await waitFor(() => {
      expect(getLedger().data).not.toBeNull();
    });
    const context = getLedger();
    const data = requireData(context.data);
    expect(data).toEqual(returned);
    expect(data.accounts).toHaveLength(1);
    expect(repository.getStored()).toEqual(data);
  });
});

describe('LedgerProvider transaction commands (AC-1, AC-2, AC-3)', () => {
  it('saves, updates, and deletes transactions and commits each snapshot', async () => {
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
    });
    const { getLedger } = await renderLedger({
      initialData: populatedLedgerData,
      repository,
    });

    let saved!: FinanceResult<LedgerData>;
    await act(async () => {
      saved = await getLedger().saveTransaction({
        type: 'expense',
        amount: 45000,
        accountId: 'acct_cash',
        categoryId: 'expense:food',
        date: '2026-01-15',
        note: '  Coffee ',
      });
    });
    const savedData = expectOk(saved);
    await waitFor(() => {
      expect(getLedger().data).toEqual(savedData);
    });
    expect(repository.getStored()).toEqual(savedData);
    const created = savedData.transactions.find(
      (item) =>
        item.type === 'expense' &&
        item.date === '2026-01-15' &&
        item.amount === 45000
    );
    if (!created) throw new Error('Expected the new expense');
    expect(created).toMatchObject({
      amount: 45000,
      accountId: 'acct_cash',
      categoryId: 'expense:food',
      note: 'Coffee',
    });

    let updated!: FinanceResult<LedgerData>;
    await act(async () => {
      updated = await getLedger().updateTransaction(created.id, {
        type: 'expense',
        amount: 50000,
        accountId: 'acct_bank',
        categoryId: 'expense:transport',
        date: '2026-01-16',
        note: null,
      });
    });
    const updatedData = expectOk(updated);
    await waitFor(() => {
      expect(getLedger().data).toEqual(updatedData);
    });
    expect(repository.getStored()).toEqual(updatedData);
    expect(
      updatedData.transactions.find((item) => item.id === created.id)
    ).toMatchObject({
      amount: 50000,
      accountId: 'acct_bank',
      categoryId: 'expense:transport',
      date: '2026-01-16',
      note: null,
    });

    let deleted!: FinanceResult<LedgerData>;
    await act(async () => {
      deleted = await getLedger().deleteTransaction(created.id);
    });
    const deletedData = expectOk(deleted);
    await waitFor(() => {
      expect(getLedger().data).toEqual(deletedData);
    });
    expect(repository.getStored()).toEqual(deletedData);
    expect(
      deletedData.transactions.some((item) => item.id === created.id)
    ).toBe(false);
  });

  it('keeps the committed snapshot when a transaction command fails', async () => {
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
    });
    const { getLedger } = await renderLedger({
      initialData: populatedLedgerData,
      repository,
    });
    const before = getLedger().data;

    let invalid!: FinanceResult<LedgerData>;
    await act(async () => {
      invalid = await getLedger().saveTransaction({
        type: 'expense',
        amount: 0,
        accountId: 'acct_cash',
        categoryId: 'expense:food',
        date: '2026-01-15',
        note: null,
      });
    });
    expect(invalid).toEqual({ ok: false, error: 'transaction_amount_zero' });
    expect(getLedger().data).toBe(before);
    expect(getLedger().status).toBe('ready');
    expect(repository.getStored()).toBe(populatedLedgerData);

    repository.failNextMutation('write_failed');
    let failed!: FinanceResult<LedgerData>;
    await act(async () => {
      failed = await getLedger().deleteTransaction('txn_food');
    });
    expect(failed).toEqual({ ok: false, error: 'write_failed' });
    expect(getLedger().data).toBe(before);
    expect(getLedger().status).toBe('ready');
    expect(repository.getStored()).toBe(populatedLedgerData);
  });
});

describe('LedgerProvider.settleRecurringOccurrence', () => {
  const NOW = '2026-02-20T12:00:00.000Z';

  it('settles an occurrence through the repository and commits the snapshot', async () => {
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
      now: () => NOW,
      today: () => '2026-02-20',
    });
    const { getLedger } = await renderLedger({
      initialData: populatedLedgerData,
      repository,
    });

    let settled!: FinanceResult<LedgerData>;
    await act(async () => {
      settled = await getLedger().settleRecurringOccurrence('rule_bill_cash', {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-18',
        amount: 150000,
        accountId: 'acct_cash',
        note: '  February rent ',
      });
    });
    const settledData = expectOk(settled);

    await waitFor(() => {
      expect(getLedger().data).toEqual(settledData);
    });
    expect(getLedger().status).toBe('ready');
    expect(repository.getStored()).toEqual(settledData);
    expect(settledData.transactions[settledData.transactions.length - 1]).toMatchObject({
      id: 'txn_mock_1',
      type: 'expense',
      amount: 150000,
      accountId: 'acct_cash',
      categoryId: 'expense:bills',
      recurringId: 'rule_bill_cash',
      occurrenceDate: '2026-02-15',
      date: '2026-02-18',
      note: 'February rent',
    });
    expect(
      settledData.recurringRules.find((item) => item.id === 'rule_bill_cash')
    ).toMatchObject({
      currentDueDate: '2026-03-15',
      updatedAt: NOW,
    });
  });

  it('keeps the committed snapshot on validation and repository failures', async () => {
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
      now: () => NOW,
      today: () => '2026-02-20',
    });
    const { getLedger } = await renderLedger({
      initialData: populatedLedgerData,
      repository,
    });
    const before = getLedger().data;

    let stale!: FinanceResult<LedgerData>;
    await act(async () => {
      stale = await getLedger().settleRecurringOccurrence('rule_bill_cash', {
        occurrenceDate: '2026-02-16',
        settledDate: '2026-02-18',
        accountId: 'acct_cash',
        note: null,
      });
    });
    expect(stale).toEqual({ ok: false, error: 'recurring_occurrence_mismatch' });
    expect(getLedger().data).toBe(before);
    expect(repository.getStored()).toBe(populatedLedgerData);

    repository.failNextMutation('write_failed');
    let failed!: FinanceResult<LedgerData>;
    await act(async () => {
      failed = await getLedger().settleRecurringOccurrence('rule_bill_cash', {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-18',
        amount: 150000,
        accountId: 'acct_cash',
        note: null,
      });
    });
    expect(failed).toEqual({ ok: false, error: 'write_failed' });
    expect(getLedger().data).toBe(before);
    expect(getLedger().status).toBe('ready');
    expect(repository.getStored()).toBe(populatedLedgerData);
  });

  it('returns write_failed when a repository does not implement settlement', async () => {
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
    });
    repository.settleRecurringOccurrence = undefined as never;
    const { getLedger } = await renderLedger({
      initialData: populatedLedgerData,
      repository,
    });

    let result!: FinanceResult<LedgerData>;
    await act(async () => {
      result = await getLedger().settleRecurringOccurrence('rule_bill_cash', {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-18',
        amount: 150000,
        accountId: 'acct_cash',
        note: null,
      });
    });
    expect(result).toEqual({ ok: false, error: 'write_failed' });
    expect(getLedger().data).toBe(populatedLedgerData);
    expect(repository.getStored()).toBe(populatedLedgerData);
  });
});
