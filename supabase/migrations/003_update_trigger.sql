CREATE OR REPLACE FUNCTION handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, handle, country, role, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'handle', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'country', 'IN'),
    coalesce(new.raw_user_meta_data->>'role', 'client'),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;
