import { ledgerFixtures, populatedLedgerData } from '../../mock/fixtures';
import type { LedgerData } from '../../types';
import {
  validateTransactionAmount,
  validateTransactionDate,
  validateTransactionInput,
  validateTransactionNote,
  validateTransactionType,
} from '../index';

const TODAY = '2026-02-01';
const DATE = '2026-01-15';

const validExpense = {
  type: 'expense' as const,
  amount: 120000,
  accountId: 'acct_cash',
  categoryId: 'expense:food',
  date: DATE,
  note: 'Groceries',
};

const validIncome = {
  type: 'income' as const,
  amount: 500000,
  accountId: 'acct_bank',
  categoryId: 'income:salary',
  date: DATE,
  note: null,
};

const validTransfer = {
  type: 'transfer' as const,
  fromAccountId: 'acct_cash',
  toAccountId: 'acct_bank',
  amount: 50000,
  date: DATE,
  note: 'Move to bank',
};

const validAdjustment = {
  type: 'adjustment' as const,
  amount: 25000,
  accountId: 'acct_card',
  date: DATE,
  note: null,
};

function cloneLedger(data: LedgerData): LedgerData {
  return JSON.parse(JSON.stringify(data)) as LedgerData;
}

describe('transaction field validators', () => {
  it('validates positive integer amounts and signed adjustment amounts', () => {
    expect(validateTransactionAmount(1)).toEqual({ ok: true, data: 1 });
    expect(validateTransactionAmount(999999999999999)).toEqual({
      ok: true,
      data: 999999999999999,
    });
    expect(validateTransactionAmount(undefined)).toEqual({
      ok: false,
      error: 'transaction_amount_required',
    });
    expect(validateTransactionAmount(null)).toEqual({
      ok: false,
      error: 'transaction_amount_required',
    });
    expect(validateTransactionAmount('')).toEqual({
      ok: false,
      error: 'transaction_amount_required',
    });
    expect(validateTransactionAmount(0)).toEqual({
      ok: false,
      error: 'transaction_amount_zero',
    });
    for (const invalid of [
      -1,
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      '500',
      1000000000000000,
      -1000000000000000,
    ]) {
      expect(validateTransactionAmount(invalid)).toEqual({
        ok: false,
        error: 'transaction_amount_invalid',
      });
    }
  });

  it('allows non-zero signed amounts for adjustments', () => {
    expect(validateTransactionAmount(-5000, { signed: true })).toEqual({
      ok: true,
      data: -5000,
    });
    expect(validateTransactionAmount(5000, { signed: true })).toEqual({
      ok: true,
      data: 5000,
    });
    expect(validateTransactionAmount(0, { signed: true })).toEqual({
      ok: false,
      error: 'transaction_amount_zero',
    });
  });

  it('accepts valid dates up to today and rejects future/invalid dates', () => {
    expect(validateTransactionDate('2026-01-15', { today: TODAY })).toEqual({
      ok: true,
      data: '2026-01-15',
    });
    expect(validateTransactionDate(TODAY, { today: TODAY })).toEqual({
      ok: true,
      data: TODAY,
    });
    expect(validateTransactionDate('2026-02-02', { today: TODAY })).toEqual({
      ok: false,
      error: 'transaction_date_future',
    });
    for (const invalid of ['', '2026-02-30', '2026-13-01', '15/01/2026', 20260115]) {
      expect(validateTransactionDate(invalid, { today: TODAY })).toEqual({
        ok: false,
        error: 'transaction_date_invalid',
      });
    }
  });

  it('normalizes notes: trims, strips bidi controls, empty becomes null, max 280', () => {
    expect(validateTransactionNote(null)).toEqual({ ok: true, data: null });
    expect(validateTransactionNote(undefined)).toEqual({ ok: true, data: null });
    expect(validateTransactionNote('   ')).toEqual({ ok: true, data: null });
    expect(validateTransactionNote('  Coffee  ')).toEqual({
      ok: true,
      data: 'Coffee',
    });
    expect(validateTransactionNote('\u202ECoffee\u202C')).toEqual({
      ok: true,
      data: 'Coffee',
    });
    expect(validateTransactionNote('خرید\u200Cهای هفته 🧾')).toEqual({
      ok: true,
      data: 'خرید\u200Cهای هفته 🧾',
    });
    expect(validateTransactionNote('a'.repeat(280))).toEqual({
      ok: true,
      data: 'a'.repeat(280),
    });
    expect(validateTransactionNote('a'.repeat(281))).toEqual({
      ok: false,
      error: 'transaction_note_too_long',
    });
    expect(validateTransactionNote(42)).toEqual({
      ok: false,
      error: 'transaction_note_invalid',
    });
  });

  it('accepts only known transaction input types', () => {
    for (const type of ['expense', 'income', 'transfer', 'adjustment'] as const) {
      expect(validateTransactionType(type)).toEqual({ ok: true, data: type });
    }
    expect(validateTransactionType('refund')).toEqual({
      ok: false,
      error: 'transaction_type_invalid',
    });
    expect(validateTransactionType(undefined)).toEqual({
      ok: false,
      error: 'transaction_type_invalid',
    });
  });
});

