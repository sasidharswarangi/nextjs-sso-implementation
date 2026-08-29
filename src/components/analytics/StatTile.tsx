import { CHART_COLORS } from "./chartTokens";

type StatTileProps = {
  label: string;
  value: string;
  deltaPct: number;
  goodDirection: "up" | "down";
};

export default function StatTile({ label, value, deltaPct, goodDirection }: StatTileProps) {
  const isUp = deltaPct >= 0;
  const isGood = isUp === (goodDirection === "up");
  const deltaColor = isGood ? CHART_COLORS.good : CHART_COLORS.critical;
  const arrow = isUp ? "▲" : "▼";

  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4">
      <p className="text-xs font-medium text-neutral-400">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs font-medium" style={{ color: deltaColor }}>
        <span aria-hidden="true">{arrow}</span>{" "}
        {Math.abs(deltaPct * 100).toFixed(1)}%{" "}
        <span className="text-neutral-500 font-normal">vs prior 14d</span>
      </p>
    </div>
  );
}
