import type { GameId } from "@/lib/marketplace-data";
import { GAMES, REGIONS } from "@/lib/marketplace-data";

export interface FilterState {
  game: GameId | "all";
  region: string;
  maxRate: number;
  minRating: number;
  minContracts: number;
  sort: "rating" | "priceAsc" | "priceDesc" | "contracts";
}

export const DEFAULT_FILTERS: FilterState = {
  game: "all",
  region: "any",
  maxRate: 5000,
  minRating: 0,
  minContracts: 0,
  sort: "rating",
};

export default function Filters({
  value,
  onChange,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
}) {
  const set = (patch: Partial<FilterState>) => onChange({ ...value, ...patch });

  return (
    <div className="flex flex-col gap-4">
      <div
        className="flex flex-wrap gap-1.5 rounded-xl p-1"
        role="radiogroup"
        aria-label="Filter by game"
        style={{ background: "var(--color-muted)" }}
      >
        <GameChip
          active={value.game === "all"}
          onClick={() => set({ game: "all" })}
          label="All"
        />
        {GAMES.map((g) => (
          <GameChip
            key={g.id}
            active={value.game === g.id}
            onClick={() => set({ game: g.id })}
            label={g.shortName}
            accent={g.accent}
          />
        ))}
      </div>

      <div className="rounded-xl border border-border overflow-hidden" style={{ background: "var(--color-card)" }}>
        <div className="grid grid-cols-2 gap-px" style={{ background: "var(--color-border)" }}>
          <FilterField label="Region">
            <select
              className="ios-input border-0 bg-transparent rounded-none"
              value={value.region}
              onChange={(e) => set({ region: e.target.value })}
            >
              <option value="any">All regions</option>
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code}>{r.label}</option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Sort by">
            <select
              className="ios-input border-0 bg-transparent rounded-none"
              value={value.sort}
              onChange={(e) => set({ sort: e.target.value as FilterState["sort"] })}
            >
              <option value="rating">Top rated</option>
              <option value="priceAsc">Price ↑</option>
              <option value="priceDesc">Price ↓</option>
              <option value="contracts">Most contracts</option>
            </select>
          </FilterField>
        </div>
      </div>

      <div className="rounded-xl border border-border p-4" style={{ background: "var(--color-card)" }}>
        <div className="space-y-3">
          <RangeField
            label="Max hourly rate"
            min={100}
            max={5000}
            step={100}
            value={value.maxRate}
            onChange={(v) => set({ maxRate: v })}
            format={(v) => `Up to ${v}/hr`}
          />
          <RangeField
            label="Minimum rating"
            min={0}
            max={5}
            step={0.5}
            value={value.minRating}
            onChange={(v) => set({ minRating: v })}
            format={(v) => (v === 0 ? "Any rating" : `${v}★ and up`)}
          />
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-muted-foreground">Min contracts</span>
              <span className="text-[12px] font-semibold text-primary">{value.minContracts}</span>
            </div>
            <input
              type="range"
              min={0}
              max={200}
              step={10}
              value={value.minContracts}
              onChange={(e) => set({ minContracts: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full mt-1 accent-primary"
              aria-valuetext={`${value.minContracts} contracts`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function GameChip({
  active,
  onClick,
  label,
  accent,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  accent?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className="relative rounded-lg px-4 py-2 text-[13px] font-semibold transition-all ios-pressable cursor-pointer"
      style={{
        color: active ? "#FFFFFF" : "var(--color-muted-foreground)",
        background: active ? (accent ?? "#10B981") : "transparent",
      }}
    >
      {label}
    </button>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 p-3">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function RangeField({
  label,
  min,
  max,
  step,
  value,
  onChange,
  format,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
        <span className="text-[12px] font-semibold text-primary">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-1 accent-primary"
        aria-valuetext={format(value)}
      />
    </div>
  );
}
