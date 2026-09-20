export type GameId = "bgmi" | "pubgm" | "cs2" | "valorant";

export interface Game {
  id: GameId;
  name: string;
  shortName: string;
  accent: string;
  servers: string[];
  restrictedTo?: string;
}

export interface ProListing {
  id: string;
  handle: string;
  displayName: string;
  game: GameId;
  region: string;
  country: string;
  hourlyRate: number;
  currency: string;
  rating: number;
  reviewsCount: number;
  contractsCompleted: number;
  rank: string;
  kd: number;
  winRate: number;
  headline: string;
  languages: string[];
  responseMinutes: number;
  availableFrom: string | null;
  availableTo: string | null;
}

export const GAMES: Game[] = [
  {
    id: "bgmi",
    name: "Battlegrounds Mobile India",
    shortName: "BGMI",
    accent: "#f59e0b",
    servers: ["India"],
    restrictedTo: "IN",
  },
  {
    id: "pubgm",
    name: "PUBG Mobile Global",
    shortName: "PUBGM",
    accent: "#38bdf8",
    servers: ["Asia", "EU", "NA", "SEA"],
  },
  {
    id: "cs2",
    name: "Counter-Strike 2",
    shortName: "CS2",
    accent: "#fb923c",
    servers: ["EU West", "EU East", "NA", "SA", "Asia"],
  },
  {
    id: "valorant",
    name: "Valorant",
    shortName: "VAL",
    accent: "#fb7185",
    servers: ["EU", "NA", "AP", "KR", "LATAM", "BR"],
  },
];

export const REGIONS = [
  { code: "IN", label: "India" },
  { code: "US", label: "United States" },
  { code: "GB", label: "United Kingdom" },
  { code: "DE", label: "Germany" },
  { code: "BR", label: "Brazil" },
  { code: "JP", label: "Japan" },
  { code: "SG", label: "Singapore" },
];

export const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "INR", symbol: "₹" },
  { code: "BRL", symbol: "R$" },
  { code: "JPY", symbol: "¥" },
];

export function gameById(id: GameId): Game {
  return GAMES.find((g) => g.id === id) ?? GAMES[0];
}

export function currencySymbol(code: string): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? "$";
}

export function formatRate(listing: ProListing): string {
  return `${currencySymbol(listing.currency)}${listing.hourlyRate}/hr`;
}
