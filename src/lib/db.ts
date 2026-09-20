import { supabase } from "./supabase";
import type { GameId } from "./marketplace-data";
import { GAMES } from "./marketplace-data";

// ============================================
// Types
// ============================================

export interface DbProfile {
  id: string;
  display_name: string;
  handle: string;
  avatar_url: string | null;
  country: string;
  headline: string | null;
  role: string;
  is_active: boolean;
  permanently_banned: boolean;
  created_at: string;
}

export interface DbProProfile {
  id: string;
  profile_id: string;
  game_id: GameId;
  in_game_name: string;
  rank: string;
  kd: number;
  win_rate: number;
  hourly_rate: number;
  currency: string;
  response_minutes: number;
  contracts_completed: number;
  rating: number;
  reviews_count: number;
  is_online: boolean;
  payout_method: string | null;
  available_from: string | null;
  available_to: string | null;
  created_at: string;
  profiles: DbProfile;
}

export interface ProListingRow {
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
  responseMinutes: number;
}

export interface BookingRow {
  id: string;
  client_id: string;
  status: string;
  hours: number;
  rate_at_booking: number;
  total: number;
  currency: string;
  scheduled_at: string | null;
  notes: string | null;
  cancelled_by: string | null;
  cancel_reason: string | null;
  completed_at: string | null;
  created_at: string;
  client: { display_name: string; handle: string; avatar_url: string | null } | null;
  pro: {
    id: string;
    game_id: GameId;
    rank: string;
    hourly_rate: number;
    currency: string;
    profiles: { display_name: string; handle: string; avatar_url: string | null } | null;
  } | null;
}

export interface ReviewRow {
  id: string;
  booking_id: string;
  reviewer_id: string;
  target_user_id: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer: { display_name: string; handle: string } | null;
  booking: { hours: number; total: number; game_id?: GameId } | null;
}

export interface ReportRow {
  id: string;
  reporter_id: string;
  reported_id: string;
  category: string;
  title: string;
  description: string;
  proof_urls: string[];
  status: string;
  admin_notes: string | null;
  created_at: string;
  reported: { display_name: string; handle: string } | null;
}

export interface AppealRow {
  id: string;
  user_id: string;
  report_id: string | null;
  termination_reason: string | null;
  explanation: string;
  proof_urls: string[];
  status: string;
  admin_notes: string | null;
  created_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
}

// ============================================
// Helpers
// ============================================

function gameServers(gameId: GameId): string[] {
  return GAMES.find((g) => g.id === gameId)?.servers ?? [];
}

// ============================================
// Marketplace
// ============================================

export async function fetchPros(): Promise<ProListingRow[]> {
  const { data, error } = await supabase
    .from("pro_profiles")
    .select("*, profiles(display_name, handle, country, headline, is_active)")
    .eq("profiles.is_active", true)
    .order("rating", { ascending: false });

  if (error) {
    console.error("Failed to fetch pros:", error);
    return [];
  }

  return ((data as DbProProfile[] | null) ?? []).map((row) => ({
    id: row.id,
    handle: row.profiles.handle,
    displayName: row.profiles.display_name,
    game: row.game_id,
    region: gameServers(row.game_id)[0] ?? "Global",
    country: row.profiles.country,
    hourlyRate: row.hourly_rate,
    currency: row.currency,
    rating: row.rating,
    reviewsCount: row.reviews_count,
    contractsCompleted: row.contracts_completed,
    rank: row.rank,
    kd: row.kd,
    winRate: row.win_rate,
    headline: row.profiles.headline ?? "",
    responseMinutes: row.response_minutes,
    availableFrom: row.available_from ?? null,
    availableTo: row.available_to ?? null,
  }));
}

// ============================================
// Pro Profile
// ============================================

export async function createProProfile(profileId: string, data: {
  game_id: GameId;
  in_game_name: string;
  rank: string;
  kd?: number;
  win_rate?: number;
  hourly_rate: number;
  currency: string;
  payout_method?: string;
  available_from?: string;
  available_to?: string;
}) {
  const { error } = await supabase.from("pro_profiles").insert({
    profile_id: profileId,
    game_id: data.game_id,
    in_game_name: data.in_game_name,
    rank: data.rank,
    kd: data.kd ?? 0,
    win_rate: data.win_rate ?? 0,
    hourly_rate: data.hourly_rate,
    currency: data.currency,
    payout_method: data.payout_method ?? null,
    available_from: data.available_from ?? null,
    available_to: data.available_to ?? null,
  });

  if (error) throw error;
}

// ============================================
// Pro Listings (multiple per user)
// ============================================

export async function fetchProListings(userId: string): Promise<DbProProfile[]> {
  const { data, error } = await supabase
    .from("pro_profiles")
    .select("*")
    .eq("profile_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch pro listings:", error);
    return [];
  }
  return (data as DbProProfile[]) ?? [];
}

export async function updateProProfile(listingId: string, updates: {
  in_game_name?: string;
  rank?: string;
  kd?: number;
  win_rate?: number;
  hourly_rate?: number;
  currency?: string;
  payout_method?: string | null;
  is_online?: boolean;
  available_from?: string | null;
  available_to?: string | null;
}) {
  const { error } = await supabase
    .from("pro_profiles")
    .update(updates)
    .eq("id", listingId);
  if (error) throw error;
}

export async function deleteProProfile(listingId: string) {
  const { error } = await supabase
    .from("pro_profiles")
    .delete()
    .eq("id", listingId);
  if (error) throw error;
}

// ============================================
// Bookings
// ============================================

