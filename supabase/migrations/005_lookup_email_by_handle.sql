-- Function to lookup email by handle (bypasses PostgREST schema cache for profiles.email)
CREATE OR REPLACE FUNCTION lookup_email_by_handle(p_handle text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT email FROM profiles WHERE handle = p_handle LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION lookup_email_by_handle(text) TO anon;
