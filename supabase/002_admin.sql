create table admins (user_id uuid primary key references auth.users on delete cascade);
create table settings (
  id int primary key default 1 check (id = 1),
  contact_price int not null default 25 check (contact_price between 1 and 10000),
  helpline text not null default '' check (helpline ~ '^[0-9+ ]{0,20}$'),
  instagram text not null default '' check (instagram ~ '^[A-Za-z0-9._]{0,30}$')
);
insert into settings default values;
create table audit_log (id bigint generated always as identity primary key, admin_id uuid not null, profile_id uuid not null, action text not null, created_at timestamptz default now());

create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from admins where user_id = auth.uid()) $$;

alter table admins enable row level security;
alter table settings enable row level security;
alter table audit_log enable row level security;
revoke all on admins, settings, audit_log from anon, authenticated;
grant select on settings to anon, authenticated;
grant update (contact_price, helpline, instagram) on settings to authenticated;
create policy settings_read on settings for select using (true);
create policy settings_write on settings for update to authenticated using (is_admin()) with check (is_admin());
create policy admin_profiles on profiles for select to authenticated using (is_admin());
create policy admin_contacts on private_contacts for select to authenticated using (is_admin());

create function admin_action(target uuid, act text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  if act = 'delete' then delete from auth.users where id = target and exists (select 1 from profiles where id = target);
  elsif act in ('pending','verified','rejected','suspended') then update profiles set verification_status = act where id = target;
  else raise exception 'Unknown action'; end if;
  insert into audit_log (admin_id, profile_id, action) values (auth.uid(), target, act);
end $$;
revoke execute on function admin_action(uuid, text) from public, anon;
grant execute on function admin_action(uuid, text) to authenticated;
