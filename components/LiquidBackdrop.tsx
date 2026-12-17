"use client";

import { useEffect, useId, useRef } from "react";

/** Ambient "liquid water" layer. Put it inside a `relative isolate overflow-hidden` section. */
export default function LiquidBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const filterId = useId();
  const patternId = useId();

  useEffect(() => {
    const layer = ref.current;
    const host = layer?.parentElement;
    if (!layer || !host) return;

    // Stop animating while the section is off screen.
    const observer = new IntersectionObserver(([entry]) => layer.toggleAttribute("data-paused", !entry.isIntersecting));
    observer.observe(layer);

    // Spotlight only for a real mouse, and only if motion is welcome.
    const allowed = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (e: PointerEvent) => {
      if (!allowed.matches) return;
      x = e.clientX;
      y = e.clientY;
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        const box = layer.getBoundingClientRect();
        layer.style.setProperty("--spot-x", `${x - box.left}px`);
        layer.style.setProperty("--spot-y", `${y - box.top}px`);
        layer.style.setProperty("--spot-opacity", "1");
      });
    };
    const leave = () => layer.style.setProperty("--spot-opacity", "0");
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className="liquid-backdrop" aria-hidden="true">
      <span className="liquid-blob liquid-blob-1" />
      <span className="liquid-blob liquid-blob-2" />
      <span className="liquid-blob liquid-blob-3" />
      <span className="liquid-blob liquid-blob-4" />
      <svg className="liquid-caustics" preserveAspectRatio="none">
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="70" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <pattern id={patternId} width="90" height="90" patternUnits="userSpaceOnUse">
          <circle cx="45" cy="45" r="44" fill="none" stroke="#0f766e" strokeWidth="3" />
        </pattern>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} filter={`url(#${filterId})`} />
      </svg>
      <span className="liquid-spot" />
    </div>
  );
}
