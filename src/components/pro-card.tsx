import type { ProListing } from "@/lib/marketplace-data";
import { formatRate, gameById } from "@/lib/marketplace-data";

export default function ProCard({
  pro,
  onOpen,
}: {
  pro: ProListing;
  onOpen: (pro: ProListing) => void;
}) {
  const game = gameById(pro.game);
  return (
    <button
      type="button"
      onClick={() => onOpen(pro)}
      className="group flex w-full cursor-pointer flex-col rounded-2xl p-5 text-left card-shadow hover:card-shadow-hover transition-shadow duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      style={{ background: "var(--color-card)" }}
    >
      <div className="flex items-center justify-between">
        <span
          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
          style={{ backgroundColor: `${game.accent}12`, color: game.accent }}
        >
          {game.shortName}
        </span>
        <span className="flex items-center gap-1 text-[13px] font-semibold text-muted-foreground">
          <StarIcon />
          {pro.rating.toFixed(1)}
          <span className="text-[11px] font-normal">({pro.reviewsCount})</span>
        </span>
      </div>

      <div className="mt-3">
        <p className="text-[15px] font-bold text-foreground leading-snug">{pro.displayName}</p>
        <p className="text-[13px] text-muted-foreground">@{pro.handle}</p>
      </div>

      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground line-clamp-2">
        {pro.headline}
      </p>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[15px] font-bold text-primary">{formatRate(pro)}</span>
        <span className="text-[12px] text-muted-foreground">{pro.contractsCompleted} contracts</span>
      </div>

      <div className="ios-divider mt-3" />

      <div className="mt-3 flex items-center justify-between text-[12px] text-muted-foreground">
        <span>{pro.rank}</span>
        <span className="flex items-center gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-50">
            <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
          </svg>
          {pro.availableFrom && pro.availableTo
            ? `${formatTime(pro.availableFrom)}–${formatTime(pro.availableTo)}`
            : "Anytime"}
        </span>
      </div>
    </button>
  );
}

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")}${ampm}`;
}

function StarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B" stroke="none">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/>
    </svg>
  );
}
