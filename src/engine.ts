export function valid(n: number, min = 1, max = 99) {
  return Number.isInteger(n) && n >= min && n <= max;
}
export function schedule(rows: number[][], mode: string, q = 2) {
  if (
    !rows.length ||
    rows.length > 10 ||
    rows.some(([a, b]) => !valid(a, 0) || !valid(b)) ||
    !valid(q)
  )
    throw Error("到達時間需為 0–99，執行時間與時間片需為 1–99 的整數。");
  const jobs = rows.map(([a, b], i) => ({
    id: i + 1,
    a,
    b,
    left: b,
    start: -1,
    end: -1,
  }));
  let t = 0;
  const queue: typeof jobs = [];
  const arrive = () => queue.push(...jobs.filter((j) => j.a === t));
  arrive();
  const steps = [];
  while (jobs.some((j) => j.left)) {
    if (mode === "SJF")
      queue.sort((x, y) => x.b - y.b || x.a - y.a || x.id - y.id);
    const ready = queue.map((j) => j.id),
      j = queue.shift(),
      from = t;
    if (j) {
      if (j.start < 0) j.start = t;
      const len = mode === "RR" ? Math.min(j.left, q) : j.left;
      for (let k = 0; k < len; k++) {
        t++;
        j.left--;
        arrive();
      }
      if (j.left) queue.push(j);
      else j.end = t;
    } else {
      t = Math.min(...jobs.filter((j) => j.a > t).map((j) => j.a));
      arrive();
    }
    steps.push({
      from,
      t,
      id: j?.id ?? 0,
      ready,
      queue: queue.map((x) => x.id),
      jobs: jobs.map((x) => ({ ...x })),
      note: j
        ? (mode === "SJF"
            ? "已到達的工作中工時最短"
            : mode === "RR"
              ? "輪到隊首，最多執行 " + q + " ms"
              : "依到達順序取出隊首") +
          "。P" +
          j.id +
          (j.left
            ? " 時間片用完，剩 " + j.left + " ms，回到隊尾。"
            : " 執行完成。")
        : "沒有可執行的工作，CPU 閒置至 " + t + " ms。",
    });
  }
  const avg = (fn: (j: (typeof jobs)[number]) => number) =>
    jobs.reduce((s, j) => s + fn(j), 0) / jobs.length;
  return {
    steps,
    jobs,
    t,
    wt: avg((j) => j.end - j.a - j.b),
    tat: avg((j) => j.end - j.a),
    response: avg((j) => j.start - j.a),
    usage: (100 * avg((j) => j.b) * jobs.length) / t,
    switches: steps.filter(
      (x, i, list) => i && x.id && list[i - 1].id && x.id !== list[i - 1].id,
    ).length,
  };
}
export function memory(seq: number[], n: number, mode: string) {
  if (
    !seq.length ||
    seq.length > 60 ||
    !valid(n, 1, 10) ||
    seq.some((x) => !valid(x, 0))
  )
    throw Error("請輸入 1–60 個頁碼（0–99 整數），頁框數 1–10。");
  const frames: (number | null)[] = Array(n).fill(null),
    stamps = frames.map(() => -1);
  let faults = 0;
  const steps = seq.map((page, i) => {
    let slot = frames.indexOf(page);
    const hit = slot >= 0;
    let old = null;
    if (!hit) {
      faults++;
      slot = frames.indexOf(null);
      if (slot < 0) {
        if (mode === "OPT") {
          const next = frames.map((x) => {
            const k = seq.indexOf(x!, i + 1);
            return k < 0 ? Infinity : k;
          });
          slot = next.indexOf(Math.max(...next));
        } else slot = stamps.indexOf(Math.min(...stamps));
      }
      old = frames[slot];
      frames[slot] = page;
    }
    if (!hit || mode !== "FIFO") stamps[slot] = i;
    return {
      frames: [...frames],
      stamps: [...stamps],
      page,
      hit,
      slot,
      old,
      faults,
      note: hit
        ? "命中頁面 " +
          page +
          (mode === "LRU" ? "，更新最近使用時間。" : "，不必載入。")
        : old === null
          ? "缺頁，將 " + page + " 載入空頁框。"
          : "缺頁，淘汰" +
            { FIFO: "最早載入", LRU: "最久未使用", OPT: "最晚再用或不再使用" }[
              mode
            ] +
            "的 " +
            old +
            "，載入 " +
            page +
            "。",
    };
  });
  return { steps, faults };
}
export const initial = {
  pc: [0, 0],
  reg: [null, null] as (number | null)[],
  counter: 0,
  owner: -1,
  waiting: -1,
  note: "選擇 A 或 B 執行下一個指令。",
};
export function advance(s: typeof initial, i: number, lock: boolean) {
  const who = i ? "B" : "A",
    k = s.pc[i];
  if (k === 3) return s;
  if (lock && s.owner >= 0 && s.owner !== i)
    return { ...s, waiting: i, note: who + " 等待，鎖由另一條執行緒持有。" };
  const next = { ...s, pc: [...s.pc], reg: [...s.reg] };
  next.pc[i]++;
  if (k === 0) {
    next.reg[i] = s.counter;
    next.waiting = -1;
    if (lock) next.owner = i;
  }
  if (k === 1) next.reg[i] = s.reg[i]! + 1;
  if (k === 2) {
    next.counter = s.reg[i]!;
    next.owner = -1;
  }
  next.note =
    who +
    " " +
    [
      (lock ? "取得鎖，" : "") + "LOAD 讀取共享值 " + s.counter,
      "ADD 暫存值加一得到 " + next.reg[i],
      "STORE 寫回 " +
        next.counter +
        (next.counter === s.counter
          ? "，覆蓋先前更新！"
          : lock
            ? "，釋放鎖。"
            : ""),
    ][k];
  return next;
}
export function paths(a = 3, b = 3): string[] {
  return a + b === 0
    ? [""]
    : [
        ...(a ? paths(a - 1, b).map((x) => "A" + x) : []),
        ...(b ? paths(a, b - 1).map((x) => "B" + x) : []),
      ];
}
export function replay(path: string, lock: boolean) {
  const list = [initial];
  for (const c of path)
    list.push(advance(list.at(-1)!, Number(c === "B"), lock));
  return list;
}
