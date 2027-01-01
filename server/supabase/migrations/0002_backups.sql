-- Locked backups. The phone encrypts everything with a recovery code before it gets here, so this is unreadable to us.
-- The row's id is also worked out from that code. It isn't tied to an account, so we can't tell whose backup is whose.

create table public.backups (
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  device text not null check (char_length(device) between 8 and 64),
  data text not null check (char_length(data) <= 8000000),
  saved_at timestamptz not null default now()
);

-- Only counts, so nobody can fill the disk. It never says which backup was saved.
create table app_private.backup_saves (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  new_backups integer not null default 0,
  saves integer not null default 0,
  primary key (user_id, day)
);

alter table public.backups enable row level security;
alter table app_private.backup_saves enable row level security;
revoke all on public.backups, app_private.backup_saves from public, anon, authenticated;

-- One phone writes at a time. When another phone has restored this backup, the old one is told to stop.
create function public.save_backup(id text, device text, data text) returns timestamptz
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
  holder text;
  today app_private.backup_saves;
begin
  select b.device into holder from public.backups b where b.id = save_backup.id for update;
  if holder is not null and holder <> device then
    raise exception 'other_phone';
  end if;
  if char_length(data) > 8000000 then
    raise exception 'too_big';
  end if;
  -- New backups stop here before they can fill the disk your other apps share. The ones people have keep saving.
  if holder is null and pg_total_relation_size('public.backups') > 20::bigint * 1024 * 1024 * 1024 then
    raise exception 'slow_down';
  end if;
  delete from app_private.backup_saves s where s.user_id = me and s.day < current_date;
  insert into app_private.backup_saves as s (user_id, new_backups, saves)
  values (me, case when holder is null then 1 else 0 end, 1)
  on conflict on constraint backup_saves_pkey do update
    set new_backups = s.new_backups + excluded.new_backups, saves = s.saves + 1
  returning * into today;
  if today.new_backups > 5 or today.saves > 300 then
    raise exception 'slow_down';
  end if;
  insert into public.backups as b (id, device, data) values (id, device, data)
  on conflict on constraint backups_pkey do update set data = excluded.data, saved_at = now()
    where b.device = excluded.device;
  return now();
end;
$$;

-- Looks without changing anything, so people can check they have the right one.
create function public.load_backup(id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_variable
begin
  perform app_private.me();
  return (select jsonb_build_object('data', b.data, 'savedAt', b.saved_at) from public.backups b where b.id = load_backup.id);
end;
$$;

-- Hands the backup to this phone and returns the newest copy in the same step, so the old phone can't save in between.
create function public.take_backup(id text, device text) returns jsonb
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  found_backup jsonb;
begin
  perform app_private.me();
  update public.backups b set device = take_backup.device where b.id = take_backup.id
  returning jsonb_build_object('data', b.data, 'savedAt', b.saved_at) into found_backup;
  return found_backup;
end;
$$;

-- Only the phone that saves it can delete it. An old phone being wiped must not take the new one's backup along.
create function public.delete_backup(id text, device text) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
begin
  perform app_private.me();
  delete from public.backups b where b.id = delete_backup.id and b.device = delete_backup.device;
end;
$$;

-- New functions are open to everyone by default, so close them all and open them to signed-in phones only.
do $$
declare
  f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in (
      'save_me', 'save_push_token', 'forget_push_token', 'delete_me', 'my_people', 'invite_buddy', 'use_code', 'remove_buddy', 'send_ping',
      'start_group', 'leave_group', 'new_group_code', 'remove_member', 'group_feed', 'post_to_group', 'delete_post', 'cheer',
      'report_post', 'block_person', 'move_here', 'save_backup', 'load_backup', 'take_backup', 'delete_backup'
    )
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;
revoke all on schema app_private from public, anon, authenticated;
