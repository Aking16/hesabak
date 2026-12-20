import { TAB_DEFINITIONS } from '../tab-config';

describe('TAB_DEFINITIONS', () => {
  it('lists exactly the five tabs in the spec order', () => {
    expect(TAB_DEFINITIONS.map((tab) => tab.name)).toEqual([
      'home',
      'expenses',
      'incomes',
      'analysis',
      'settings',
    ]);
    expect(TAB_DEFINITIONS.map((tab) => tab.href)).toEqual([
      '/home',
      '/expenses',
      '/incomes',
      '/analysis',
      '/settings',
    ]);
  });

  it('uses the spec label keys for every tab', () => {
    expect(TAB_DEFINITIONS.map((tab) => tab.labelKey)).toEqual([
      'tabs.home',
      'tabs.expenses',
      'tabs.incomes',
      'tabs.analysis',
      'tabs.settings',
    ]);
  });

  it('provides non-empty SF/MD symbol pairs with distinct selected states where specified', () => {
    for (const tab of TAB_DEFINITIONS) {
      expect(tab.sf.default.length).toBeGreaterThan(0);
      expect(tab.sf.selected.length).toBeGreaterThan(0);
      expect(tab.md.default.length).toBeGreaterThan(0);
      expect(tab.md.selected.length).toBeGreaterThan(0);
      expect(tab.webIcon.ios).toBe(tab.sf.default);
    }

    const selectedFlips = TAB_DEFINITIONS.filter((tab) => tab.sf.default !== tab.sf.selected);
    expect(selectedFlips.map((tab) => tab.name)).toEqual([
      'home',
      'expenses',
      'incomes',
      'analysis',
      'settings',
    ]);
    expect(TAB_DEFINITIONS[0].md).toEqual({ default: 'home', selected: 'home_filled' });
    expect(TAB_DEFINITIONS[1].md).toEqual({ default: 'north_east', selected: 'arrow_outward' });
  });

  it('keeps the explore tab removed from labels and symbols', () => {
    const serialized = JSON.stringify(TAB_DEFINITIONS);
    expect(serialized).not.toContain('explore');
  });
});