describe('validateTransactionInput (AC-1, AC-3, AC-5, AC-6)', () => {
  it('validates expense and income inputs and normalizes optional fields', () => {
    expect(
      validateTransactionInput(
        { ...validExpense, note: '  Groceries ' },
        populatedLedgerData,
        { today: TODAY }
      )
    ).toEqual({
      ok: true,
      data: { ...validExpense, note: 'Groceries' },
    });
    expect(
      validateTransactionInput(
        { ...validExpense, categoryId: undefined, note: undefined },
        populatedLedgerData,
        { today: TODAY }
      )
    ).toEqual({
      ok: true,
      data: { ...validExpense, categoryId: null, note: null },
    });
    expect(
      validateTransactionInput(validIncome, populatedLedgerData, {
        today: TODAY,
      })
    ).toEqual({ ok: true, data: validIncome });
  });

  it('rejects invalid types, amounts, dates, and notes', () => {
    const options = { today: TODAY };
    expect(validateTransactionInput(null, populatedLedgerData, options)).toEqual({
      ok: false,
      error: 'transaction_type_invalid',
    });
    expect(
      validateTransactionInput({ type: 'bonus' }, populatedLedgerData, options)
    ).toEqual({ ok: false, error: 'transaction_type_invalid' });
    expect(
      validateTransactionInput(
        { ...validExpense, amount: 12.5 },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_amount_invalid' });
    expect(
      validateTransactionInput(
        { ...validExpense, amount: 0 },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_amount_zero' });
    expect(
      validateTransactionInput(
        { ...validExpense, date: '2026-02-02' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_date_future' });
    expect(
      validateTransactionInput(
        { ...validExpense, note: 'a'.repeat(281) },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_note_too_long' });
  });

  it('requires an active account and an optional active category of matching kind', () => {
    const options = { today: TODAY };
    expect(
      validateTransactionInput(
        { ...validExpense, accountId: 'acct_missing' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_account_not_found' });
    expect(
      validateTransactionInput(
        { ...validExpense, accountId: 'acct_old' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_account_archived' });
    expect(
      validateTransactionInput(
        { ...validExpense, categoryId: 'cat_missing' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_category_not_found' });
    expect(
      validateTransactionInput(
        { ...validExpense, categoryId: 'income:salary' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_category_kind_mismatch' });
    expect(
      validateTransactionInput(
        { ...validExpense, categoryId: 'cat_old' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_category_archived' });
    expect(
      validateTransactionInput(
        { ...validIncome, categoryId: 'expense:food' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_category_kind_mismatch' });
  });

  it('validates signed adjustments and rejects zero', () => {
    const options = { today: TODAY };
    expect(
      validateTransactionInput(validAdjustment, populatedLedgerData, options)
    ).toEqual({ ok: true, data: validAdjustment });
    expect(
      validateTransactionInput(
        { ...validAdjustment, amount: -25000 },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: true, data: { ...validAdjustment, amount: -25000 } });
    expect(
      validateTransactionInput(
        { ...validAdjustment, amount: 0 },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_amount_zero' });
    expect(
      validateTransactionInput(
        { ...validAdjustment, accountId: 'acct_old' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_account_archived' });
  });

  it('requires two different active accounts for transfers', () => {
    const options = { today: TODAY };
    expect(
      validateTransactionInput(validTransfer, populatedLedgerData, options)
    ).toEqual({ ok: true, data: validTransfer });
    expect(
      validateTransactionInput(
        { ...validTransfer, toAccountId: 'acct_cash' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_transfer_same_account' });
    expect(
      validateTransactionInput(
        { ...validTransfer, toAccountId: 'acct_missing' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_account_not_found' });
    expect(
      validateTransactionInput(
        { ...validTransfer, fromAccountId: 'acct_old' },
        populatedLedgerData,
        options
      )
    ).toEqual({ ok: false, error: 'transaction_account_archived' });
  });

  it('allows keeping an existing archived category/account on edit but not choosing new ones', () => {
    const archivedCategoryTxn = populatedLedgerData.transactions.find(
      (item) => item.id === 'txn_old_category'
    );
    const archivedAccountTxn = populatedLedgerData.transactions.find(
      (item) => item.id === 'txn_old_expense'
    );
    if (!archivedCategoryTxn || !archivedAccountTxn) {
      throw new Error('Missing fixture transactions');
    }

    expect(
      validateTransactionInput(
        {
          type: 'expense',
          amount: 30000,
          accountId: 'acct_cash',
          categoryId: 'cat_old',
          date: '2026-01-10',
          note: null,
        },
        populatedLedgerData,
        { today: TODAY, existing: archivedCategoryTxn }
      )
    ).toMatchObject({ ok: true });

    expect(
      validateTransactionInput(
        {
          type: 'expense',
          amount: 30000,
          accountId: 'acct_cash',
          categoryId: null,
          date: '2026-01-10',
          note: null,
        },
        populatedLedgerData,
        { today: TODAY, existing: archivedCategoryTxn }
      )
    ).toMatchObject({ ok: true });

    expect(
      validateTransactionInput(
        {
          ...validExpense,
          accountId: 'acct_old',
        },
        populatedLedgerData,
        { today: TODAY, existing: archivedAccountTxn }
      )
    ).toMatchObject({ ok: true });

    // Existing active category cannot switch to an archived one.
    const activeCategoryTxn = populatedLedgerData.transactions.find(
      (item) => item.id === 'txn_food'
    );
    if (!activeCategoryTxn) throw new Error('Missing fixture txn_food');
    expect(
      validateTransactionInput(
        { ...validExpense, categoryId: 'cat_old' },
        populatedLedgerData,
        { today: TODAY, existing: activeCategoryTxn }
      )
    ).toEqual({ ok: false, error: 'transaction_category_archived' });
    expect(
      validateTransactionInput(
        { ...validExpense, accountId: 'acct_old' },
        populatedLedgerData,
        { today: TODAY, existing: activeCategoryTxn }
      )
    ).toEqual({ ok: false, error: 'transaction_account_archived' });
  });

  it('keeps existing transfer leg accounts usable while rejecting new archived ones', () => {
    const ledger = cloneLedger(populatedLedgerData);
    ledger.accounts = ledger.accounts.map((account) =>
      account.id === 'acct_bank' ? { ...account, archived: true } : account
    );
    const leg = ledger.transactions.find(
      (item) => item.id === 'txn_transfer_out'
    );
    if (!leg) throw new Error('Missing fixture transfer leg');

    expect(
      validateTransactionInput(
        { ...validTransfer, amount: 250000 },
        ledger,
        { today: TODAY, existing: leg }
      )
    ).toMatchObject({ ok: true });

    expect(
      validateTransactionInput(
        { ...validTransfer, toAccountId: 'acct_old' },
        ledger,
        { today: TODAY, existing: leg }
      )
    ).toEqual({ ok: false, error: 'transaction_account_archived' });
  });

  it('rejects updating a transaction with a different type', () => {
    const expenseTxn = populatedLedgerData.transactions.find(
      (item) => item.id === 'txn_food'
    );
    const debtTxn = populatedLedgerData.transactions.find(
      (item) => item.id === 'txn_debt_pay'
    );
    const transferTxn = populatedLedgerData.transactions.find(
      (item) => item.id === 'txn_transfer_out'
    );
    if (!expenseTxn || !debtTxn || !transferTxn) {
      throw new Error('Missing fixture transactions');
    }

    expect(
      validateTransactionInput(validIncome, populatedLedgerData, {
        today: TODAY,
        existing: expenseTxn,
      })
    ).toEqual({ ok: false, error: 'transaction_type_mismatch' });
    expect(
      validateTransactionInput(validExpense, populatedLedgerData, {
        today: TODAY,
        existing: debtTxn,
      })
    ).toEqual({ ok: false, error: 'transaction_type_mismatch' });
    expect(
      validateTransactionInput(validTransfer, populatedLedgerData, {
        today: TODAY,
        existing: transferTxn,
      })
    ).toMatchObject({ ok: true });
  });

  it('keeps every fixture ledger unchanged by validation', () => {
    const snapshot = JSON.stringify(ledgerFixtures);
    validateTransactionInput(validExpense, populatedLedgerData, {
      today: TODAY,
    });
    expect(JSON.stringify(ledgerFixtures)).toBe(snapshot);
  });
});
