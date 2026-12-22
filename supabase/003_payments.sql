create table payments (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete set null,
  profile_id uuid references profiles on delete set null,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount int not null check (amount > 0),
  payment_status text not null default 'created' check (payment_status in ('created','paid')),
  created_at timestamptz default now()
);
create index on payments (user_id, created_at desc);
create table contact_unlocks (
  id bigint generated always as identity primary key,
  buyer_user_id uuid not null references auth.users on delete cascade,
  profile_id uuid not null references profiles on delete cascade,
  payment_id bigint not null references payments,
  amount int not null,
  created_at timestamptz default now(),
  unique (buyer_user_id, profile_id)
);
alter table payments enable row level security;
alter table contact_unlocks enable row level security;
revoke all on payments, contact_unlocks from anon, authenticated;
grant select on payments, contact_unlocks to authenticated;
create policy own_payments on payments for select to authenticated using (user_id = auth.uid() or is_admin());
create policy own_unlocks on contact_unlocks for select to authenticated using (buyer_user_id = auth.uid());
create policy unlocked_contact on private_contacts for select to authenticated using (
  exists (select 1 from contact_unlocks u where u.buyer_user_id = auth.uid() and u.profile_id = private_contacts.user_id));

-- Called only by the server (service role) after Razorpay confirms the payment.
create function finalize_payment(p_order text, p_payment text) returns void language plpgsql security definer set search_path = public as $$
declare r payments;
begin
  select * into r from payments where razorpay_order_id = p_order for update;
  if not found then raise exception 'Unknown order'; end if;
  if r.payment_status = 'paid' then return; end if;
  update payments set payment_status = 'paid', razorpay_payment_id = p_payment where id = r.id;
  insert into contact_unlocks (buyer_user_id, profile_id, payment_id, amount) values (r.user_id, r.profile_id, r.id, r.amount) on conflict do nothing;
end $$;
revoke execute on function finalize_payment(text, text) from public, anon, authenticated;
