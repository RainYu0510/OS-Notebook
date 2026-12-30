import { test, expect } from "vitest";
import { schedule, memory, paths, replay } from "./engine";
const rows = [
  [0, 5],
  [0, 3],
  [0, 2],
];
for (const [i, m] of ["FCFS", "SJF", "RR"].entries())
  test(m, () => expect(schedule(rows, m).wt).toBeCloseTo([4.33, 2.33, 5][i]));
test("idle", () =>
  expect(schedule([[5, 1]], "RR").steps[0]).toMatchObject({ id: 0, t: 5 }));
test("tie", () =>
  expect(
    schedule(
      [
        [0, 2],
        [0, 2],
      ],
      "SJF",
    ).steps[0].id,
  ).toBe(1));
test("long quantum", () =>
  expect(schedule(rows, "RR", 8).jobs).toEqual(schedule(rows, "FCFS").jobs));
test("invalid quantum", () => expect(() => schedule(rows, "RR", 0)).toThrow());
test("arrival before requeue", () =>
  expect(
    schedule(
      [
        [0, 4],
        [2, 1],
      ],
      "RR",
    ).steps.map((x) => x.id),
  ).toEqual([1, 2, 1]));
test("serial", () => expect(replay("AAABBB", false).at(-1)?.counter).toBe(2));
test("race", () => expect(replay("ABABAB", false).at(-1)?.counter).toBe(1));
test("mutex", () => expect(replay("ABABABBB", true).at(-1)?.counter).toBe(2));
test("wait", () =>
  expect(replay("AB", true)[2]).toMatchObject({ waiting: 1, pc: [1, 0] }));
test("reset", () => expect(replay("", true)[0].counter).toBe(0));
test("paths", () => {
  expect(new Set(paths()).size).toBe(20);
  expect(
    paths().filter((p) => replay(p, false).at(-1)?.counter === 1),
  ).toHaveLength(18);
});
const seq = [1, 2, 3, 1, 4, 1],
  b = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
test("fifo", () => expect(memory(seq, 3, "FIFO").faults).toBe(5));
test("lru", () => expect(memory(seq, 3, "LRU").faults).toBe(4));
test("repeat", () => expect(memory([1, 1, 1, 1, 1], 1, "LRU").faults).toBe(1));
test("enough", () => expect(memory(seq, 4, "FIFO").faults).toBe(4));
for (const n of [3, 4])
  test("belady " + n, () => expect(memory(b, n, "FIFO").faults).toBe(n + 6));
test("invalid frames", () => expect(() => memory(seq, 0, "LRU")).toThrow());
test("opt", () => {
  for (const n of [1, 2, 3, 4])
    for (const m of ["FIFO", "LRU"])
      expect(memory(b, n, "OPT").faults).toBeLessThanOrEqual(
        memory(b, n, m).faults,
      );
});
test("FCFS idle example", () => {
  const run = schedule(
    [
      [2, 3],
      [8, 5],
      [9, 1],
    ],
    "FCFS",
  );
  expect(run.wt).toBeCloseTo(4 / 3);
  expect(run.usage).toBeCloseTo(64.29);
});
