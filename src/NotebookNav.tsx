import { useEffect, useRef } from "react";
import "./navigation.css";

const labels = ["返回首頁", "CPU", "同步", "記憶體"];
function Drawing({ index }: { index: number }) {
  return (
    <svg className="ink-icon" aria-hidden="true" viewBox="0 0 32 32">
      {index === 0 && (
        <path d="M4 12Q19 21 24 16C33 7 20 4 18 15S30 27 29 13M5 20L3 11L13 9" />
      )}
      {index === 1 && (
        <g className="spark">
          <path d="M14 3L17 29M4 14L29 18M7 25L25 6M6 6L25 26M11 4L20 28M3 20L29 12" />
        </g>
      )}
      {index === 2 && (
        <g className="watch">
          <path d="M9 4C2 5 0 27 8 28C16 27 17 4 9 4ZM21 3C15 4 18 29 26 27C33 25 28 2 21 3Z" />
          <g className="pupils" fill="currentColor" stroke="none">
            <ellipse cx="8.6" cy="16" rx="3" ry="4.5" />
            <ellipse cx="23.4" cy="15" rx="3" ry="4.5" />
          </g>
        </g>
      )}
      {index === 3 &&
        [-1, 1, 0].map((k) => (
          <g key={k} className={"sheet sheet" + (k + 1)}>
            <path fill="#f5edda" d="M9 5L24 4L25 27L9 28Z" />
            <path
              strokeWidth="1.5"
              d="M12 10L21 9M12 14L21 13M12 18L21 17M13 22L18 21"
            />
          </g>
        ))}
    </svg>
  );
}

function scatter(link: HTMLAnchorElement) {
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    link.querySelector(".flutter")
  )
    return;
  const icon = link.querySelector("svg")!;
  const rect = icon.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "flutter";
  layer.setAttribute("aria-hidden", "true");
  link.append(layer);
  for (let k = 0; k < 14; k++) {
    const slip = document.createElement("i");
    layer.append(slip);
    const vx = (Math.random() - 0.5) * 250,
      vy = -80 - Math.random() * 220;
    const frames = Array.from({ length: 32 }, (_, n) => {
      const t = n / 31;
      return {
        transform:
          "translate(" +
          (rect.left + 6 + vx * t + 10 * Math.sin(8 * t + k) * t) +
          "px," +
          (rect.top + 8 + vy * t + 500 * t * t) +
          "px) rotate(" +
          vx * 5 * t +
          "deg) scaleX(" +
          Math.cos(11 * t) +
          ")",
        opacity: Math.min(1, 4 * (1 - t)),
      };
    });
    slip.animate(frames, {
      duration: 820 + Math.random() * 390,
      delay: k * 10,
      fill: "both",
    });
  }
  setTimeout(() => layer.remove(), 1400);
}
export function NotebookNav({ page }: { page: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const eyes = ref.current!.querySelector<SVGGElement>(".pupils")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function follow(e: PointerEvent) {
      if (reduced.matches || e.pointerType === "touch") return;
      const r = eyes.ownerSVGElement!.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height / 2,
        d = Math.max(15, Math.hypot(x, y));
      eyes.setAttribute(
        "transform",
        "translate(" + (2 * x) / d + " " + (4 * y) / d + ")",
      );
    }
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, []);
  const base = page ? "../" : "./";
  return (
    <nav ref={ref} aria-label="實驗導覽">
      <a href={base}>OS Notebook</a>
      <div className="menu">
        {labels.map((label, i) =>
          !i && !page ? null : (
            <a
              key={i}
              href={base + (i ? "task" + i + "/" : "")}
              aria-current={page === i ? "page" : undefined}
              onPointerEnter={(e) => {
                if (i === 3 && e.pointerType === "mouse")
                  scatter(e.currentTarget);
              }}
              onFocus={(e) => {
                if (i === 3 && e.currentTarget.matches(":focus-visible"))
                  scatter(e.currentTarget);
              }}
            >
              <Drawing index={i} />
              {label}
            </a>
          ),
        )}
      </div>
    </nav>
  );
}
