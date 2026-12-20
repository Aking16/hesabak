# Glossary

Domain language used across specs, code, and tests. Use the **Term** column in
code and identifiers; the **فارسی** column is the intended UI wording (exact keys
are added to `src/lib/i18n/{en,fa}.ts` when the feature is built).

| Term | Meaning | فارسی |
| --- | --- | --- |
| Ledger | The single local dataset: all accounts, categories, transactions, rules, jobs, budgets, settings. | دفتر |
| Account | A place money lives: cash, bank account, or card. Owns an opening balance. | حساب |
| Opening balance | The balance an account starts with at creation. Locked once the account has a transaction (except via adjustment). | موجودی اولیه |
| Balance | Computed account total: opening balance plus inflows minus outflows. May be negative. | موجودی |
| Archived | Hidden from pickers and active totals but preserved for history. Applies to accounts, categories, budgets. | بایگانی‌شده |
| Category | Expense or income classification. Seeded bilingual or custom. | دسته‌بندی |
| Transaction | A money movement that changes one or two account balances. Single source of truth. | تراکنش |
| Expense | Consumption outflow. Counts in expense totals, budgets, category analysis. | هزینه |
| Income | Inflow that is not a transfer, adjustment, or debt principal. Counts in income totals. | درآمد |
| Transfer | Moving money between two of the user's own accounts. Two linked legs sharing `transferId`. Excluded from totals. | انتقال |
| Transfer leg | One side of a transfer (`out` on the source account, `in` on the destination). | — |
| Adjustment | Balance correction on one account. Signed amount, excluded from income/expense/budgets/analysis. | اصلاح موجودی |
| Debt payment | Payment against a recurring debt rule. Carries `principal` and `interest`. | پرداخت بدهی |
| Principal | The borrowed/lent amount portion of a debt payment. Excluded from expense totals. | اصل بدهی |
| Interest | The cost (payable) or earning (receivable) portion of a debt payment. Enters income/expense. | سود |
| Recurring rule | Bill, subscription, or debt with a cadence, account, and one current due date. | مورد تکرارشونده |
| Bill | Recurring payable such as rent, utility, or installment. | قبض |
| Subscription | Recurring service charge. | اشتراک |
| Debt | Recurring obligation with a principal total and direction. | بدهی |
| Payable | Direction meaning "I owe it": paying reduces the account and the debt. | بدهکار (بدهی) |
| Receivable | Direction meaning "owed to me": receiving increases the account and reduces what is owed. | طلبکار (طلب) |
| Counterparty | The other party in a recurring/debt rule. | طرف حساب |
| Cadence | Recurrence pattern: daily, weekly, monthly, yearly, with an interval. | دوره تکرار |
| Occurrence | One instance of a recurring rule, identified by its due date. | نوبت |
| Due | An occurrence whose date is today or earlier and not yet settled. | سررسید |
| Overdue | A due occurrence whose date is before today. One per rule, never a backlog. | معوق |
| Mark paid | User action that settles the current due occurrence and generates a transaction. | ثبت پرداخت |
| Job | A source of salary/freelance income: hourly, weekly, monthly, or project. | شغل |
| Salary | Auto-posted income from a weekly or monthly job on its payday. | حقوق |
| Payday | Day the salary is posted: weekday (weekly job) or day of month (monthly job). | روز واریز |
| Hour log | Record of hours worked for an hourly job; generates an income transaction. | ثبت ساعت |
| Project job | Fixed-total job paid in one or more partial postings until marked complete. | پروژه‌ای |
| Posting | An income transaction generated from a job. | واریز حقوق |
| Period | A day, week, or month bucket in the ledger's canonical calendar. | دوره |
| Period key | Start date of a period as a `YYYY-MM-DD` Gregorian date; stable identifier for buckets and salary idempotency. | کلید دوره |
| Canonical calendar | The calendar fixed at onboarding: `jalali` or `gregorian`. Controls period boundaries. | تقویم مبنا |
| Jalali | Persian (Solar Hijri) calendar, e.g. 1405/08/29. Week starts Saturday. | جلالی |
| Gregorian | Solar calendar used in English mode (ISO dates). Week starts Monday. | میلادی |
| Toman | Canonical money unit stored as an integer. | تومان |
| Rial | Display projection: Toman × 10. Never an input unit. | ریال |
| Budget | A spending limit for a period: overall or per-category. | بودجه |
| Scope | A budget is either `overall` or `category`. | دامنه بودجه |
| Over budget | Spending in the period exceeds the budget amount. Visual state only. | بیش از بودجه |
| Analysis | Screen with 6-period trend and category breakdown charts. | تحلیل |
| Onboarding | First-run flow that creates the ledger. | راه‌اندازی اولیه |
| App lock | Biometric/passcode gate on launch and resume. Local deterrence, not encryption. | قفل برنامه |
| Seed categories | Built-in bilingual categories shipped with every ledger. | دسته‌بندی‌های پیش‌فرض |
