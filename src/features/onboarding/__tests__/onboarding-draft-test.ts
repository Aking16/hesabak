import {
  createOnboardingDraftStorage,
  onboardingDraftStorage,
  type DraftKeyValueStorage,
} from '../hooks/onboarding-draft-storage';
import {
  ONBOARDING_DRAFT_STORAGE_KEY,
  createInitialDraft,
  defaultCalendarForLanguage,
  parseStoredDraft,
  serializeDraft,
  withDraftLanguage,
} from '../schemas/onboarding-draft-schema';
import type { OnboardingDraft } from '../types';

type MemoryStorageControl = {
  data: Record<string, string>;
  setCalls: number;
  removeCalls: number;
  failReads: boolean;
  failWrites: boolean;
  failRemoves: boolean;
  /** When set, the next write/remove awaits this promise before touching data. */
  nextWriteGate: Promise<void> | null;
};

function createMemoryStorage(initial: Record<string, string> = {}) {
  const data: Record<string, string> = { ...initial };
  const control: MemoryStorageControl = {
    data,
    setCalls: 0,
    removeCalls: 0,
    failReads: false,
    failWrites: false,
    failRemoves: false,
    nextWriteGate: null,
  };

  async function waitForGate(): Promise<void> {
    const gate = control.nextWriteGate;
    if (!gate) return;
    control.nextWriteGate = null;
    await gate;
  }

  const storage: DraftKeyValueStorage = {
    async getItem(key) {
      if (control.failReads) throw new Error('read failed');
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    async setItem(key, value) {
      control.setCalls += 1;
      await waitForGate();
      if (control.failWrites) throw new Error('write failed');
      data[key] = value;
    },
    async removeItem(key) {
      control.removeCalls += 1;
      await waitForGate();
      if (control.failRemoves) throw new Error('remove failed');
      delete data[key];
    },
  };

  return { storage, control };
}

function createDeferred() {
  let release: () => void = () => undefined;
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { promise, release };
}

/** Lets queued promise chains settle (real timers, no fake timer setup needed). */
function flushQueue(): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
}

const fullDraft: OnboardingDraft = {
  screen: 'account',
  language: 'fa',
  calendar: 'gregorian',
  profileName: 'سارا',
  accountName: '  بانک ملت ',
  accountType: 'bank',
  openingBalance: '-۱۲۳',
};

/** Valid stored payload with an override hook for negative cases. */
function storedRecord(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return { ...fullDraft, ...overrides };
}

describe('onboarding draft defaults', () => {
  it('creates the fa draft with a Jalali calendar and empty input strings', () => {
    expect(createInitialDraft('fa')).toEqual({
      screen: 'preferences',
      language: 'fa',
      calendar: 'jalali',
      profileName: '',
      accountName: '',
      accountType: 'cash',
      openingBalance: '',
    });
  });

  it('creates the en draft with a Gregorian calendar and empty input strings', () => {
    expect(createInitialDraft('en')).toEqual({
      screen: 'preferences',
      language: 'en',
      calendar: 'gregorian',
      profileName: '',
      accountName: '',
      accountType: 'cash',
      openingBalance: '',
    });
  });

  it('maps the default calendar from the language only', () => {
    expect(defaultCalendarForLanguage('fa')).toBe('jalali');
    expect(defaultCalendarForLanguage('en')).toBe('gregorian');
  });

  it('does not share state between initial drafts', () => {
    const first = createInitialDraft('fa');
    first.accountName = 'mutated';

    expect(createInitialDraft('fa').accountName).toBe('');
  });
});

describe('withDraftLanguage', () => {
  it('changes only the language and keeps an overridden Gregorian calendar', () => {
    const draft: OnboardingDraft = { ...createInitialDraft('fa'), calendar: 'gregorian' };

    expect(withDraftLanguage(draft, 'en')).toEqual({ ...draft, language: 'en' });
  });

  it('keeps an overridden Jalali calendar when switching back to fa', () => {
    const draft: OnboardingDraft = { ...createInitialDraft('en'), calendar: 'jalali' };

    const next = withDraftLanguage(draft, 'fa');

    expect(next).toEqual({ ...draft, language: 'fa' });
    expect(next.calendar).toBe('jalali');
  });

  it('preserves every other draft field and does not mutate the input', () => {
    const draft: OnboardingDraft = { ...fullDraft };
    const next = withDraftLanguage(draft, 'en');

    expect(next.profileName).toBe(fullDraft.profileName);
    expect(next.accountName).toBe(fullDraft.accountName);
    expect(next.accountType).toBe(fullDraft.accountType);
    expect(next.openingBalance).toBe(fullDraft.openingBalance);
    expect(next.screen).toBe(fullDraft.screen);
    expect(draft.language).toBe('fa');
  });
});

