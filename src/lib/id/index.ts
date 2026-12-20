/**
 * Single ID generator for ledger entities (`docs/DATA_MODEL.md`).
 *
 * IDs are non-empty, URL-safe strings built from the entity prefix, a base-36
 * timestamp, and a base-36 random suffix. Seed IDs (`expense:food`, …) are
 * stable constants and do not use this helper.
 */

export type IdPrefix =
  | 'acct'
  | 'cat'
  | 'txn'
  | 'transfer'
  | 'rule'
  | 'job'
  | 'hour'
  | 'budget'
  | 'log';

const RANDOM_SPACE = 36 ** 6;

/**
 * Generates a prefixed entity id. `now` and `random` are injectable so tests
 * can pin the output; production callers use the defaults.
 */
export function createId(
  prefix: IdPrefix,
  now: number = Date.now(),
  random: number = Math.random()
): string {
  const timePart = Math.max(0, Math.floor(now)).toString(36);
  const randomPart = Math.floor(random * RANDOM_SPACE)
    .toString(36)
    .padStart(6, '0');
  return `${prefix}_${timePart}_${randomPart}`;
}
