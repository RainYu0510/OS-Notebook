import { useLayoutEffect, useRef } from "react";

// Measure real slots after layout so the same path works when cards wrap.
export function usePaperFlight(step: number, route: string[], label: string) {
  const panel = useRef<HTMLElement>(null);
  const previous = useRef(0);
  useLayoutEffect(() => {
    const forward = step === previous.current + 1;
    previous.current = step;
    const root = panel.current;
    if (
      !forward ||
      !root ||
      route.length < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const origin = root.getBoundingClientRect();
    const points = route.map((selector) =>
      root.querySelector(selector)?.getBoundingClientRect(),
    );
    if (points.some((p) => !p)) return;
    const slip = document.createElement("span");
    slip.className = "moving-slip";
    slip.setAttribute("aria-hidden", "true");
    slip.textContent = label;
    root.append(slip);
    const frames = points.map((p, k) => ({
      left: p!.left + p!.width / 2 - origin.left + "px",
      top: p!.top + p!.height / 2 - origin.top + "px",
      transform: "translate(-50%,-50%) rotate(" + (k % 2 ? 7 : -7) + "deg)",
      opacity: k === points.length - 1 ? 0.15 : 1,
    }));
    const animation = slip.animate(frames, {
      duration: 540,
      easing: "ease-in-out",
    });
    animation.onfinish = () => slip.remove();
    return () => {
      animation.cancel();
      slip.remove();
    };
  }, [step]);
  return panel;
}
