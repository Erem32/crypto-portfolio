import { useId } from "react";

/** Tiny 7-day price chart, green when the week ended higher. */
function Sparkline({ data, width = 96, height = 32 }) {
  const gradientId = useId();
  if (!Array.isArray(data) || data.length < 2) {
    return <span className="text-xs text-fg-subtle">—</span>;
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const rising = data[data.length - 1] >= data[0];
  const color = rising ? "var(--color-gain)" : "var(--color-loss)";

  const points = data.map((value, i) => [
    (i / (data.length - 1)) * width,
    height - 2 - ((value - min) / range) * (height - 4),
  ]);
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  const area = `${line}L${width},${height}L0,${height}Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
      className="block"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export default Sparkline;
