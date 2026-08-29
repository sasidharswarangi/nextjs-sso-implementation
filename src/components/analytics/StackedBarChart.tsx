"use client";

import { useState } from "react";
import { CHART_COLORS } from "./chartTokens";

type Series = {
  name: string;
  values: number[];
  color: string;
};

type StackedBarChartProps = {
  labels: string[];
  series: Series[];
  valueFormatter?: (value: number) => string;
};

const WIDTH = 600;
const HEIGHT = 220;
const PADDING_LEFT = 44;
const PADDING_BOTTOM = 24;
const PADDING_TOP = 12;
const PADDING_RIGHT = 8;
const SEGMENT_GAP = 2;

export default function StackedBarChart({
  labels,
  series,
  valueFormatter = (v) => v.toLocaleString(),
}: StackedBarChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  const plotWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const plotHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM;

  const totals = labels.map((_, i) => series.reduce((acc, s) => acc + s.values[i], 0));
  const maxTotal = Math.max(...totals, 1);
  const niceMax = Math.ceil(maxTotal / 10000) * 10000 || maxTotal * 1.1;

  const slotWidth = plotWidth / labels.length;
  const barWidth = Math.min(24, slotWidth * 0.55);
  const yTicks = [0, niceMax * 0.5, niceMax];

  return (
    <div className="relative">
      <div className="mb-2 flex items-center gap-4">
        {series.map((s) => (
          <div key={s.name} className="flex items-center gap-1.5 text-xs text-neutral-400">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: s.color }}
              aria-hidden="true"
            />
            {s.name}
          </div>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label="Token usage per day, input vs output"
      >
        {yTicks.map((tick) => {
          const y = PADDING_TOP + plotHeight - (tick / niceMax) * plotHeight;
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
                {tick >= 1000 ? `${(tick / 1000).toFixed(0)}k` : tick.toFixed(0)}
              </text>
            </g>
          );
        })}

        {labels.map((_, i) => {
          const x = PADDING_LEFT + i * slotWidth + (slotWidth - barWidth) / 2;
          const isHovered = hovered === i;
          let cursorY = PADDING_TOP + plotHeight;

          return (
            <g key={i}>
              {series.map((s) => {
                const segHeight = (s.values[i] / niceMax) * plotHeight;
                const drawHeight = Math.max(segHeight - SEGMENT_GAP, 0);
                cursorY -= segHeight;
                const y = cursorY + SEGMENT_GAP / 2;
                return (
                  <rect
                    key={s.name}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={drawHeight}
                    rx={2}
                    fill={s.color}
                    opacity={isHovered ? 1 : 0.85}
                  />
                );
              })}
              <rect
                x={x}
                y={PADDING_TOP}
                width={barWidth}
                height={plotHeight}
                fill="transparent"
                onPointerEnter={() => setHovered(i)}
                onPointerLeave={() => setHovered(null)}
                style={{ cursor: "pointer" }}
              />
              {i % Math.ceil(labels.length / 7) === 0 && (
                <text
                  x={x + barWidth / 2}
                  y={HEIGHT - PADDING_BOTTOM + 14}
                  textAnchor="middle"
                  fontSize="9"
                  fill={CHART_COLORS.axisText}
                >
                  {labels[i]}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hovered !== null && (
        <div
          className="pointer-events-none absolute rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs shadow-lg"
          style={{
            left: `${((PADDING_LEFT + hovered * slotWidth + slotWidth / 2) / WIDTH) * 100}%`,
            top: 0,
            transform: "translate(-50%, -110%)",
          }}
        >
          <p className="text-neutral-400 mb-1">{labels[hovered]}</p>
          {series.map((s) => (
            <p key={s.name} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: s.color }}
                aria-hidden="true"
              />
              <span className="font-semibold text-white">
                {valueFormatter(s.values[hovered])}
              </span>
              <span className="text-neutral-400">{s.name}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
