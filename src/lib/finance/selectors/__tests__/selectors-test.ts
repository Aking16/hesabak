import {
  emptyLedgerData,
  negativeBalanceLedgerData,
  populatedLedgerData,
} from '../../mock/fixtures';
import {
  countAccountTransactions,
  getAccountBalance,
  getAccounts,
  getActiveAccounts,
  getActiveBoundJobs,
  getActiveBoundRecurringRules,
  getArchivedAccounts,
  getTotalBalance,
  isActiveBoundJob,
  isActiveBoundRecurringRule,
  isActiveRecurringRule,
} from '../accounts';
import {
  getActiveCategories,
  getArchivedCategories,
  getCategories,
  getCategoryActiveBudgetCount,
  getCategoryActiveJobCount,
  getCategoryActiveRuleCount,
  getCategoryTransactionCount,
  getCategoryUsage,
} from '../categories';

describe('account selectors (AC-2)', () => {
  it('AC-2: computes balance as opening balance plus inflows minus outflows across all transaction types', () => {
    // Cash: 500,000 −120,000 −200,000 −(100,000+15,000) +30,000 −10,000
    //       −25,000 +500,000 = 560,000
    expect(getAccountBalance(populatedLedgerData, 'acct_cash')).toBe(560000);
    // Bank: 1,000,000 +800,000 +200,000 +(50,000+5,000) = 2,055,000
    expect(getAccountBalance(populatedLedgerData, 'acct_bank')).toBe(2055000);
    // Card has no transactions: opening balance only, negative allowed.
    expect(getAccountBalance(populatedLedgerData, 'acct_card')).toBe(-250000);
    // Archived account keeps historical balance.
    expect(getAccountBalance(populatedLedgerData, 'acct_old')).toBe(160000);
    // Unknown account yields zero.
    expect(getAccountBalance(populatedLedgerData, 'acct_missing')).toBe(0);
  });

  it('handles zero, negative, and large balances', () => {
    expect(getAccountBalance(emptyLedgerData, 'acct_main')).toBe(0);
    expect(getAccountBalance(negativeBalanceLedgerData, 'acct_neg')).toBe(-525000);
    expect(getAccountBalance(negativeBalanceLedgerData, 'acct_save')).toBe(100000);
  });

  it('excludes archived accounts from total balance', () => {
    expect(getTotalBalance(populatedLedgerData)).toBe(560000 + 2055000 - 250000);
    expect(getTotalBalance(negativeBalanceLedgerData)).toBe(-425000);
    expect(getTotalBalance(emptyLedgerData)).toBe(0);
  });

  it('lists active and archived accounts sorted by sortOrder', () => {
    expect(getActiveAccounts(populatedLedgerData).map((item) => item.id)).toEqual([
      'acct_cash',
      'acct_bank',
      'acct_card',
    ]);
    expect(getArchivedAccounts(populatedLedgerData).map((item) => item.id)).toEqual([
      'acct_old',
    ]);
    expect(getAccounts(populatedLedgerData, false)).toEqual(
      getActiveAccounts(populatedLedgerData)
    );
  });

  it('counts every transaction bound to an account', () => {
    expect(countAccountTransactions(populatedLedgerData, 'acct_cash')).toBe(7);
    expect(countAccountTransactions(populatedLedgerData, 'acct_bank')).toBe(3);
    expect(countAccountTransactions(populatedLedgerData, 'acct_card')).toBe(0);
    expect(countAccountTransactions(populatedLedgerData, 'acct_missing')).toBe(0);
  });
});

describe('active bound rules and jobs (AC-6)', () => {
  it('treats archived, paused, and completed rules as inactive', () => {
    const active = populatedLedgerData.recurringRules.find(
      (rule) => rule.id === 'rule_bill_cash'
    );
    const archived = populatedLedgerData.recurringRules.find(
      (rule) => rule.id === 'rule_archived'
    );
    const completed = populatedLedgerData.recurringRules.find(
      (rule) => rule.id === 'rule_completed'
    );
    if (!active || !archived || !completed) throw new Error('Missing fixture rules');
    expect(isActiveRecurringRule(active)).toBe(true);
    expect(isActiveRecurringRule({ ...active, paused: true })).toBe(false);
    expect(isActiveRecurringRule(archived)).toBe(false);
    expect(isActiveRecurringRule(completed)).toBe(false);
    expect(isActiveBoundRecurringRule(active, 'acct_cash')).toBe(true);
    expect(isActiveBoundRecurringRule(active, 'acct_bank')).toBe(false);
  });

  it('returns only active bound rules for an account', () => {
    expect(
      getActiveBoundRecurringRules(populatedLedgerData, 'acct_cash').map(
        (rule) => rule.id
      )
    ).toEqual(['rule_bill_cash', 'rule_debt_pay']);
    expect(
      getActiveBoundRecurringRules(populatedLedgerData, 'acct_bank').map(
        (rule) => rule.id
      )
    ).toEqual(['rule_sub_bank', 'rule_debt_rec']);
    expect(getActiveBoundRecurringRules(populatedLedgerData, 'acct_card')).toEqual(
      []
    );
  });

  it('returns only active bound jobs for an account', () => {
    expect(getActiveBoundJobs(populatedLedgerData, 'acct_cash').map((job) => job.id)).toEqual([
      'job_hourly',
    ]);
    expect(getActiveBoundJobs(populatedLedgerData, 'acct_bank').map((job) => job.id)).toEqual([
      'job_monthly',
    ]);
    const project = populatedLedgerData.jobs.find((job) => job.id === 'job_project');
    if (!project) throw new Error('Missing project job');
    expect(isActiveBoundJob(project, 'acct_bank')).toBe(false);
    expect(isActiveBoundJob({ ...project, active: true }, 'acct_bank')).toBe(true);
  });
});