export async function createBooking(clientId: string, proId: string, data: {
  hours: number;
  rate_at_booking: number;
  total: number;
  currency: string;
  scheduled_at?: string;
  notes?: string;
}) {
  const { error } = await supabase.from("bookings").insert({
    client_id: clientId,
    pro_id: proId,
    hours: data.hours,
    rate_at_booking: data.rate_at_booking,
    total: data.total,
    currency: data.currency,
    scheduled_at: data.scheduled_at ?? null,
    notes: data.notes ?? null,
  });

  if (error) throw error;
}

export async function fetchBookings(userId: string, role: "client" | "pro"): Promise<BookingRow[]> {
  let query = supabase
    .from("bookings")
    .select(`
      *,
      client:profiles!bookings_client_id_fkey(display_name, handle, avatar_url),
      pro:pro_profiles(id, game_id, rank, hourly_rate, currency, profiles(display_name, handle, avatar_url))
    `)
    .order("created_at", { ascending: false });

  if (role === "client") {
    query = query.eq("client_id", userId);
  } else {
    query = query.eq("pro.profiles.id", userId);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Failed to fetch bookings:", error);
    return [];
  }
  return (data as BookingRow[]) ?? [];
}

export async function transitionBooking(
  bookingId: string,
  newStatus: "accepted" | "completed" | "cancelled",
  userId: string,
  reason?: string
) {
  const { error } = await supabase.rpc("transition_booking", {
    p_booking_id: bookingId,
    p_new_status: newStatus,
    p_reason: reason ?? null,
    p_user_id: userId,
  });
  if (error) throw error;
}

// ============================================
// Requests (bookings filtered by status)
// ============================================

export async function fetchIncomingRequests(proUserId: string): Promise<BookingRow[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      client:profiles!bookings_client_id_fkey(display_name, handle, avatar_url),
      pro:pro_profiles(id, game_id, rank, hourly_rate, currency, profiles(display_name, handle, avatar_url))
    `)
    .eq("pro.profiles.id", proUserId)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch incoming requests:", error);
    return [];
  }
  return (data as BookingRow[]) ?? [];
}

export async function fetchSentRequests(clientUserId: string): Promise<BookingRow[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      client:profiles!bookings_client_id_fkey(display_name, handle, avatar_url),
      pro:pro_profiles(id, game_id, rank, hourly_rate, currency, profiles(display_name, handle, avatar_url))
    `)
    .eq("client_id", clientUserId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch sent requests:", error);
    return [];
  }
  return (data as BookingRow[]) ?? [];
}

// ============================================
// Reviews
// ============================================

export async function fetchReviews(userId: string): Promise<ReviewRow[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select(`
      *,
      reviewer:profiles(display_name, handle),
      booking:bookings(hours, total)
    `)
    .eq("reviewer_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch reviews:", error);
    return [];
  }
  return (data as ReviewRow[]) ?? [];
}

export async function fetchReviewsForUser(userId: string): Promise<ReviewRow[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select(`
      *,
      reviewer:profiles(display_name, handle),
      booking:bookings(hours, total)
    `)
    .eq("target_user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch reviews:", error);
    return [];
  }
  return (data as ReviewRow[]) ?? [];
}

export async function createReview(
  bookingId: string,
  reviewerId: string,
  targetUserId: string,
  rating: number,
  comment?: string
) {
  const { error } = await supabase.from("reviews").insert({
    booking_id: bookingId,
    reviewer_id: reviewerId,
    target_user_id: targetUserId,
    rating,
    comment: comment ?? null,
  });
  if (error) throw error;
}

// ============================================
// Reports
// ============================================

export async function fetchReports(userId: string): Promise<ReportRow[]> {
  const { data, error } = await supabase
    .from("reports")
    .select(`
      *,
      reported:profiles(display_name, handle)
    `)
    .eq("reporter_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch reports:", error);
    return [];
  }
  return (data as ReportRow[]) ?? [];
}

export async function createReport(data: {
  reported_id: string;
  category: string;
  title: string;
  description: string;
  proof_urls?: string[];
}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    reported_id: data.reported_id,
    category: data.category,
    title: data.title,
    description: data.description,
    proof_urls: data.proof_urls ?? [],
  });
  if (error) throw error;
}

// ============================================
// Appeals
// ============================================

export async function fetchAppeals(userId: string): Promise<AppealRow[]> {
  const { data, error } = await supabase
    .from("appeals")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch appeals:", error);
    return [];
  }
  return (data as AppealRow[]) ?? [];
}

export async function createAppeal(data: {
  report_id?: string;
  termination_reason?: string;
  explanation: string;
  proof_urls?: string[];
}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("appeals").insert({
    user_id: user.id,
    report_id: data.report_id ?? null,
    termination_reason: data.termination_reason ?? null,
    explanation: data.explanation,
    proof_urls: data.proof_urls ?? [],
  });
  if (error) throw error;
}

// ============================================
// Notifications
// ============================================

export async function fetchNotifications(userId: string): Promise<NotificationRow[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Failed to fetch notifications:", error);
    return [];
  }
  return (data as NotificationRow[]) ?? [];
}

export async function fetchUnreadCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("read", false);

  if (error) return 0;
  return count ?? 0;
}

export async function markNotificationRead(id: string) {
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("id", id);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId: string) {
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", userId)
    .eq("read", false);
  if (error) throw error;
}

// ============================================
// Storage
// ============================================

export async function uploadProof(file: File): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const ext = file.name.split(".").pop() ?? "png";
  const path = `${user.id}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from("proofs")
    .upload(path, file, { contentType: file.type });

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from("proofs")
    .getPublicUrl(path);

  return publicUrl;
}
