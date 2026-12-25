import { populatedLedgerData } from '../../mock/fixtures';
import {
  MAX_MONEY_AMOUNT,
  validateSettleRecurringInput,
  validateSettlementAccount,
} from '../index';
import type {
  BillRule,
  DebtRule,
  LedgerData,
  RecurringRule,
} from '../../types';

const TODAY = '2026-02-20';

function cloneLedger(data: LedgerData): LedgerData {
  return JSON.parse(JSON.stringify(data)) as LedgerData;
}

function findRule(id: string): RecurringRule {
  const rule = populatedLedgerData.recurringRules.find(
    (item) => item.id === id
  );
  if (!rule) {
    throw new Error(`Missing fixture rule ${id}`);
  }
  return rule;
}

function billInput(overrides: Record<string, unknown> = {}) {
  return {
    occurrenceDate: '2026-02-15',
    settledDate: '2026-02-15',
    accountId: 'acct_cash',
    note: '  Rent for February ',
    ...overrides,
  };
}

function debtInput(overrides: Record<string, unknown> = {}) {
  return {
    occurrenceDate: '2026-02-05',
    settledDate: '2026-02-05',
    accountId: 'acct_cash',
    note: null,
    ...overrides,
  };
}

const billRule = findRule('rule_bill_cash') as BillRule;
const debtRule = findRule('rule_debt_pay') as DebtRule;

describe('validateSettlementAccount', () => {
  it('requires the rule bound account to match and be active', () => {
    const data = populatedLedgerData;

    expect(validateSettlementAccount('acct_cash', data, billRule)).toEqual({
      ok: true,
      data: 'acct_cash',
    });
    expect(validateSettlementAccount('acct_bank', data, billRule)).toEqual({
      ok: false,
      error: 'recurring_account_mismatch',
    });
    expect(validateSettlementAccount(undefined, data, billRule)).toEqual({
      ok: false,
      error: 'recurring_account_mismatch',
    });

    const archivedAccountRule: BillRule = {
      ...billRule,
      accountId: 'acct_old',
    };
    expect(
      validateSettlementAccount('acct_old', data, archivedAccountRule)
    ).toEqual({ ok: false, error: 'recurring_account_archived' });

    const missingAccountRule: BillRule = {
      ...billRule,
      accountId: 'acct_missing',
    };
    expect(
      validateSettlementAccount('acct_missing', data, missingAccountRule)
    ).toEqual({ ok: false, error: 'recurring_account_mismatch' });
  });
});

describe('validateSettleRecurringInput bills and subscriptions', () => {
  it('applies bill defaults and trims the optional note', () => {
    const result = validateSettleRecurringInput(
      billInput(),
      populatedLedgerData,
      billRule,
      { today: TODAY }
    );

    expect(result).toEqual({
      ok: true,
      data: {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-15',
        amount: 150000,
        accountId: 'acct_cash',
        note: 'Rent for February',
      },
    });
  });

  it('accepts explicit bill amounts and empty notes', () => {
    expect(
      validateSettleRecurringInput(
        billInput({ amount: 175000, note: '   ' }),
        populatedLedgerData,
        billRule,
        { today: TODAY }
      )
    ).toEqual({
      ok: true,
      data: {
        occurrenceDate: '2026-02-15',
        settledDate: '2026-02-15',
        amount: 175000,
        accountId: 'acct_cash',
        note: null,
      },
    });
  });

  it('supports receivable subscriptions', () => {
    const rule = findRule('rule_sub_bank');
    const result = validateSettleRecurringInput(
      {
        occurrenceDate: rule.currentDueDate,
        settledDate: '2026-02-20',
        accountId: 'acct_bank',
        note: null,
      },
      populatedLedgerData,
      rule,
      { today: TODAY }
    );

    expect(result).toEqual({
      ok: true,
      data: {
        occurrenceDate: '2026-02-20',
        settledDate: '2026-02-20',
        amount: 50000,
        accountId: 'acct_bank',
        note: null,
      },
    });
  });

  it('rejects malformed, mismatched, future, and invalid bill inputs', () => {
    const data = populatedLedgerData;
    const options = { today: TODAY };
    const cases: [unknown, string][] = [
      [null, 'recurring_date_invalid'],
      ['bad', 'recurring_date_invalid'],
      [billInput({ occurrenceDate: '2026-02-16' }), 'recurring_occurrence_mismatch'],
      [billInput({ occurrenceDate: 'not-a-date' }), 'recurring_date_invalid'],
      [billInput({ settledDate: 'not-a-date' }), 'recurring_date_invalid'],
      [billInput({ settledDate: '2026-02-21' }), 'recurring_date_future'],
      [billInput({ accountId: 'acct_bank' }), 'recurring_account_mismatch'],
      [billInput({ accountId: undefined }), 'recurring_account_mismatch'],
      [billInput({ amount: 0 }), 'recurring_amount_invalid'],
      [billInput({ amount: -1 }), 'recurring_amount_invalid'],
      [billInput({ amount: 12.5 }), 'recurring_amount_invalid'],
      [billInput({ amount: '1000' }), 'recurring_amount_invalid'],
      [billInput({ amount: MAX_MONEY_AMOUNT + 1 }), 'recurring_amount_invalid'],
      [billInput({ note: 12 }), 'transaction_note_invalid'],
      [billInput({ note: 'a'.repeat(281) }), 'transaction_note_too_long'],
    ];

    cases.forEach(([raw, error], index) => {
      expect({
        index,
        result: validateSettleRecurringInput(raw, data, billRule, options),
      }).toEqual({ index, result: { ok: false, error } });
    });
  });

  it('rejects archived bound accounts for bills and debts', () => {
    const data = cloneLedger(populatedLedgerData);
    data.accounts = data.accounts.map((account) =>
      account.id === 'acct_cash' ? { ...account, archived: true } : account
    );

    expect(
      validateSettleRecurringInput(billInput(), data, billRule, {
        today: TODAY,
      })
    ).toEqual({ ok: false, error: 'recurring_account_archived' });
    expect(
      validateSettleRecurringInput(debtInput(), data, debtRule, {
        today: TODAY,
      })
    ).toEqual({ ok: false, error: 'recurring_account_archived' });
  });
});

