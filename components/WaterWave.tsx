const tones = {
  light: "#f8fafc",
  tint: "#e9f7fc",
  ink: "#0b132b",
} as const;

/** Animated wave that hands one section's colour over to the next. */
export default function WaterWave({ from, to }: { from: keyof typeof tones; to: keyof typeof tones }) {
  // One 720-unit period repeated four times, so sliding by half loops seamlessly.
  const wave = "M0 30" + " q180 -28 360 0 t360 0".repeat(4) + " V60 H0 Z";
  return (
    <div className="water-wave-divider" style={{ background: tones[from], color: tones[to] }} aria-hidden="true">
      <svg viewBox="0 0 2880 60" preserveAspectRatio="none">
        <path d={wave} fill="currentColor" />
      </svg>
    </div>
  );
}
