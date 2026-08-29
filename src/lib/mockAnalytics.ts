function mulberry32(seed: number) {
  return function random() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type DayPoint = {
  date: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  latencyMs: number;
  cacheHitRate: number;
};

export type ModelUsage = {
  name: string;
  requests: number;
};

export type AnalyticsData = {
  days: DayPoint[];
  previousTotals: {
    requests: number;
    tokens: number;
    costUsd: number;
    avgLatencyMs: number;
    cacheHitRate: number;
  };
  models: ModelUsage[];
};

const INPUT_PRICE_PER_M = 0.15;
const OUTPUT_PRICE_PER_M = 0.6;

function buildDays(seed: number, days: number): DayPoint[] {
  const rand = mulberry32(seed);
  const today = new Date();
  const points: DayPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);

    const requests = Math.round(3200 + rand() * 2600);
    const avgTokensPerRequest = Math.round(300 + rand() * 180);
    const totalTokens = requests * avgTokensPerRequest;
    const inputTokens = Math.round(totalTokens * (0.58 + rand() * 0.08));
    const outputTokens = totalTokens - inputTokens;
    const costUsd =
      (inputTokens / 1_000_000) * INPUT_PRICE_PER_M +
      (outputTokens / 1_000_000) * OUTPUT_PRICE_PER_M;
    const latencyMs = Math.round(620 + rand() * 380);
    const cacheHitRate = 0.42 + rand() * 0.3;

    points.push({
      date: d.toISOString().slice(0, 10),
      requests,
      inputTokens,
      outputTokens,
      costUsd,
      latencyMs,
      cacheHitRate,
    });
  }

  return points;
}

function sumField(days: DayPoint[], field: keyof DayPoint): number {
  return days.reduce((acc, d) => acc + (d[field] as number), 0);
}

export function generateAnalyticsData(rangeDays = 14): AnalyticsData {
  const days = buildDays(1337, rangeDays);
  const previousDays = buildDays(7331, rangeDays);

  const previousTotals = {
    requests: sumField(previousDays, "requests"),
    tokens: sumField(previousDays, "inputTokens") + sumField(previousDays, "outputTokens"),
    costUsd: sumField(previousDays, "costUsd"),
    avgLatencyMs: sumField(previousDays, "latencyMs") / previousDays.length,
    cacheHitRate: sumField(previousDays, "cacheHitRate") / previousDays.length,
  };

  const totalRequests = sumField(days, "requests");
  const rand = mulberry32(42);
  const shares = [0.52 + rand() * 0.06, 0.3 + rand() * 0.05];
  const models: ModelUsage[] = [
    { name: "gpt-4o-mini", requests: Math.round(totalRequests * shares[0]) },
    { name: "gpt-4o", requests: Math.round(totalRequests * shares[1]) },
  ];
  models.push({
    name: "claude-3.5-sonnet",
    requests: Math.max(0, totalRequests - models[0].requests - models[1].requests),
  });

  return { days, previousTotals, models };
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return Math.round(value).toString();
}

export function formatUsd(value: number): string {
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
