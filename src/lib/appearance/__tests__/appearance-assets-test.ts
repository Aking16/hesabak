import { en } from '@/lib/i18n/en';
import { fa } from '@/lib/i18n/fa';

type NodeFs = {
  existsSync(path: string): boolean;
  readFileSync(path: string, encoding: 'utf8'): string;
  readdirSync(path: string, options: { withFileTypes: true }): {
    name: string;
    isDirectory(): boolean;
  }[];
  statSync(path: string): { size: number };
};

type NodePath = {
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
};

// The project's tsconfig only includes Jest's node types, so reach the Node
// built-ins Jest runs on without depending on full Node type declarations.
const fs = jest.requireActual<NodeFs>('node:fs');
const path = jest.requireActual<NodePath>('node:path');
const { existsSync, readFileSync, readdirSync, statSync } = fs;
const { join, relative } = path;

const ROOT = join(__dirname, '..', '..', '..', '..');
const SRC = join(ROOT, 'src');
const FONTS_DIR = join(ROOT, 'assets', 'fonts');

const FONT_FILES = [
  'Vazirmatn-UI-Regular.ttf',
  'Vazirmatn-UI-Medium.ttf',
  'Vazirmatn-UI-SemiBold.ttf',
  'Vazirmatn-UI-Bold.ttf',
  'OFL.txt',
] as const;

function listSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '__tests__') continue;
      files.push(...listSourceFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

describe('AC-9: appearance translations and font assets', () => {
  const requiredKeys = [
    'common.rial',
    'settings.appearance.title',
    'settings.appearance.theme.label',
    'settings.appearance.theme.system',
    'settings.appearance.theme.light',
    'settings.appearance.theme.dark',
    'settings.appearance.fontSize.label',
    'settings.appearance.fontSize.small',
    'settings.appearance.fontSize.medium',
    'settings.appearance.fontSize.large',
    'settings.appearance.fontSize.preview',
    'settings.appearance.language.label',
    'settings.appearance.language.fa',
    'settings.appearance.language.en',
    'settings.appearance.currency.label',
    'settings.appearance.currency.subtitle',
    'settings.appearance.currency.sample',
    'settings.appearance.loadError',
    'appearance.error.saveFailed',
    'appearance.restart.title',
    'appearance.restart.message',
    'appearance.restart.hint',
    'appearance.restart.restartNow',
    'appearance.restart.later',
  ] as const;

  it('defines every appearance key in both dictionaries with non-empty copy', () => {
    for (const key of requiredKeys) {
      expect({ key, value: en[key].trim() }).not.toEqual({ key, value: '' });
      expect({ key, value: fa[key].trim() }).not.toEqual({ key, value: '' });
    }
    // The Persian rial label is the local currency word, not a transliteration.
    expect(en['common.rial']).toBe('Rial');
    expect(fa['common.rial']).toBe('ریال');
  });

  it('bundles the four Vazirmatn UI weights plus OFL.txt and loads them via expo-font', () => {
    for (const file of FONT_FILES) {
      const path = join(FONTS_DIR, file);
      expect({ file, exists: existsSync(path) }).toEqual({ file, exists: true });
      expect({ file, nonEmpty: statSync(path).size > 0 }).toEqual({
        file,
        nonEmpty: true,
      });
    }

    const layout = readFileSync(join(SRC, 'app', '_layout.tsx'), 'utf8');
    for (const file of FONT_FILES.filter((name) => name.endsWith('.ttf'))) {
      expect(layout).toContain(file);
    }
    expect(layout).toContain("from 'expo-font'");
    expect(layout).toMatch(/useFonts\(/);
  });
});

describe('AC-6/AC-10: restart and direction source rules', () => {
  const sourceFiles = listSourceFiles(SRC);

  function filesMatching(pattern: RegExp): string[] {
    return sourceFiles
      .filter((file) => pattern.test(readFileSync(file, 'utf8')))
      .map((file) => relative(ROOT, file).replace(/\\/g, '/'));
  }

  it('calls I18nManager.forceRTL/allowRTL only from the direction preference helper', () => {
    expect(filesMatching(/I18nManager\.(?:forceRTL|allowRTL)\b/)).toEqual([
      'src/lib/appearance/platform.ts',
    ]);
  });

  it('calls Appearance.setColorScheme only from the appearance platform helper', () => {
    expect(filesMatching(/Appearance\.setColorScheme\b/)).toEqual([
      'src/lib/appearance/platform.ts',
    ]);
  });

  it('AC-10: never imports expo-updates and never depends on it', () => {
    expect(
      filesMatching(
        /(?:from\s+['"]expo-updates['"]|require\(\s*['"]expo-updates['"]\s*\)|import\(\s*['"]expo-updates['"]\s*\))/
      )
    ).toEqual([]);

    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    expect(Object.keys(pkg.dependencies ?? {})).not.toContain('expo-updates');
  });

  it('AC-10: reloads through Expo.reloadAppAsync from expo', () => {
    const restart = readFileSync(
      join(SRC, 'lib', 'appearance', 'restart.ts'),
      'utf8'
    );
    expect(restart).toContain("from 'expo'");
    expect(restart).toContain('Expo.reloadAppAsync(');
  });
});

describe('colour token rule for features and primitives', () => {
  it('keeps hex colours out of src/features and src/components/ui', () => {
    const dirs = [join(SRC, 'features'), join(SRC, 'components', 'ui')];
    const offenders: string[] = [];

    for (const dir of dirs) {
      for (const file of listSourceFiles(dir)) {
        const source = readFileSync(file, 'utf8');
        if (/#[0-9a-fA-F]{3,8}\b/.test(source)) {
          offenders.push(relative(ROOT, file).replace(/\\/g, '/'));
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
