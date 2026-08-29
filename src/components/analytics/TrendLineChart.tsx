"use client";

import { useRef, useState } from "react";
import { CHART_COLORS } from "./chartTokens";

type TrendLineChartProps = {
  labels: string[];
  values: number[];
  color?: string;
  valueFormatter?: (value: number) => string;
};

const WIDTH = 600;
const HEIGHT = 220;
const PADDING_LEFT = 44;
const PADDING_BOTTOM = 24;
const PADDING_TOP = 12;
const PADDING_RIGHT = 8;

export default function TrendLineChart({
  labels,
  values,
  color = CHART_COLORS.slot1,
  valueFormatter = (v) => v.toLocaleString(),
}: TrendLineChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const plotWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const plotHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const niceMax = Math.ceil(maxValue * 1.1);
  const niceMin = Math.floor(minValue * 0.9);
  const range = niceMax - niceMin || 1;

  const xFor = (i: number) => PADDING_LEFT + (i / (values.length - 1)) * plotWidth;
  const yFor = (v: number) => PADDING_TOP + plotHeight - ((v - niceMin) / range) * plotHeight;

  const pathD = values
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xFor(i)} ${yFor(v)}`)
    .join(" ");

  const yTicks = [niceMin, (niceMin + niceMax) / 2, niceMax];

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relativeX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const idx = Math.round(((relativeX - PADDING_LEFT) / plotWidth) * (values.length - 1));
    setHovered(Math.max(0, Math.min(values.length - 1, idx)));
  }

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label="Average tokens per request trend"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHovered(null)}
      >
        {yTicks.map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={PADDING_LEFT}
                x2={WIDTH - PADDING_RIGHT}
                y1={y}
                y2={y}
                stroke={CHART_COLORS.gridline}
                strokeWidth={1}
              />
              <text
                x={PADDING_LEFT - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill={CHART_COLORS.axisText}
              >
                {Math.round(tick)}
              </text>
            </g>
          );
        })}

        <path d={pathD} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {hovered !== null && (
          <line
            x1={xFor(hovered)}
            x2={xFor(hovered)}
            y1={PADDING_TOP}
            y2={PADDING_TOP + plotHeight}
            stroke={CHART_COLORS.axisText}
            strokeWidth={1}
          />
        )}

        {values.map((v, i) => (
          <circle
            key={i}
            cx={xFor(i)}
            cy={yFor(v)}
            r={hovered === i ? 4 : 0}
            fill={color}
            stroke="#0a0a0a"
            strokeWidth={2}
          />
        ))}

        {values.map((_, i) =>
          i % Math.ceil(values.length / 7) === 0 ? (
            <text
              key={i}
              x={xFor(i)}
              y={HEIGHT - PADDING_BOTTOM + 14}
              textAnchor="middle"
              fontSize="9"
              fill={CHART_COLORS.axisText}
            >
              {labels[i]}
            </text>
          ) : null
        )}
      </svg>

      {hovered !== null && (
        <div
          className="pointer-events-none absolute rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs shadow-lg"
          style={{
            left: `${(xFor(hovered) / WIDTH) * 100}%`,
            top: 0,
            transform: "translate(-50%, -110%)",
          }}
        >
          <p className="font-semibold text-white">{valueFormatter(values[hovered])}</p>
          <p className="text-neutral-400">{labels[hovered]}</p>
        </div>
      )}
    </div>
  );
}
