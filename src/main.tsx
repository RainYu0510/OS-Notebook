import { useState, useEffect, useRef, Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { usePaperFlight } from "./motion";
import {
  Cpu,
  Layers,
  Workflow,
  ArrowUpRight,
  ArrowLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Lightbulb,
  Shuffle,
  KeyRound,
  Hourglass,
} from "lucide-react";
import { schedule, memory, paths, replay, initial } from "./engine";
import "@fontsource/caveat/latin-600.css";
import "@fontsource/iansui/400.css";
import "./style.css";
const page = Number(location.pathname.match(/\/task([123])\//)?.[1] || 0);
const names = ["CPU 排程", "程序同步", "頁面置換"],
  en = ["CPU Scheduling", "Process Synchronization", "Page Replacement"],
  icons = [Cpu, Workflow, Layers];
const colors = [
  "#245474",
  "#874820",
  "#22614c",
  "#795717",
  "#ac3728",
  "#405376",
  "#556620",
  "#863364",
  "#624971",
  "#266051",
];
function Figure({ waiting = false }: { waiting?: boolean }) {
  return (
    <svg
      className="sketch"
      viewBox="0 0 60 84"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M28 23C13 24 15 4 27 4C42 2 42 24 27 23L29 52L13 79L7 78M29 52L45 77L51 75M28 30L18 44L8 38" />
      <path
        d={
          waiting
            ? "M28 31L39 45L24 39"
            : "M28 30L43 34L50 17M46 15L45 9M51 13L54 6M55 17L59 14"
        }
      />
      <path d="M24 13v2m7-2v2m-7 3q4 3 7-1" />
    </svg>
  );
}
function Home() {
  return (
    <main className="desk">
      <div className="title">
        <h1>OS Notebook</h1>
        <p>一本會動的作業系統筆記</p>
        <div>點選桌上的零件，開始實驗</div>
      </div>
      {names.map((x, i) => (
        <a key={x} className={"object obj" + i} href={"./task" + (i + 1) + "/"}>
          <i className={"cut cut" + i} />
          <svg className="pencil-arrow" aria-hidden="true" viewBox="0 0 60 64">
            <path d="M51 58Q64 14 9 10M22 3L7 10L19 23" />
          </svg>
          <span>
            <em>0{i + 1}</em> {x} <ArrowUpRight size={18} />
          </span>
          <small>{en[i]}</small>
        </a>
      ))}
      <i className="cut cut3" />
      <i className="cut cut4" />
      <i className="cut cut5" />
      <Figure />
      <svg
        className="star"
        viewBox="0 0 60 60"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M22 3L29 45L5 12L44 28L3 34L36 3L22 44Z" />
      </svg>
    </main>
  );
}
function Tabs({
  items,
  value,
  set,
}: {
  items: string[];
  value: string;
  set: (s: string) => void;
}) {
  return (
    <div className="row">
      {items.map((x) => (
        <button key={x} aria-pressed={value === x} onClick={() => set(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}
function usePlayer(total: number, autoplay = false) {
  const [i, seek] = useState(0),
    [playing, play] = useState(autoplay),
    [speed, set] = useState(1);
  function go(n: number) {
    play(false);
    seek(n);
  }
  useEffect(() => {
    if (!playing) return;
    if (i === total) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(i + 1), 950 / speed);
    return () => clearTimeout(timer);
  }, [i, total, playing, speed]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.target as HTMLElement).matches("input,button,select")) return;
      if (e.key === "ArrowRight") go(Math.min(total, i + 1));
      if (e.key === "ArrowLeft") go(Math.max(0, i - 1));
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [i, total]);
  return {
    i,
    go,
    bar: (
      <div className="row bar">
        <button title="重播起點" onClick={() => go(0)}>
          <RotateCcw />
        </button>
        <button title="上一步" disabled={!i} onClick={() => go(i - 1)}>
          <SkipBack />
        </button>
        <button
          className="primary"
          disabled={!total}
          onClick={() => {
            if (i === total) seek(0);
            play(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
          {playing ? "暫停" : "播放"}
        </button>
        <button title="下一步" disabled={i === total} onClick={() => go(i + 1)}>
          <SkipForward />
        </button>
        <input
          aria-label="進度"
          type="range"
          min={0}
          max={total}
          value={i}
          onChange={(e) => go(+e.target.value)}
        />
        <b>
          {i} / {total}
        </b>
        <select
          aria-label="倍速"
          value={speed}
          onChange={(e) => set(+e.target.value)}
        >
          {[0.5, 1, 2, 4].map((x) => (
            <option key={x} value={x}>
              {x}×
            </option>
          ))}
        </select>
      </div>
    ),
  };
}
function Hint({ children }: { children: ReactNode }) {
  return (
    <div className="hint" aria-live="polite">
      <Lightbulb />
      {children}
    </div>
  );
}
function Quiz({
  choices,
  answer,
  question,
}: {
  choices: string[];
  answer: string;
  question: string;
}) {
  const [pick, set] = useState("");
  return (
    <section>
      <small>CHALLENGE</small>
      <h3>{question}</h3>
      <Tabs items={choices} value={pick} set={set} />
      {pick && (
        <p>
          {pick === answer
            ? "答對了！按下一步驗證。"
            : "再試一次，留意目前的排序規則。"}
        </p>
      )}
    </section>
  );
}
const modes = ["FCFS", "SJF", "RR"],
  sample = [
    [0, 5],
    [0, 3],
    [0, 2],
  ];
function CPU() {
  const [rows, set] = useState(sample),
    [mode, choose] = useState("RR"),
    [q, quantum] = useState(2);
  return (
    <div className="layout">
      <aside>
        <h3>排程設定</h3>
        <Tabs items={modes} value={mode} set={choose} />
        <label>
          RR 時間片 (ms){" "}
          <input
            type="number"
            value={q || ""}
            onChange={(e) => quantum(+e.target.value)}
          />
        </label>
        <hr />
        <small>程序　 到達　　工時 (ms)</small>
        {rows.map((r, i) => (
          <div className="row" key={i}>
            <b style={{ color: colors[i] }}>P{i + 1}</b>
            {r.map((v, k) => (
              <input
                aria-label={"P" + (i + 1) + (k ? " 工時" : " 到達")}
                key={k}
                type="number"
                value={isNaN(v) ? "" : v}
                onChange={(e) =>
                  set(
                    rows.map((a, j) =>
                      j === i
                        ? a.map((x, h) =>
                            h === k ? e.target.valueAsNumber : x,
                          )
                        : a,
                    ),
                  )
                }
              />
            ))}
            <button
              disabled={rows.length === 1}
              onClick={() => set(rows.filter((_, j) => j !== i))}
            >
              ×
            </button>
          </div>
        ))}
        <button
          disabled={rows.length >= 10}
          onClick={() => set([...rows, [0, 3]])}
        >
          ＋ 新增程序
        </button>
        <hr />
        <div className="row">
          <button
            onClick={() => {
              set(sample);
              quantum(2);
            }}
          >
            基礎範例
          </button>
          <button
            onClick={() =>
              set([
                [2, 3],
                [8, 5],
                [9, 1],
              ])
            }
          >
            閒置範例
          </button>
          <button onClick={() => set(sample.map(() => [rand(), rand() + 1]))}>
            <Shuffle /> 隨機
          </button>
        </div>
        <p>
          FCFS 先到先做。SJF 每次挑已到達且工時最短的程序，執行到完成。RR
          每次最多執行一個時間片。
        </p>
      </aside>
      <Boundary key={JSON.stringify([rows, mode, q])}>
        <CPUView rows={rows} mode={mode} q={q} />
      </Boundary>
    </div>
  );
}
const rand = () => Math.floor(Math.random() * 9);
function Gantt({
  data,
  t,
}: {
  data: ReturnType<typeof schedule>["steps"];
  t: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
  }, [t]);
  return (
    <div className="scroll" ref={ref}>
      <div className="gantt">
        {data.map((x) => (
          <div
            key={x.t}
            style={{
              flexGrow: x.t - x.from,
              minWidth: Math.max(44, (x.t - x.from) * 12),
              background:
                "color-mix(in srgb," +
                (colors[x.id - 1] || "#444") +
                " 34%,#fff8de)",
            }}
          >
            {x.id ? "P" + x.id : "Idle"}
            <sub>{x.from}</sub>
          </div>
        ))}
        <b>{t}</b>
      </div>
    </div>
  );
}
function CPUView({
  rows,
  mode,
  q,
}: {
  rows: number[][];
  mode: string;
  q: number;
}) {
  const all = modes.map((m) => schedule(rows, m, q)),
    run = all[modes.indexOf(mode)],
    { i, bar } = usePlayer(run.steps.length),
    s = run.steps[i - 1],
    next = run.steps[i];
  const returned = s?.id && s.jobs[s.id - 1].left > 0;
  const panel = usePaperFlight(
    i,
    s?.id
      ? [
          ".incoming",
          ".processor",
          returned ? ".queue strong:last-child" : ".stamp",
        ]
      : [],
    "P" + s?.id,
  );
  return (
    <main>
      <section ref={panel}>
        <header>
          <small>CPU　/　{i ? mode : "READY"}</small>
          <b>t = {s?.t || 0} ms</b>
        </header>
        <h2>
          {!s
            ? "等待開始"
            : s.id
              ? "P" + s.id + " 執行 " + (s.t - s.from) + " ms"
              : "CPU 閒置"}
        </h2>
        <div className="runway" key={"run" + i}>
          <div className="incoming">{s?.id ? "P" + s.id : "—"}</div>
          <span>→</span>
          <div className="processor">
            <Cpu size={22} /> CPU
          </div>
          <span>→</span>
          {s?.id ? (
            returned ? (
              <b>↴ 回隊尾</b>
            ) : (
              <b className="stamp">完成 ✓</b>
            )
          ) : (
            <b>{s ? "閒置" : "待命"}</b>
          )}
        </div>
        <div className="row queue" key={i}>
          就緒佇列{" "}
          {(s?.queue ?? next.ready).map((id) => (
            <strong key={id} style={{ color: colors[id - 1] }}>
              P{id}
            </strong>
          ))}
          {!(s?.queue ?? next.ready).length && "空"}
        </div>
        <h3>甘特圖 · ms</h3>
        <Gantt data={run.steps.slice(0, i)} t={s?.t || 0} />
        {bar}
        <Hint>
          {s?.note ||
            "每一步是一段連續執行或閒置時間。按播放，或用左右鍵逐步觀察。"}
        </Hint>
        <div className="row">
          {(s?.jobs || run.jobs).map((j) => (
            <strong key={j.id} style={{ color: colors[j.id - 1] }}>
              P{j.id} ·{" "}
              {j.a > (s?.t || 0)
                ? "未到達"
                : !s
                  ? j.b + " ms"
                  : j.left
                    ? j.left + " ms"
                    : "完成"}
            </strong>
          ))}
        </div>
      </section>
      {next?.id > 0 && (
        <Quiz
          key={i}
          question="下一段輪到誰使用 CPU？"
          choices={rows.map((_, i) => "P" + (i + 1))}
          answer={"P" + next.id}
        />
      )}
      <section>
        <h3>演算法競賽 · 完整結果</h3>
        <p>同一組程序，平均等待時間越短越好。切換次數只計相鄰不同程序。</p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "策略",
                  "等待 ms",
                  "周轉 ms",
                  "回應 ms",
                  "使用率",
                  "切換",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {all.map((r, k) => (
                <tr key={k}>
                  <td>{modes[k]}</td>
                  <td>
                    {r.wt.toFixed(2)}{" "}
                    {r.wt === Math.min(...all.map((x) => x.wt)) && "★"}
                  </td>
                  <td>{r.tat.toFixed(2)}</td>
                  <td>{r.response.toFixed(2)}</td>
                  <td>{r.usage.toFixed(1)}%</td>
                  <td>{r.switches}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {all.map((r, k) => (
          <details key={k}>
            <summary>{modes[k]} · 查看完整時間軸</summary>
            <Gantt data={r.steps} t={r.t} />
            <p>
              {r.jobs
                .map((j) => "P" + j.id + " 等待 " + (j.end - j.a - j.b) + " ms")
                .join("　")}
            </p>
          </details>
        ))}
      </section>
    </main>
  );
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { error: "" };
  static getDerivedStateFromError(e: Error) {
    return { error: e.message };
  }
  render() {
    return this.state.error ? (
      <Hint>{this.state.error}</Hint>
    ) : (
      this.props.children
    );
  }
}
const presets: Record<string, string> = {
  自由操作: "",
  循序範例: "AAABBB",
  交錯範例: "ABABAB",
};
function Sync() {
  const [session, restart] = useState(0),
    [lock, toggle] = useState(false),
    [path, set] = useState(""),
    [preset, choose] = useState("");
  function load(p: string) {
    restart((v) => v + 1);
    set("");
    choose(p);
  }
  const mode = Object.keys(presets).find((x) => presets[x] === preset);
  return (
    <>
      <div className="sync-options">
        <div role="group" aria-label="同步機制">
          <b>同步機制</b>
          <Tabs
            items={["無鎖", "Mutex"]}
            value={lock ? "Mutex" : "無鎖"}
            set={(x) => {
              toggle(x === "Mutex");
              load(preset);
            }}
          />
        </div>
        <div role="group" aria-label="執行模式">
          <b>執行模式</b>
          <Tabs
            items={Object.keys(presets)}
            value={mode ?? ""}
            set={(x) => load(presets[x])}
          />
          {!mode && <strong className="active">自選順序</strong>}
        </div>
      </div>
      <SyncView key={session} {...{ path, lock, set, preset, load }} />
    </>
  );
}
function SyncView({
  path,
  lock,
  set,
  preset,
  load,
}: {
  path: string;
  lock: boolean;
  set: (x: string) => void;
  preset: string;
  load: (x: string) => void;
}) {
  const requests = preset || path;
  const fixed = replay(requests, true),
    last = fixed.at(-1)!;
  const suffix = preset
    ? ["A", "B"].map((x, k) => x.repeat(3 - last.pc[k])).join("")
    : "";
  const history = replay(requests + suffix, lock).map((h, k) =>
    !lock && k > requests.length
      ? { ...h, note: "無鎖側已完成，等待 Mutex 側補做受阻指令。" }
      : h,
  );
  const { i, bar, go } = usePlayer(history.length - 1, !!preset),
    s = history[i] ?? initial,
    done = s.pc.every((x) => x === 3);
  const actor = i ? s.pc.findIndex((p, k) => p !== history[i - 1].pc[k]) : -1;
  const reg = ".register" + actor;
  const op = s.pc[actor];
  const panel = usePaperFlight(
    i,
    op === 1 ? [".counter", reg] : op === 3 ? [reg, ".counter"] : [],
    String(s.reg[actor]),
  );
  const other = replay(
    (requests + (!lock ? suffix : "")).slice(0, i),
    !lock,
  ).at(-1)!;
  return (
    <main>
      <section ref={panel}>
        <div className="sync-controls">
          {preset ? (
            <div className="row sequence">
              <b>請求順序</b>
              {[...(preset + suffix)].map((x, k) => (
                <span
                  key={k}
                  className={k === i ? "upcoming" : k < i ? "passed" : ""}
                >
                  {k >= preset.length ? "補" : ""}
                  {x}
                </span>
              ))}
            </div>
          ) : (
            <div className="row">
              <button onClick={() => load("")}>重新操作</button>點選 A 或 B
              的下一步，自行安排指令順序。
            </div>
          )}
          {bar}
        </div>
        {done && (
          <div className="outcome" role="status">
            <b>結果 {s.counter}　</b>
            {s.counter === 1
              ? "更新遺失。兩者都讀到 0，第二次寫回的 1 覆蓋了第一次更新。"
              : lock
                ? "互斥鎖保護了整段操作，後取得鎖的執行緒讀到 1，再寫回 2。"
                : "第一條執行緒寫回 1 後，另一條才讀取，因此兩次加一都保留下來。"}
          </div>
        )}
        <header>
          <small>SHARED COUNTER</small>
          <b>
            {lock
              ? s.owner < 0
                ? "鎖可用"
                : "持鎖者 " + "AB"[s.owner]
              : "無鎖"}
          </b>
        </header>
        <div className="counter" key={i}>
          {s.counter}
        </div>
        {i > 0 && (lock || i <= requests.length) && (
          <div className="transfer" key={"step" + i}>
            {s.note.includes("LOAD")
              ? "↓　讀入暫存器 " + s.note[0]
              : s.note.includes("STORE")
                ? "↑　由 " + s.note[0] + " 寫回共享值"
                : s.note.includes("ADD")
                  ? "＋1　只修改 " + s.note[0] + " 的暫存值"
                  : "等待解鎖"}
          </div>
        )}
        <div className="threads">
          {["A", "B"].map((x, k) => (
            <article key={x} className={actor === k ? "writing" : ""}>
              {s.owner === k && (
                <KeyRound className="held" aria-label="持有鑰匙" />
              )}
              {s.waiting === k && s.owner >= 0 && (
                <Hourglass className="waiting" aria-label="等待解鎖" />
              )}
              <Figure waiting={s.waiting === k && s.owner >= 0} />
              <h3>
                Thread {x}　
                {s.waiting === k && s.owner >= 0
                  ? "等待"
                  : s.pc[k] === 3
                    ? "完成"
                    : ""}
              </h3>
              <p>
                暫存器　
                <b key={s.pc[k]} className={"register" + k}>
                  {s.reg[k] ?? "—"}
                </b>
              </p>
              <div className="row">
                {["LOAD", "ADD", "STORE"].map((op, j) => (
                  <strong key={op} className={s.pc[k] === j ? "active" : ""}>
                    {s.pc[k] > j ? "✓ " : ""}
                    {op}
                  </strong>
                ))}
              </div>
              <button
                className="primary"
                disabled={
                  !!preset || s.pc[k] === 3 || (s.waiting === k && s.owner >= 0)
                }
                onClick={() => {
                  set(path.slice(0, i) + x);
                  go(i + 1);
                }}
              >
                執行 {x} 下一步
              </button>
            </article>
          ))}
        </div>
        <Hint>{s.note}</Hint>
        <p>
          {preset
            ? "按「自由操作」即可自行選擇指令。對照回放會補做 Mutex 受阻的指令，已完成的一側維持結果。"
            : "LOAD 讀取 → ADD 加一 → STORE 寫回。回到舊步驟再操作會改寫後續歷史。播放鍵可重播已記錄的步驟。"}
        </p>
        <h3>同步對照 · 相同操作請求</h3>
        <div className="row">
          {[lock ? other : s, lock ? s : other].map((r, k) => (
            <strong key={k}>
              {k ? "Mutex" : "無鎖"}　{r.counter} · 已執行 {r.pc[0] + r.pc[1]}/6
            </strong>
          ))}
        </div>
        <p>
          持鎖期間另一方必須等待。被擋下的請求需重新執行，兩邊進度可能不同。
        </p>
        <details open>
          <summary>執行紀錄</summary>
          {history.slice(1, i + 1).map((h, k) => (
            <p key={k}>
              {k + 1}　{h.note}
            </p>
          ))}
        </details>
      </section>
      <section>
        <small>CHALLENGE</small>
        <h3>
          {done
            ? s.counter === 1
              ? "成功重現更新遺失！"
              : "兩次更新都成功寫入。"
            : "讓兩條執行緒都完成，結果卻只有 1。"}
        </h3>
        <p>提示：無鎖時，試試讓兩者先讀到相同的值。</p>
        <details>
          <summary>探索所有 20 種無鎖順序 · 點選回放</summary>
          <p>
            18 種結果為 1，2 種為 2。這是排列數量，並非真實發生機率。Mutex
            模式會在末尾補做受阻的指令。
          </p>
          <div className="row">
            {paths().map((p) => (
              <button
                key={p}
                onClick={() => {
                  set("");
                  load(p);
                  window.scrollTo({ top: 0 });
                }}
              >
                {p} → {replay(p, false).at(-1)!.counter}
              </button>
            ))}
          </div>
        </details>
      </section>
    </main>
  );
}
const anomaly = "1 2 3 4 1 2 5 1 2 3 4 5",
  base = "1 2 3 1 4 1",
  strategies = ["FIFO", "LRU", "OPT"];
function Memory() {
  const [raw, set] = useState(base),
    [n, count] = useState(3),
    [mode, choose] = useState("FIFO");
  return (
    <div className="layout">
      <aside>
        <h3>記憶體設定</h3>
        <Tabs items={strategies} value={mode} set={choose} />
        <label>
          頁框數
          <input
            type="number"
            value={n || ""}
            onChange={(e) => count(+e.target.value)}
          />
        </label>
        <label>存取序列</label>
        <textarea
          aria-label="存取序列"
          rows={4}
          value={raw}
          onChange={(e) => set(e.target.value)}
        />
        <p>用空白或逗號分隔頁碼。</p>
        <div className="row">
          <button
            onClick={() => {
              set(base);
              count(3);
            }}
          >
            基礎範例
          </button>
          <button
            onClick={() => {
              set(anomaly);
              count(3);
              choose("FIFO");
            }}
          >
            Belady 異常
          </button>
          <button
            onClick={() => set(Array.from({ length: 12 }, rand).join(" "))}
          >
            <Shuffle />
            隨機
          </button>
        </div>
        <hr />
        <p>
          FIFO 淘汰最早進入的頁面。LRU 淘汰最久沒用的頁面。OPT
          預知未來，淘汰最晚再用的頁面，作為理論基準。
        </p>
      </aside>
      <Boundary key={raw + "_" + mode + n}>
        <MemView {...{ raw, n, mode }} />
      </Boundary>
    </div>
  );
}
function MemView({ raw, n, mode }: { raw: string; n: number; mode: string }) {
  const seq = raw
    .trim()
    .split(/[\s,，]+/)
    .map((x) => (/^\d+$/.test(x) ? Number(x) : NaN));
  const { steps } = memory(seq, n, mode),
    { i, bar } = usePlayer(steps.length),
    s = steps[i - 1],
    fault = s?.faults || 0;
  const panel = usePaperFlight(
    i,
    s && !s.hit ? [".accessed", ".selected h2"] : [],
    String(s?.page),
  );
  const grid = strategies.map((m) =>
    Array.from({ length: 10 }, (_, j) => memory(seq, j + 1, m).faults),
  );
  return (
    <main>
      <section ref={panel}>
        <header>
          <small>{mode} / FRAMES</small>
          <b>
            命中 {i - fault}　缺頁 {fault}　命中率{" "}
            {i ? Math.round(((i - fault) / i) * 100) + "%" : "—"}
          </b>
        </header>
        <div className="row">
          {seq.map((x, k) => (
            <strong
              key={k}
              className={k === i ? "active" : k === i - 1 ? "accessed" : ""}
            >
              {x}
            </strong>
          ))}
        </div>
        <div className="row">
          {(s?.frames || Array(n).fill(null)).map((x, k) => (
            <article key={k} className={s?.slot === k ? "selected" : ""}>
              <small>F{k + 1}</small>
              <h2>{x ?? "—"}</h2>
              {s?.slot === k && (
                <div key={i} className="annotation">
                  {s.old !== null && (
                    <span aria-hidden="true" className="discard">
                      {s.old}
                    </span>
                  )}
                  <svg viewBox="0 0 92 58" aria-hidden="true">
                    <path d="M75 12C50 -4 1 9 5 33S90 63 87 27Q85 7 47 6" />
                  </svg>
                  <b>
                    {s.hit
                      ? "✓ 命中"
                      : s.old === null
                        ? "載入"
                        : "換出 " + s.old}
                  </b>
                </div>
              )}
              {x !== null && mode !== "OPT" && (
                <small>
                  {mode === "FIFO" ? "載入" : "使用"} #{s.stamps[k] + 1}
                </small>
              )}
            </article>
          ))}
        </div>
        {bar}
        <Hint>{s?.note || "亮色數字是下一個要存取的頁碼。"}</Hint>
        <div className="scroll">
          <table>
            <tbody>
              <tr>
                <th>存取</th>
                {steps.slice(0, i).map((x, k) => (
                  <th key={k}>{x.page}</th>
                ))}
              </tr>
              {Array.from({ length: n }, (_, j) => (
                <tr key={j}>
                  <th>F{j + 1}</th>
                  {steps.slice(0, i).map((x, k) => (
                    <td key={k} className={x.slot === j ? "mark" : ""}>
                      {x.frames[j] ?? "·"}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th>結果</th>
                {steps.slice(0, i).map((x, k) => (
                  <td key={k} style={{ color: colors[x.hit ? 2 : 4] }}>
                    {x.hit ? "中" : "缺"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      {i < steps.length && (
        <Quiz
          key={i}
          choices={["命中", "缺頁"]}
          question={"下一頁 " + seq[i] + " 會命中嗎？"}
          answer={steps[i].hit ? "命中" : "缺頁"}
        />
      )}
      <section>
        <h3>容量實驗 · 完整序列缺頁次數</h3>
        <div className="row">
          {strategies.map((m, k) => (
            <b key={m} style={{ color: colors[k] }}>
              {m} · {grid[k][n - 1]} 次
            </b>
          ))}
        </div>
        <svg
          viewBox="0 0 510 166"
          className="chart"
          role="img"
          aria-label="不同頁框數的缺頁曲線，下表列出精確數字"
        >
          {grid[0].map((_, j) => (
            <g key={j}>
              <path
                d={"M" + (30 + j * 50) + " 10v125"}
                stroke={j === n - 1 ? "#9d3e29" : "#c5bdab"}
              />
              <text x={30 + j * 50} y="156" textAnchor="middle" fill="#514839">
                {j + 1}
              </text>
            </g>
          ))}
          {grid.map((r, k) => (
            <polyline
              key={k}
              fill="none"
              stroke={colors[k]}
              strokeWidth="3"
              strokeDasharray={["", "8 4", "2 5"][k]}
              points={r
                .map(
                  (v, j) => 30 + j * 50 + "," + (135 - (120 * v) / seq.length),
                )
                .join(" ")}
            />
          ))}
        </svg>
        <div className="scroll">
          <table>
            <tbody>
              <tr>
                <th>頁框數</th>
                {grid[0].map((_, j) => (
                  <th key={j}>{j + 1}</th>
                ))}
              </tr>
              {grid.map((r, k) => (
                <tr key={k}>
                  <th>{strategies[k]}</th>
                  {r.map((v, j) => (
                    <td key={j} className={j === n - 1 ? "mark" : ""}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Hint>
          {grid[0].some((x, j) => x > grid[0][j - 1])
            ? "偵測到 Belady 異常！FIFO 增加頁框後反而缺頁更多。" +
              grid[0]
                .map((x, j) =>
                  x > grid[0][j - 1]
                    ? j +
                      " → " +
                      (j + 1) +
                      " 框，缺頁 " +
                      grid[0][j - 1] +
                      " → " +
                      x
                    : "",
                )
                .join("")
            : "目前 1–10 框未發現 FIFO 缺頁增加。可載入 Belady 異常範例。"}
        </Hint>
      </section>
    </main>
  );
}
function App() {
  const View = [Home, CPU, Sync, Memory][page];
  return (
    <div
      className="wrap"
      style={
        { "--accent": colors[page - 1] || colors[2] } as React.CSSProperties
      }
    >
      <nav>
        <a href={page ? "../" : "./"}>OS Notebook</a>
        {page ? (
          <a href="../">
            <ArrowLeft /> 返回首頁
          </a>
        ) : (
          <div className="menu">
            {icons.map((Icon, i) => (
              <a key={i} href={"./task" + (i + 1) + "/"}>
                <Icon size={17} />
                {["CPU", "同步", "記憶體"][i]}
              </a>
            ))}
          </div>
        )}
      </nav>
      {!!page && (
        <>
          <small>
            LAB 0{page}　/　{en[page - 1]}
          </small>
          <h1 className="chapter">
            <i className={"cut cut" + (page - 1)} />
            {names[page - 1]}
          </h1>
        </>
      )}
      <View />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
