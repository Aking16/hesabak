/**
 * Unicode bidi isolate controls (LRI / PDI). React Native's
 * `writingDirection: 'ltr'` style does not keep a leading sign attached to the
 * left of a numeric run inside an RTL paragraph on Android, so signed amounts
 * are wrapped in an LTR isolate to guarantee the visual order `−۱۲۳`.
 */
const LEFT_TO_RIGHT_ISOLATE = '\u2066';
const POP_DIRECTIONAL_ISOLATE = '\u2069';

/** Wrap a numeric run (including its leading sign) in LTR isolate controls. */
export function isolateLtrRun(value: string): string {
  return `${LEFT_TO_RIGHT_ISOLATE}${value}${POP_DIRECTIONAL_ISOLATE}`;
}
