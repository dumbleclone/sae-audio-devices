// @module-tag unit
import { inSequence } from "../utils/in-sequence";

describe("inSequence", () => {
  it("runs one item at a time, in order", async () => {
    const started: number[] = [];
    let running = 0;
    const results = await inSequence([3, 1, 2], async (item) => {
      running += 1;
      expect(running).toBe(1);
      started.push(item);
      await new Promise((resolve) => setTimeout(resolve, item));
      running -= 1;
      return item * 10;
    });
    expect(started).toEqual([3, 1, 2]);
    expect(results).toEqual([30, 10, 20]);
  });
});