describe('validateSettleRecurringInput debt splits', () => {
  it('defaults principal to the remaining balance and interest to zero', () => {
    const result = validateSettleRecurringInput(
      debtInput(),
      populatedLedgerData,
      debtRule,
      { today: TODAY }
    );

    expect(result).toEqual({
      ok: true,
      data: {
        occurrenceDate: '2026-02-05',
        settledDate: '2026-02-05',
        principal: 200000,
        interest: 0,
        accountId: 'acct_cash',
        note: null,
      },
    });
  });

  it('accepts explicit principal and interest, including interest-only payments', () => {
    expect(
      validateSettleRecurringInput(
        debtInput({ principal: 120000, interest: 18000, note: '  Installment ' }),
        populatedLedgerData,
        debtRule,
        { today: TODAY }
      )
    ).toEqual({
      ok: true,
      data: {
        occurrenceDate: '2026-02-05',
        settledDate: '2026-02-05',
        principal: 120000,
        interest: 18000,
        accountId: 'acct_cash',
        note: 'Installment',
      },
    });

    expect(
      validateSettleRecurringInput(
        debtInput({ principal: 0, interest: 15000 }),
        populatedLedgerData,
        debtRule,
        { today: TODAY }
      )
    ).toMatchObject({
      ok: true,
      data: { principal: 0, interest: 15000 },
    });
  });

  it('rejects out-of-range and zero debt payments', () => {
    const data = populatedLedgerData;
    const options = { today: TODAY };
    const cases: [unknown, string][] = [
      [debtInput({ principal: 0, interest: 0 }), 'recurring_payment_zero'],
      [debtInput({ principal: 200001, interest: 0 }), 'recurring_principal_invalid'],
      [debtInput({ principal: -1, interest: 1000 }), 'recurring_principal_invalid'],
      [debtInput({ principal: 10.5, interest: 0 }), 'recurring_principal_invalid'],
      [debtInput({ principal: MAX_MONEY_AMOUNT + 1, interest: 0 }), 'recurring_principal_invalid'],
      [debtInput({ principal: 0, interest: -1 }), 'recurring_interest_invalid'],
      [debtInput({ principal: 0, interest: 10.5 }), 'recurring_interest_invalid'],
      [debtInput({ principal: 0, interest: MAX_MONEY_AMOUNT + 1 }), 'recurring_interest_invalid'],
      [
        debtInput({ principal: 1000, interest: MAX_MONEY_AMOUNT }),
        'recurring_interest_invalid',
      ],
      [debtInput({ occurrenceDate: '2026-02-06' }), 'recurring_occurrence_mismatch'],
      [debtInput({ settledDate: '2026-02-21' }), 'recurring_date_future'],
      [debtInput({ accountId: 'acct_bank' }), 'recurring_account_mismatch'],
    ];

    cases.forEach(([raw, error], index) => {
      expect({
        index,
        result: validateSettleRecurringInput(raw, data, debtRule, options),
      }).toEqual({ index, result: { ok: false, error } });
    });
  });

  it('computes remaining principal from payments linked to the same rule', () => {
    const data = cloneLedger(populatedLedgerData);
    data.transactions = data.transactions.map((transaction) =>
      transaction.id === 'txn_debt_pay' &&
      transaction.type === 'debt_payment'
        ? { ...transaction, principal: 180000 }
        : transaction
    );

    expect(
      validateSettleRecurringInput(
        debtInput({ principal: 120001, interest: 0 }),
        data,
        debtRule,
        { today: TODAY }
      )
    ).toEqual({ ok: false, error: 'recurring_principal_invalid' });

    expect(
      validateSettleRecurringInput(
        debtInput({ principal: 120000, interest: 0 }),
        data,
        debtRule,
        { today: TODAY }
      )
    ).toMatchObject({ ok: true, data: { principal: 120000 } });
  });

  it('accepts backdating settlement before the occurrence date', () => {
    expect(
      validateSettleRecurringInput(
        billInput({ settledDate: '2026-02-01' }),
        populatedLedgerData,
        billRule,
        { today: TODAY }
      )
    ).toMatchObject({ ok: true, data: { settledDate: '2026-02-01' } });
  });
});
