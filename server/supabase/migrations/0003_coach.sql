-- The AI coach. Messages pass through to Claude and are never stored here. Only counts and cost are kept.

create table app_private.coach_settings (
  only_row boolean primary key default true check (only_row),
  -- Messages one person can send in a day.
  daily_messages integer not null default 30,
  -- The coach stops for everyone when a month reaches this, in millionths of a dollar. This is $25.
  monthly_limit bigint not null default 25000000
);
insert into app_private.coach_settings default values;

create table app_private.coach_use (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  messages integer not null default 0,
  primary key (user_id, day)
);

create table app_private.coach_spend (
  month date primary key,
  spent bigint not null default 0
);

-- A reply someone reported, with nothing they wrote themselves.
create table app_private.coach_reports (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  reply text not null,
  created_at timestamptz not null default now()
);

alter table app_private.coach_settings enable row level security;
alter table app_private.coach_use enable row level security;
alter table app_private.coach_spend enable row level security;
alter table app_private.coach_reports enable row level security;
revoke all on app_private.coach_settings, app_private.coach_use, app_private.coach_spend, app_private.coach_reports from public, anon, authenticated;

-- Runs before each reply. It sets aside the most a reply could cost, so many people at once can't run past the limit.
create function public.start_coach() returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
  rules app_private.coach_settings;
  today integer;
  total bigint;
begin
  select * into rules from app_private.coach_settings;
  delete from app_private.coach_use u where u.user_id = me and u.day < current_date;
  insert into app_private.coach_use as u (user_id, messages) values (me, 1)
  on conflict on constraint coach_use_pkey do update set messages = u.messages + 1
  returning u.messages into today;
  if today > rules.daily_messages then
    raise exception 'coach_limit';
  end if;
  insert into app_private.coach_spend as s (month, spent) values (date_trunc('month', current_date)::date, 150000)
  on conflict on constraint coach_spend_pkey do update set spent = s.spent + excluded.spent
  returning s.spent into total;
  if total > rules.monthly_limit then
    raise exception 'coach_full';
  end if;
end;
$$;

-- Swaps the amount set aside for the real cost. Only the coach function on this server can call it.
create function public.settle_coach(cost bigint) returns void
language sql security definer set search_path = '' as $$
  update app_private.coach_spend s set spent = greatest(0, s.spent - 150000 + least(greatest(settle_coach.cost, 0), 1000000))
  where s.month = date_trunc('month', current_date)::date;
$$;

create function public.report_coach(reply text) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
begin
  if (select count(*) from app_private.coach_reports r where r.user_id = me and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'slow_down';
  end if;
  insert into app_private.coach_reports (user_id, reply) values (me, left(reply, 4000));
end;
$$;

revoke execute on function public.start_coach(), public.settle_coach(bigint), public.report_coach(text) from public, anon, authenticated;
grant execute on function public.start_coach(), public.report_coach(text) to authenticated;
grant execute on function public.settle_coach(bigint) to service_role;
