import { CHART_COLORS } from "./chartTokens";
import type { ModelUsage } from "@/lib/mockAnalytics";

const SLOT_COLORS = [CHART_COLORS.slot1, CHART_COLORS.slot2, CHART_COLORS.slot3];

export default function ModelBreakdown({ models }: { models: ModelUsage[] }) {
  const sorted = [...models].sort((a, b) => b.requests - a.requests);
  const total = sorted.reduce((acc, m) => acc + m.requests, 0) || 1;
  const maxRequests = sorted[0]?.requests || 1;

  return (
    <div className="flex flex-col gap-3">
      {sorted.map((model, i) => {
        const widthPct = (model.requests / maxRequests) * 100;
        const sharePct = (model.requests / total) * 100;
        return (
          <div key={model.name}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-neutral-300">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: SLOT_COLORS[i % SLOT_COLORS.length] }}
                  aria-hidden="true"
                />
                {model.name}
              </span>
              <span className="text-neutral-400">
                {model.requests.toLocaleString()}{" "}
                <span className="text-neutral-500">({sharePct.toFixed(0)}%)</span>
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-neutral-900">
              <div
                className="h-3 rounded-full"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: SLOT_COLORS[i % SLOT_COLORS.length],
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
