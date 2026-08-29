"use client";

import { useState } from "react";
import { CHART_COLORS } from "./chartTokens";

type BarChartProps = {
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

export default function BarChart({
  labels,
  values,
  color = CHART_COLORS.slot1,
  valueFormatter = (v) => v.toLocaleString(),
}: BarChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  const plotWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const plotHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const maxValue = Math.max(...values, 1);
  const niceMax = Math.ceil(maxValue / 1000) * 1000 || maxValue * 1.1;

  const slotWidth = plotWidth / values.length;
  const barWidth = Math.min(24, slotWidth * 0.55);

  const yTicks = [0, niceMax * 0.5, niceMax];

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label="Requests per day bar chart"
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

        {values.map((value, i) => {
          const barHeight = (value / niceMax) * plotHeight;
          const x = PADDING_LEFT + i * slotWidth + (slotWidth - barWidth) / 2;
          const y = PADDING_TOP + plotHeight - barHeight;
          const isHovered = hovered === i;

          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 1)}
                rx={4}
                fill={color}
                opacity={isHovered ? 1 : 0.85}
                onPointerEnter={() => setHovered(i)}
                onPointerLeave={() => setHovered(null)}
                style={{ cursor: "pointer" }}
              />
              {i % Math.ceil(values.length / 7) === 0 && (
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
          <p className="font-semibold text-white">{valueFormatter(values[hovered])}</p>
          <p className="text-neutral-400">{labels[hovered]}</p>
        </div>
      )}
    </div>
  );
}
