-- ============================================
-- Rent a Pro — Feature Migration
-- Reports, Appeals, Notifications, Booking Lifecycle, Reviews
-- ============================================

-- ============================================
-- ALTER PROFILES — add is_active, permanently_banned
-- ============================================
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS permanently_banned boolean NOT NULL DEFAULT false;

-- ============================================
-- ALTER BOOKINGS — add cancellation/completion fields
-- ============================================
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_by uuid REFERENCES profiles(id);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancel_reason text;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS completed_at timestamptz;

-- ============================================
-- ALTER REVIEWS — add target_user_id for mutual reviews
-- ============================================
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS target_user_id uuid REFERENCES profiles(id);

-- ============================================
-- REPORTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES profiles(id),
  reported_id uuid NOT NULL REFERENCES profiles(id),
  category text NOT NULL CHECK (category IN (
    'cheating', 'toxic', 'account_sharing', 'fake_profile',
    'no_show', 'harassment', 'other'
  )),
  title text NOT NULL,
  description text NOT NULL,
  proof_urls text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================
-- APPEALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS appeals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  report_id uuid REFERENCES reports(id),
  termination_reason text,
  explanation text NOT NULL,
  proof_urls text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_reports_reporter ON reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_reported ON reports(reported_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_appeals_user ON appeals(user_id);
CREATE INDEX IF NOT EXISTS idx_appeals_status ON appeals(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, read) WHERE read = false;

-- ============================================
-- UPDATED_AT TRIGGERS for new tables
-- ============================================
CREATE TRIGGER reports_updated_at
  BEFORE UPDATE ON reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER appeals_updated_at
  BEFORE UPDATE ON appeals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- RLS — REPORTS
-- ============================================
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reports"
  ON reports FOR SELECT
  USING (auth.uid() = reporter_id OR auth.uid() = reported_id);

CREATE POLICY "Users can file reports"
  ON reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

-- ============================================
-- RLS — APPEALS
-- ============================================
ALTER TABLE appeals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own appeals"
  ON appeals FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can file appeals"
  ON appeals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- RLS — NOTIFICATIONS
-- ============================================
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can mark own notifications read"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- STORAGE — proofs bucket for report/appeal evidence
-- ============================================
INSERT INTO storage.buckets (id, name, public) VALUES ('proofs', 'proofs', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload proofs"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'proofs');

CREATE POLICY "Users can read own proofs"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'proofs' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================
-- FUNCTION: transition_booking
-- ============================================
CREATE OR REPLACE FUNCTION transition_booking(
  p_booking_id uuid,
  p_new_status text,
  p_reason text DEFAULT NULL,
  p_user_id uuid DEFAULT NULL
)
RETURNS void AS $$
DECLARE
  v_booking RECORD;
  v_is_pro boolean;
BEGIN
  SELECT * INTO v_booking FROM bookings WHERE id = p_booking_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Booking not found'; END IF;

  -- Verify caller is a participant
  IF p_user_id IS NOT NULL THEN
    SELECT EXISTS(
      SELECT 1 FROM pro_profiles WHERE id = v_booking.pro_id AND profile_id = p_user_id
    ) INTO v_is_pro;

    IF v_booking.client_id != p_user_id AND NOT v_is_pro THEN
      RAISE EXCEPTION 'Not a participant in this booking';
    END IF;
  END IF;

  -- Validate transition
  CASE p_new_status
    WHEN 'accepted' THEN
      IF v_booking.status != 'pending' THEN RAISE EXCEPTION 'Can only accept pending bookings'; END IF;
      UPDATE bookings SET status = 'accepted' WHERE id = p_booking_id;
    WHEN 'completed' THEN
      IF v_booking.status != 'accepted' THEN RAISE EXCEPTION 'Can only complete accepted bookings'; END IF;
      UPDATE bookings SET status = 'completed', completed_at = now() WHERE id = p_booking_id;
      -- Increment contracts completed
      UPDATE pro_profiles SET contracts_completed = contracts_completed + 1 WHERE id = v_booking.pro_id;
    WHEN 'cancelled' THEN
      IF v_booking.status NOT IN ('pending', 'accepted') THEN RAISE EXCEPTION 'Cannot cancel completed/cancelled bookings'; END IF;
      UPDATE bookings SET status = 'cancelled', cancelled_by = p_user_id, cancel_reason = p_reason WHERE id = p_booking_id;
    ELSE
      RAISE EXCEPTION 'Invalid status: %', p_new_status;
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNCTION: create_notification
-- ============================================
CREATE OR REPLACE FUNCTION create_notification(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_body text DEFAULT NULL,
  p_link text DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  INSERT INTO notifications (user_id, type, title, body, link)
  VALUES (p_user_id, p_type, p_title, p_body, p_link);
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNCTION: update_pro_rating (trigger on reviews)
-- ============================================
CREATE OR REPLACE FUNCTION update_pro_rating()
RETURNS trigger AS $$
DECLARE
  v_pro_profile_id uuid;
  v_pro_user_id uuid;
  v_avg_rating numeric(3,2);
  v_review_count integer;
BEGIN
  -- Find the pro profile from the booking
  SELECT b.pro_id, pp.profile_id INTO v_pro_profile_id, v_pro_user_id
  FROM bookings b
  JOIN pro_profiles pp ON pp.id = b.pro_id
  WHERE b.id = NEW.booking_id;

  IF v_pro_profile_id IS NULL THEN RETURN NEW; END IF;

  -- Recalculate rating
  SELECT COALESCE(AVG(r.rating), 0), COUNT(*)
  INTO v_avg_rating, v_review_count
  FROM reviews r
  JOIN bookings b ON b.id = r.booking_id
  WHERE b.pro_id = v_pro_profile_id;

  UPDATE pro_profiles
  SET rating = v_avg_rating, reviews_count = v_review_count
  WHERE id = v_pro_profile_id;

  -- Notify pro of new review
  PERFORM create_notification(
    v_pro_user_id,
    'review',
    'New review received',
    'You received a ' || NEW.rating || '-star review',
    '/dashboard/reviews'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_review_insert
  AFTER INSERT ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_pro_rating();

-- ============================================
-- FUNCTION: check_pro_termination (trigger on reviews)
-- ============================================
CREATE OR REPLACE FUNCTION check_pro_termination()
RETURNS trigger AS $$
DECLARE
  v_pro_profile_id uuid;
  v_pro_user_id uuid;
  v_negative_count integer;
BEGIN
  SELECT b.pro_id, pp.profile_id INTO v_pro_profile_id, v_pro_user_id
  FROM bookings b
  JOIN pro_profiles pp ON pp.id = b.pro_id
  WHERE b.id = NEW.booking_id;

  IF v_pro_profile_id IS NULL THEN RETURN NEW; END IF;

  -- Count negative reviews (rating <= 2) in last 10 reviews
  SELECT COUNT(*) INTO v_negative_count
  FROM (
    SELECT r.rating
    FROM reviews r
    JOIN bookings b ON b.id = r.booking_id
    WHERE b.pro_id = v_pro_profile_id
    ORDER BY r.created_at DESC
    LIMIT 10
  ) recent
  WHERE recent.rating <= 2;

  -- Auto-terminate if 3+ negative in last 10
  IF v_negative_count >= 3 THEN
    UPDATE profiles SET is_active = false WHERE id = v_pro_user_id;
    PERFORM create_notification(
      v_pro_user_id,
      'termination',
      'Account deactivated',
      'Your account has been deactivated due to multiple negative reviews. You can file an appeal.',
      '/dashboard/appeals/new'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_review_check_termination
  AFTER INSERT ON reviews
  FOR EACH ROW EXECUTE FUNCTION check_pro_termination();

-- ============================================
-- FUNCTION: check_report_termination (trigger on reports update)
-- ============================================
CREATE OR REPLACE FUNCTION check_report_termination()
RETURNS trigger AS $$
DECLARE
  v_dismissed_count integer;
BEGIN
  -- Only check when status changes to dismissed
  IF NEW.status != 'dismissed' OR OLD.status = 'dismissed' THEN
    RETURN NEW;
  END IF;

  -- Count dismissed reports by this reporter
  SELECT COUNT(*) INTO v_dismissed_count
  FROM reports
  WHERE reporter_id = NEW.reporter_id AND status = 'dismissed';

  -- Auto-terminate if 3+ dismissed reports
  IF v_dismissed_count >= 3 THEN
    UPDATE profiles SET is_active = false WHERE id = NEW.reporter_id;
    PERFORM create_notification(
      NEW.reporter_id,
      'termination',
      'Account deactivated',
      'Your account has been deactivated for filing multiple false reports. You can file an appeal.',
      '/dashboard/appeals/new'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_report_update_termination
  AFTER UPDATE ON reports
  FOR EACH ROW EXECUTE FUNCTION check_report_termination();
