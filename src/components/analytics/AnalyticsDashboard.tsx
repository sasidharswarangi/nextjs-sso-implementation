"use client";

import StatTile from "./StatTile";
import BarChart from "./BarChart";
import StackedBarChart from "./StackedBarChart";
import TrendLineChart from "./TrendLineChart";
import ModelBreakdown from "./ModelBreakdown";
import { CHART_COLORS } from "./chartTokens";
import {
  type AnalyticsData,
  formatCompactNumber,
  formatPercent,
  formatShortDate,
  formatUsd,
} from "@/lib/mockAnalytics";

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-5">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      {subtitle && <p className="mb-3 text-xs text-neutral-500">{subtitle}</p>}
      <div className={subtitle ? "" : "mt-3"}>{children}</div>
    </div>
  );
}

export default function AnalyticsDashboard({ data }: { data: AnalyticsData }) {
  const { days, previousTotals, models } = data;

  const totalRequests = days.reduce((acc, d) => acc + d.requests, 0);
  const totalInputTokens = days.reduce((acc, d) => acc + d.inputTokens, 0);
  const totalOutputTokens = days.reduce((acc, d) => acc + d.outputTokens, 0);
  const totalTokens = totalInputTokens + totalOutputTokens;
  const totalCost = days.reduce((acc, d) => acc + d.costUsd, 0);
  const avgLatency = days.reduce((acc, d) => acc + d.latencyMs, 0) / days.length;
  const avgCacheHitRate = days.reduce((acc, d) => acc + d.cacheHitRate, 0) / days.length;
  const avgTokensPerRequest = totalTokens / totalRequests;

  const delta = (current: number, previous: number) => (previous ? (current - previous) / previous : 0);

  const labels = days.map((d) => formatShortDate(d.date));

  return (
    <div className="w-full max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">LLM usage &amp; efficiency</h2>
          <p className="text-sm text-neutral-500">Last 14 days · sample data</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        <StatTile
          label="Total requests"
          value={formatCompactNumber(totalRequests)}
          deltaPct={delta(totalRequests, previousTotals.requests)}
          goodDirection="up"
        />
        <StatTile
          label="Total tokens"
          value={formatCompactNumber(totalTokens)}
          deltaPct={delta(totalTokens, previousTotals.tokens)}
          goodDirection="up"
        />
        <StatTile
          label="Est. cost"
          value={formatUsd(totalCost)}
          deltaPct={delta(totalCost, previousTotals.costUsd)}
          goodDirection="down"
        />
        <StatTile
          label="Avg latency"
          value={`${Math.round(avgLatency)}ms`}
          deltaPct={delta(avgLatency, previousTotals.avgLatencyMs)}
          goodDirection="down"
        />
        <StatTile
          label="Cache hit rate"
          value={formatPercent(avgCacheHitRate)}
          deltaPct={delta(avgCacheHitRate, previousTotals.cacheHitRate)}
          goodDirection="up"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Requests per day">
          <BarChart labels={labels} values={days.map((d) => d.requests)} color={CHART_COLORS.slot1} />
        </ChartCard>

        <ChartCard title="Token usage per day">
          <StackedBarChart
            labels={labels}
            series={[
              { name: "Input tokens", values: days.map((d) => d.inputTokens), color: CHART_COLORS.slot1 },
              { name: "Output tokens", values: days.map((d) => d.outputTokens), color: CHART_COLORS.slot2 },
            ]}
            valueFormatter={formatCompactNumber}
          />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Tokens per request" subtitle="Efficiency trend — lower is more efficient">
          <TrendLineChart
            labels={labels}
            values={days.map((d) => Math.round((d.inputTokens + d.outputTokens) / d.requests))}
            color={CHART_COLORS.slot1}
          />
          <p className="mt-2 text-xs text-neutral-500">
            14-day average: <span className="text-neutral-300">{Math.round(avgTokensPerRequest)} tokens/request</span>
          </p>
        </ChartCard>

        <ChartCard title="Requests by model" subtitle="Share of total requests, last 14 days">
          <ModelBreakdown models={models} />
        </ChartCard>
      </div>
    </div>
  );
}
