-- Add email column to profiles (was added manually, now tracked)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email text;

-- Populate email from auth.users for existing profiles
UPDATE profiles p SET email = u.email FROM auth.users u WHERE p.id = u.id AND p.email IS NULL;

-- Unique partial index on email (only for non-null values)
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email ON profiles (email) WHERE email IS NOT NULL;

-- Index for handle-based email lookup
CREATE INDEX IF NOT EXISTS idx_profiles_handle ON profiles (handle);
