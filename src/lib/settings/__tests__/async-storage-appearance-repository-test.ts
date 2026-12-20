import {
  createAsyncStorageAppearanceRepository,
  type KeyValueStorage,
} from '../async-storage-appearance-repository';
import { defaultAppearance } from '../mock/fixtures';
import {
  APPEARANCE_SCHEMA_VERSION,
  APPEARANCE_STORAGE_KEY,
  type AppearanceSettings,
  type SettingsResult,
} from '../types';

type StorageControl = {
  data: Record<string, string>;
  setCalls: string[];
  failReads: boolean;
  failWrites: boolean;
  writeGate: Promise<void> | null;
};

function createMemoryStorage(initial: Record<string, string> = {}) {
  const data: Record<string, string> = { ...initial };
  const control: StorageControl = {
    data,
    setCalls: [],
    failReads: false,
    failWrites: false,
    writeGate: null,
  };

  const storage: KeyValueStorage = {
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

function storedRecord(settings: AppearanceSettings): string {
  return JSON.stringify({ schemaVersion: APPEARANCE_SCHEMA_VERSION, ...settings });
}

describe('AsyncStorage appearance repository', () => {
  it('AC-1: returns no record when the appearance key is missing', async () => {
    const { storage, control } = createMemoryStorage();
    const repository = createAsyncStorageAppearanceRepository(storage);

    await expect(repository.load()).resolves.toEqual({ ok: true, data: null });
    expect(Object.keys(control.data)).toEqual([]);
  });

  it('AC-1/AC-7: persists a full versioned record under the appearance key and loads it back', async () => {
    const { storage, control } = createMemoryStorage();
    const repository = createAsyncStorageAppearanceRepository(storage);

    const result = await repository.update({ theme: 'dark', currencyDisplay: 'rial' }, defaultAppearance);

    expect(result).toEqual({
      ok: true,
      data: { ...defaultAppearance, theme: 'dark', currencyDisplay: 'rial' },
    });
    expect(control.setCalls).toEqual([APPEARANCE_STORAGE_KEY]);
    expect(JSON.parse(control.data[APPEARANCE_STORAGE_KEY])).toEqual({
      schemaVersion: 1,
      ...defaultAppearance,
      theme: 'dark',
      currencyDisplay: 'rial',
    });
    await expect(repository.load()).resolves.toEqual(result);
  });

  it('AC-8: reports corrupt, unversioned, or invalid stored records instead of resetting them', async () => {
    const invalidRecords = [
      '{not json',
      JSON.stringify({ ...defaultAppearance }),
      storedRecord({ ...defaultAppearance, theme: 'sepia' as never }),
      JSON.stringify({ schemaVersion: 2, ...defaultAppearance }),
    ];

    for (const raw of invalidRecords) {
      const { storage, control } = createMemoryStorage({ [APPEARANCE_STORAGE_KEY]: raw });
      const repository = createAsyncStorageAppearanceRepository(storage);

      await expect(repository.load()).resolves.toEqual({
        ok: false,
        error: 'corrupt_settings',
      });
      expect(control.setCalls).toEqual([]);
      expect(control.data[APPEARANCE_STORAGE_KEY]).toBe(raw);
    }
  });

  it('AC-8: maps storage read failures to a typed error', async () => {
    const { storage, control } = createMemoryStorage();
    control.failReads = true;
    const repository = createAsyncStorageAppearanceRepository(storage);

    await expect(repository.load()).resolves.toEqual({ ok: false, error: 'read_failed' });
  });

  it('AC-8: a failed write returns write_failed and leaves the stored snapshot unchanged', async () => {
    const previous = storedRecord(defaultAppearance);
    const { storage, control } = createMemoryStorage({ [APPEARANCE_STORAGE_KEY]: previous });
    const repository = createAsyncStorageAppearanceRepository(storage);
    control.failWrites = true;

    const result = await repository.update({ theme: 'dark' }, defaultAppearance);

    expect(result).toEqual({ ok: false, error: 'write_failed' });
    expect(control.data[APPEARANCE_STORAGE_KEY]).toBe(previous);
    expect(control.setCalls).toEqual([]);
  });

  it('rejects an invalid patch without writing', async () => {
    const { storage, control } = createMemoryStorage();
    const repository = createAsyncStorageAppearanceRepository(storage);

    const result = await repository.update(
      { theme: 'sepia' as AppearanceSettings['theme'] },
      defaultAppearance
    );

    expect(result).toEqual({ ok: false, error: 'invalid_patch' });
    expect(control.setCalls).toEqual([]);
  });

  it('serialises concurrent writes in call order so the last update wins', async () => {
    const { storage, control } = createMemoryStorage();
    const repository = createAsyncStorageAppearanceRepository(storage);
    const gate = createGate();
    control.writeGate = gate.promise;
    const updates: string[] = [];

    const first = repository.update({ theme: 'dark' }, defaultAppearance);
    const second = repository.update(
      { fontScale: 'large' },
      { ...defaultAppearance, theme: 'dark' }
    );
    first.then((result) => {
      if (result.ok) updates.push(result.data.theme);
    });
    second.then((result) => {
      if (result.ok) updates.push(result.data.fontScale);
    });

    await Promise.resolve();
    expect(control.setCalls).toEqual([]);

    gate.release();
    const [firstResult, secondResult] = await Promise.all([first, second]);

    expect(firstResult.ok && secondResult.ok).toBe(true);
    expect(updates).toEqual(['dark', 'large']);
    expect(control.setCalls).toEqual([APPEARANCE_STORAGE_KEY, APPEARANCE_STORAGE_KEY]);
    await expect(repository.load()).resolves.toEqual({
      ok: true,
      data: { ...defaultAppearance, theme: 'dark', fontScale: 'large' },
    } satisfies SettingsResult<AppearanceSettings>);
  });

  it('keeps the write queue alive after a failed write', async () => {
    const { storage, control } = createMemoryStorage();
    const repository = createAsyncStorageAppearanceRepository(storage);
    control.failWrites = true;

    await expect(repository.update({ theme: 'dark' }, defaultAppearance)).resolves.toEqual({
      ok: false,
      error: 'write_failed',
    });

    control.failWrites = false;
    await expect(repository.update({ theme: 'dark' }, defaultAppearance)).resolves.toEqual({
      ok: true,
      data: { ...defaultAppearance, theme: 'dark' },
    });
    expect(JSON.parse(control.data[APPEARANCE_STORAGE_KEY])).toMatchObject({ theme: 'dark' });
  });
});
