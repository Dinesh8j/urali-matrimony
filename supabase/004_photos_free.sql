-- Up to 3 photos per profile. photo_path stays as the first (main) photo.
alter table profiles add column photos text[] not null default '{}';
update profiles set photos = array[photo_path] where photo_path is not null;
create function photos_ok(pid uuid, arr text[]) returns boolean language sql immutable as
$$ select coalesce(bool_and(p like pid::text || '/%'), true) from unnest(arr) p $$;
alter table profiles add constraint photos_valid check (cardinality(photos) <= 3 and photos_ok(id, photos));
grant update (photos) on profiles to authenticated;
create or replace function touch_profile() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if old.verification_status = 'verified' and (new.full_name, new.photo_path, new.photos) is distinct from (old.full_name, old.photo_path, old.photos)
  then new.verification_status := 'pending'; end if;
  return new;
end $$;

-- Price 0 = free contact viewing.
alter table settings drop constraint if exists settings_contact_price_check;
alter table settings add constraint settings_contact_price_check check (contact_price between 0 and 10000);
create policy free_contact on private_contacts for select to authenticated using (
  (select contact_price from settings) = 0
  and exists (select 1 from profiles t where t.id = private_contacts.user_id and t.gender <> my_gender() and t.verification_status in ('pending','verified')));
