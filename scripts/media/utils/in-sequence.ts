/**
 * `run` over `items` one at a time, in order, collecting the results: a
 * `reduce` chain, allonfire's form for sequential awaits (`noAwaitInLoops`).
 * A failure stops the chain at a known item.
 */
export const inSequence = <T, R>(
  items: readonly T[],
  run: (item: T) => Promise<R>
) =>
  items.reduce<Promise<R[]>>(async (done, item) => {
    const results = await done;
    results.push(await run(item));
    return results;
  }, Promise.resolve([]));
