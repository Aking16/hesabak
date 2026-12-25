import { populatedLedgerData } from '../fixtures';
import type { FinanceResult, LedgerData } from '../../types';
import { createMockFinanceRepository } from '../finance-repository.mock';

const NOW = '2026-02-20T12:00:00.000Z';

function expectOk<T>(result: FinanceResult<T>): T {
  if (!result.ok) throw new Error(`Expected ok, got ${result.error}`);
  return result.data;
}

function expectStored(
  result: FinanceResult<LedgerData | null>
): LedgerData {
  const data = expectOk(result);
  if (!data) throw new Error('Expected a stored ledger');
  return data;
}

describe('createMockFinanceRepository salary materialization', () => {
  it('materializes due salaries on load and keeps repeated loads idempotent', async () => {
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
      today: () => '2026-02-01',
    });

    const first = expectStored(await repository.load());
    expect(
      first.transactions.find(
        (item) => item.id === 'txn_salary_job_monthly_2026-01-01'
      )
    ).toMatchObject({
      type: 'income',
      amount: 8000000,
      accountId: 'acct_bank',
      categoryId: 'income:salary',
      jobId: 'job_monthly',
      periodKey: '2026-01-01',
      date: '2026-01-25',
    });
    expect(repository.getStored()).toBe(first);

    const second = expectStored(await repository.load());
    expect(second).toBe(first);
    expect(
      second.transactions.filter(
        (item) =>
          item.type === 'income' &&
          item.jobId === 'job_monthly' &&
          item.periodKey === '2026-01-01'
      )
    ).toHaveLength(1);
  });

  it('returns null or errors without materializing when unloaded', async () => {
    const empty = createMockFinanceRepository({ initial: null });
    await expect(empty.load()).resolves.toEqual({ ok: true, data: null });

    const failing = createMockFinanceRepository({
      initial: populatedLedgerData,
      today: () => '2026-02-01',
    });
    failing.failNextLoad('read_failed');
    await expect(failing.load()).resolves.toEqual({
      ok: false,
      error: 'read_failed',
    });
    expect(failing.getStored()).toBe(populatedLedgerData);
  });
});

describe('createMockFinanceRepository settlement', () => {
  it('settles recurring occurrences and stores the updated ledger', async () => {
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
      now: () => NOW,
      today: () => '2026-02-20',
    });

    const settled = expectOk(
      await repository.settleRecurringOccurrence('rule_debt_pay', {
        occurrenceDate: '2026-02-05',
        settledDate: '2026-02-06',
        principal: 120000,
        interest: 18000,
        accountId: 'acct_cash',
        note: 'Installment',
      })
    );
    expect(settled.transactions[settled.transactions.length - 1]).toEqual({
      id: 'txn_mock_1',
      type: 'debt_payment',
      principal: 120000,
      interest: 18000,
      accountId: 'acct_cash',
      recurringId: 'rule_debt_pay',
      direction: 'payable',
      categoryId: 'expense:bills',
      occurrenceDate: '2026-02-05',
      date: '2026-02-06',
      note: 'Installment',
      createdAt: NOW,
    });
    expect(repository.getStored()).toBe(settled);
    expect(
      settled.recurringRules.find((item) => item.id === 'rule_debt_pay')
    ).toMatchObject({ currentDueDate: '2026-03-05', updatedAt: NOW });
  });

  it('returns typed errors without replacing the stored ledger', async () => {
    const repository = createMockFinanceRepository({
      initial: populatedLedgerData,
      now: () => NOW,
      today: () => '2026-02-20',
    });

    await expect(
      repository.settleRecurringOccurrence('rule_missing', {
        occurrenceDate: '2026-02-05',
        settledDate: '2026-02-06',
        accountId: 'acct_cash',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'recurring_not_found' });
    expect(repository.getStored()).toBe(populatedLedgerData);

    repository.failNextMutation('write_failed');
    await expect(
      repository.settleRecurringOccurrence('rule_bill_cash', {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-18',
        amount: 150000,
        accountId: 'acct_cash',
        note: null,
      })
    ).resolves.toEqual({ ok: false, error: 'write_failed' });
    expect(repository.getStored()).toBe(populatedLedgerData);
  });
});