describe('serializeDraft / parseStoredDraft', () => {
  it('round-trips a draft exactly, including Persian digits and surrounding spaces', () => {
    expect(parseStoredDraft(serializeDraft(fullDraft))).toEqual(fullDraft);
  });

  it('serialises exactly the seven fields in canonical order', () => {
    const parsed: unknown = JSON.parse(serializeDraft(fullDraft));

    expect(Object.keys(parsed as Record<string, unknown>)).toEqual([
      'screen',
      'language',
      'calendar',
      'profileName',
      'accountName',
      'accountType',
      'openingBalance',
    ]);
  });

  it('accepts a valid stored payload', () => {
    expect(parseStoredDraft(JSON.stringify(storedRecord()))).toEqual(fullDraft);
  });

  it('preserves typed input strings verbatim (no trimming or digit normalisation)', () => {
    const draft: OnboardingDraft = {
      ...createInitialDraft('fa'),
      profileName: '  Sara  ',
      accountName: 'بانک',
      openingBalance: '00123',
    };

    expect(parseStoredDraft(JSON.stringify(draft))).toEqual(draft);
  });

  it('ignores unknown extra keys', () => {
    const parsed = parseStoredDraft(
      JSON.stringify({ ...storedRecord(), schemaVersion: 9, secret: 'nope' })
    );

    expect(parsed).toEqual(fullDraft);
    expect(parsed && Object.keys(parsed)).toHaveLength(7);
  });

  it('rejects malformed JSON and non-object payloads', () => {
    for (const raw of ['{not json', '', 'null', 'true', '42', '[]', '"draft"']) {
      expect(parseStoredDraft(raw)).toBeNull();
    }
  });

  it('rejects payloads with missing fields', () => {
    const fields = [
      'screen',
      'language',
      'calendar',
      'profileName',
      'accountName',
      'accountType',
      'openingBalance',
    ];

    for (const field of fields) {
      const record = storedRecord();
      delete record[field];
      expect(parseStoredDraft(JSON.stringify(record))).toBeNull();
    }
  });

  it('rejects payloads with wrong field types', () => {
    const invalidRecords = [
      storedRecord({ profileName: 42 }),
      storedRecord({ accountName: null }),
      storedRecord({ openingBalance: -5 }),
      storedRecord({ openingBalance: ['12'] }),
      storedRecord({ screen: true }),
      storedRecord({ accountType: { value: 'cash' } }),
    ];

    for (const record of invalidRecords) {
      expect(parseStoredDraft(JSON.stringify(record))).toBeNull();
    }
  });

  it('rejects payloads with out-of-allowlist enum values', () => {
    const invalidRecords = [
      storedRecord({ screen: 'review' }),
      storedRecord({ language: 'de' }),
      storedRecord({ calendar: 'hijri' }),
      storedRecord({ accountType: 'wallet' }),
      storedRecord({ language: '' }),
    ];

    for (const record of invalidRecords) {
      expect(parseStoredDraft(JSON.stringify(record))).toBeNull();
    }
  });
});

