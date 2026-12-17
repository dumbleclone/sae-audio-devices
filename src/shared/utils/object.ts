/**
 * allonfire's `objectFromEntries`, the inverse of `Object.entries` that keeps
 * the key type. `Object.fromEntries` returns `{ [k: string]: V }`, so every
 * call that wants a `Record<Union, V>` would end in an unchecked cast; here
 * the cast happens once, behind a signature that infers `K` from the entries.
 *
 * Pass entries as tuples (`.map((k) => [k, f(k)] as const)`): an array
 * literal otherwise widens to `(K | V)[]` and `K` cannot be inferred.
 */
export function objectFromEntries<K extends PropertyKey, V>(
  entries: Iterable<readonly [K, V]>
): Record<K, V> {
  return Object.fromEntries(entries) as Record<K, V>;
}