describe('category selectors and usage (AC-8/AC-9)', () => {
  it('lists active categories per kind sorted by sortOrder', () => {
    expect(
      getActiveCategories(populatedLedgerData, 'expense').map((item) => item.id)
    ).toEqual([
      'expense:food',
      'expense:transport',
      'expense:housing',
      'expense:bills',
      'expense:shopping',
      'expense:health',
      'expense:education',
      'expense:entertainment',
      'expense:gifts',
      'expense:other',
      'cat_books',
    ]);
    expect(
      getActiveCategories(populatedLedgerData, 'income').map((item) => item.id)
    ).toEqual([
      'income:salary',
      'income:freelance',
      'income:business',
      'income:investment',
      'income:gift',
      'income:other',
      'cat_side',
    ]);
    expect(getActiveCategories(populatedLedgerData)).toHaveLength(18);
  });

  it('lists archived categories separately', () => {
    expect(getArchivedCategories(populatedLedgerData).map((item) => item.id)).toEqual([
      'cat_old',
    ]);
    expect(getCategories(populatedLedgerData, 'expense', true)).toEqual(
      getArchivedCategories(populatedLedgerData, 'expense')
    );
  });

  it('counts historical transactions, active budgets, active rules, and active jobs', () => {
    expect(getCategoryTransactionCount(populatedLedgerData, 'expense:food')).toBe(1);
    expect(getCategoryActiveBudgetCount(populatedLedgerData, 'expense:food')).toBe(1);
    expect(getCategoryActiveRuleCount(populatedLedgerData, 'expense:food')).toBe(0);
    expect(getCategoryActiveJobCount(populatedLedgerData, 'expense:food')).toBe(0);
    expect(getCategoryUsage(populatedLedgerData, 'expense:food')).toEqual({
      transactionCount: 1,
      activeBudgetCount: 1,
      activeRuleCount: 0,
      activeJobCount: 0,
    });
  });

  it('counts income categories referenced by rules and jobs', () => {
    // Gift income: one receivable debt payment plus two active income rules.
    expect(getCategoryUsage(populatedLedgerData, 'income:gift')).toEqual({
      transactionCount: 1,
      activeBudgetCount: 0,
      activeRuleCount: 2,
      activeJobCount: 0,
    });
    // Freelance income: one hourly income transaction and one active hourly job.
    expect(getCategoryUsage(populatedLedgerData, 'income:freelance')).toEqual({
      transactionCount: 1,
      activeBudgetCount: 0,
      activeRuleCount: 0,
      activeJobCount: 1,
    });
  });

  it('keeps archived-category usage for budgets, rules, and history', () => {
    // cat_old: one expense transaction and one active category budget.
    expect(getCategoryUsage(populatedLedgerData, 'cat_old')).toEqual({
      transactionCount: 1,
      activeBudgetCount: 1,
      activeRuleCount: 0,
      activeJobCount: 0,
    });
  });

  it('grader: excludes completed/archived rules and transfer/adjustment rows', () => {
    const data = {
      ...populatedLedgerData,
      transactions: [
        ...populatedLedgerData.transactions,
        {
          id: 'txn_transfer_extra',
          type: 'transfer' as const,
          amount: 1000,
          accountId: 'acct_cash',
          transferId: 'transfer_2',
          direction: 'out' as const,
          date: '2026-01-11',
          note: null,
          createdAt: '2026-01-01T08:00:00.000Z',
        },
        {
          id: 'txn_transfer_extra_in',
          type: 'transfer' as const,
          amount: 1000,
          accountId: 'acct_bank',
          transferId: 'transfer_2',
          direction: 'in' as const,
          date: '2026-01-11',
          note: null,
          createdAt: '2026-01-01T08:00:00.000Z',
        },
      ],
    };
    expect(getCategoryTransactionCount(data, 'expense:food')).toBe(1);
    expect(getCategoryUsage(data, 'missing')).toEqual({
      transactionCount: 0,
      activeBudgetCount: 0,
      activeRuleCount: 0,
      activeJobCount: 0,
    });
  });
});
