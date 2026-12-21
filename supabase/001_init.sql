create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null check (length(full_name) between 2 and 80),
  gender text not null check (gender in ('Male','Female')),
  date_of_birth date not null check (date_of_birth <= current_date - make_interval(years => case gender when 'Male' then 21 else 18 end)),
  district text not null,
  height int check (height between 120 and 220),
  marital_status text default 'Never married',
  education text, occupation text, income int,
  native_place text, current_location text,
  father text, mother text, siblings text, family_details text, partner_preferences text,
  photo_path text check (photo_path is null or photo_path like id::text || '/%'),
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','suspended')),
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create index on profiles (gender, verification_status, created_at desc);
create index on profiles (date_of_birth);
create index on profiles (district);

-- Mobile numbers live apart from browsable data.
create table private_contacts (
  user_id uuid primary key references profiles on delete cascade,
  mobile text not null unique check (mobile ~ '^[6-9][0-9]{9}$')
);

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare m jsonb := new.raw_user_meta_data;
begin
  if m->>'gender' is null then return new; end if;
  insert into profiles (id, full_name, gender, date_of_birth, district)
  values (new.id, m->>'full_name', m->>'gender', (m->>'dob')::date, m->>'district');
  insert into private_contacts values (new.id, m->>'mobile');
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

create function touch_profile() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if old.verification_status = 'verified' and (new.full_name, new.photo_path) is distinct from (old.full_name, old.photo_path)
  then new.verification_status := 'pending'; end if;
  return new;
end $$;
create trigger touch before update on profiles for each row execute function touch_profile();

create function my_gender() returns text language sql stable security definer set search_path = public as
$$ select gender from profiles where id = auth.uid() and verification_status in ('pending','verified') $$;

alter table profiles enable row level security;
alter table private_contacts enable row level security;
revoke all on profiles, private_contacts from anon, authenticated;
grant select on profiles, private_contacts to authenticated;
grant update (full_name,district,height,marital_status,education,occupation,income,native_place,current_location,father,mother,siblings,family_details,partner_preferences,photo_path) on profiles to authenticated;

create policy read_profiles on profiles for select to authenticated using (
  id = auth.uid() or (gender <> my_gender() and verification_status in ('pending','verified')));
create policy edit_own on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy own_contact on private_contacts for select to authenticated using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos','photos',false,2097152,array['image/jpeg','image/png','image/webp']);
create policy photo_read on storage.objects for select to authenticated using (
  bucket_id = 'photos' and exists (select 1 from public.profiles p where p.id::text = (storage.foldername(objects.name))[1]));
create policy photo_add on storage.objects for insert to authenticated with check (
  bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy photo_remove on storage.objects for delete to authenticated using (
  bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