describe('onboarding draft storage', () => {
  it('uses the documented storage key', () => {
    expect(ONBOARDING_DRAFT_STORAGE_KEY).toBe('hesabak:v1:onboarding-draft');
  });

  it('exposes the app-wide adapter', () => {
    expect(typeof onboardingDraftStorage.load).toBe('function');
    expect(typeof onboardingDraftStorage.save).toBe('function');
    expect(typeof onboardingDraftStorage.clear).toBe('function');
  });

  it('loads null when nothing is stored', async () => {
    const { storage, control } = createMemoryStorage();
    const draftStorage = createOnboardingDraftStorage(storage);

    await expect(draftStorage.load()).resolves.toBeNull();
    expect(control.data).toEqual({});
  });

  it('loads null for corrupt or unsupported stored drafts instead of throwing', async () => {
    const invalidRecords = [
      '{not json',
      JSON.stringify({ screen: 'account' }),
      JSON.stringify(storedRecord({ calendar: 'hijri' })),
    ];

    for (const raw of invalidRecords) {
      const { storage, control } = createMemoryStorage({ [ONBOARDING_DRAFT_STORAGE_KEY]: raw });
      const draftStorage = createOnboardingDraftStorage(storage);

      await expect(draftStorage.load()).resolves.toBeNull();
      expect(control.data[ONBOARDING_DRAFT_STORAGE_KEY]).toBe(raw);
    }
  });

  it('loads null when the read fails', async () => {
    const { storage, control } = createMemoryStorage();
    control.failReads = true;
    const draftStorage = createOnboardingDraftStorage(storage);

    await expect(draftStorage.load()).resolves.toBeNull();
  });

  it('saves under the draft key and loads the same draft back', async () => {
    const { storage, control } = createMemoryStorage();
    const draftStorage = createOnboardingDraftStorage(storage);

    await expect(draftStorage.save(fullDraft)).resolves.toBeUndefined();

    expect(control.setCalls).toBe(1);
    expect(control.data[ONBOARDING_DRAFT_STORAGE_KEY]).toBe(serializeDraft(fullDraft));
    await expect(draftStorage.load()).resolves.toEqual(fullDraft);
  });

  it('clears the stored draft', async () => {
    const { storage, control } = createMemoryStorage();
    const draftStorage = createOnboardingDraftStorage(storage);

    await draftStorage.save(fullDraft);
    await expect(draftStorage.clear()).resolves.toBeUndefined();

    expect(control.removeCalls).toBe(1);
    expect(Object.prototype.hasOwnProperty.call(control.data, ONBOARDING_DRAFT_STORAGE_KEY)).toBe(
      false
    );
    await expect(draftStorage.load()).resolves.toBeNull();
  });

  it('swallows write errors and keeps the queue usable', async () => {
    const { storage, control } = createMemoryStorage();
    const draftStorage = createOnboardingDraftStorage(storage);
    control.failWrites = true;

    await expect(draftStorage.save(fullDraft)).resolves.toBeUndefined();
    expect(control.data).toEqual({});

    control.failWrites = false;
    await expect(draftStorage.save(fullDraft)).resolves.toBeUndefined();
    await expect(draftStorage.load()).resolves.toEqual(fullDraft);
  });

  it('swallows remove errors', async () => {
    const { storage, control } = createMemoryStorage();
    const draftStorage = createOnboardingDraftStorage(storage);
    await draftStorage.save(fullDraft);
    control.failRemoves = true;

    await expect(draftStorage.clear()).resolves.toBeUndefined();
    await expect(draftStorage.load()).resolves.toEqual(fullDraft);
  });

  it('applies rapid saves in call order so the last draft wins', async () => {
    const { storage, control } = createMemoryStorage();
    const draftStorage = createOnboardingDraftStorage(storage);
    const gate = createDeferred();
    control.nextWriteGate = gate.promise;

    const firstDraft: OnboardingDraft = { ...fullDraft, accountName: 'first' };
    const secondDraft: OnboardingDraft = { ...fullDraft, accountName: 'second' };

    const first = draftStorage.save(firstDraft);
    const second = draftStorage.save(secondDraft);

    await flushQueue();
    // The queued second write must not start while the first is still pending.
    expect(control.setCalls).toBe(1);

    gate.release();
    await expect(Promise.all([first, second])).resolves.toEqual([undefined, undefined]);

    expect(control.setCalls).toBe(2);
    expect(control.data[ONBOARDING_DRAFT_STORAGE_KEY]).toBe(serializeDraft(secondDraft));
    await expect(draftStorage.load()).resolves.toEqual(secondDraft);
  });

  it('runs a clear queued after a save after that save completes', async () => {
    const { storage, control } = createMemoryStorage();
    const draftStorage = createOnboardingDraftStorage(storage);
    const gate = createDeferred();
    control.nextWriteGate = gate.promise;

    const saved = draftStorage.save(fullDraft);
    const cleared = draftStorage.clear();

    await flushQueue();
    expect(control.removeCalls).toBe(0);

    gate.release();
    await expect(Promise.all([saved, cleared])).resolves.toEqual([undefined, undefined]);

    await expect(draftStorage.load()).resolves.toBeNull();
  });
});
