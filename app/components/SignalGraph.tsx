"use client";

import * as React from "react";

export type SignalPoint = {
  label: string;
  value: number; // 0..1000
};

export default function SignalGraph({
  points,
  max = 1000,
  height = 220,
}: {
  points: SignalPoint[];
  max?: number;
  height?: number;
}) {
  const w = 900; // internal SVG width (scales responsively)
  const h = height;
  const padL = 56;
  const padR = 24;
  const padT = 18;
  const padB = 46;

  const safePoints = React.useMemo(() => {
    const cleaned = (points ?? []).map((p) => ({
      label: String(p.label),
      value: clamp(Number(p.value) || 0, 0, max),
    }));
    return cleaned.length ? cleaned : [{ label: "0–3 months", value: 0 }];
  }, [points, max]);

  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const xs = (i: number) => {
    if (safePoints.length === 1) return padL + innerW / 2;
    return padL + (innerW * i) / (safePoints.length - 1);
  };

  const ys = (v: number) => padT + innerH * (1 - v / max);

  const polyline = safePoints
    .map((p, i) => `${xs(i)},${ys(p.value)}`)
    .join(" ");

  return (
    <div className="w-full rounded-3xl bg-white/5 ring-1 ring-white/10 p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-zinc-100">Signal History</div>
        <div className="text-xs text-zinc-400">Max {max}</div>
      </div>

      <div className="mt-3 w-full">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
          {/* grid + y labels */}
          {[0, 200, 400, 600, 800, 1000].map((tick) => {
            const y = ys(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  x2={w - padR}
                  y1={y}
                  y2={y}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="rgba(255,255,255,0.35)"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* axis baseline */}
          <line
            x1={padL}
            x2={w - padR}
            y1={padT + innerH}
            y2={padT + innerH}
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />

          {/* line */}
          <polyline
            points={polyline}
            fill="none"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* dots */}
          {safePoints.map((p, i) => (
            <g key={p.label + i}>
              <circle
                cx={xs(i)}
                cy={ys(p.value)}
                r={7}
                fill="rgba(0,0,0,0.75)"
                stroke="rgba(255,255,255,0.95)"
                strokeWidth="3"
              />
              <text
                x={xs(i)}
                y={padT + innerH + 26}
                textAnchor="middle"
                fontSize="12"
                fill="rgba(255,255,255,0.6)"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="mt-1 text-xs text-zinc-400">
        Signals build over time. No single action dramatically changes your score.
      </div>
    </div>
  );
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
