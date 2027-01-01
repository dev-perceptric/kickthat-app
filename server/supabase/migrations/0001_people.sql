-- KickThat: buddies, private groups and locked backups.
-- People sign in anonymously from the app, so there are no emails, phone numbers or passwords here.
-- The app never touches a table. Every read and write goes through a function below, so the rules live in one place.

create extension if not exists pg_net with schema extensions;
create schema if not exists app_private;

-- Tables ------------------------------------------------------------------------

-- One row per person who turned on buddies and groups. Anything they chose not to share is never sent here.
create table public.people (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  days integer check (days between 0 and 100000),
  day_word text,
  habit text,
  checked_in date,
  status_at timestamptz not null default now(),
  -- A fingerprint of a secret kept in the person's own backup, so a new phone can take over this account.
  move_hash text unique check (move_hash ~ '^[0-9a-f]{64}$'),
  banned boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.push_tokens (
  token text primary key check (char_length(token) between 10 and 200),
  user_id uuid not null references auth.users (id) on delete cascade,
  updated_at timestamptz not null default now()
);
create index push_tokens_user on public.push_tokens (user_id);

-- A pair of buddies. `b` is empty while the invite is open.
create table public.buddies (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references auth.users (id) on delete cascade,
  b uuid references auth.users (id) on delete cascade,
  code text unique,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  check (a <> b)
);
create index buddies_a on public.buddies (a);
create index buddies_b on public.buddies (b);

-- Ready-made messages only, so there is no free text between buddies.
create table public.pings (
  id uuid primary key default gen_random_uuid(),
  buddy_id uuid not null references public.buddies (id) on delete cascade,
  sender uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('help', 'here', 'call', 'strong', 'proud', 'thanks')),
  created_at timestamptz not null default now()
);
create index pings_buddy on public.pings (buddy_id, created_at desc);
create index pings_sender on public.pings (sender, created_at desc);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  created_at timestamptz not null default now()
);

create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  owner boolean not null default false,
  last_alert_at timestamptz,
  joined_at timestamptz not null default clock_timestamp(),
  primary key (group_id, user_id)
);
create index group_members_user on public.group_members (user_id);

create table public.group_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('win', 'hard', 'note')),
  body text not null,
  days integer check (days between 0 and 100000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index group_posts_feed on public.group_posts (group_id, created_at desc);
create index group_posts_user on public.group_posts (user_id, created_at desc);

create table public.cheers (
  post_id uuid not null references public.group_posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (post_id, user_id)
);

create table public.blocks (
  blocker uuid not null references auth.users (id) on delete cascade,
  blocked uuid not null references auth.users (id) on delete cascade,
  primary key (blocker, blocked),
  check (blocker <> blocked)
);

-- Keeps a copy of the words, so a reported message can still be reviewed after its author deletes it.
create table app_private.reports (
  id bigint generated always as identity primary key,
  post_id uuid not null,
  reporter uuid not null references auth.users (id) on delete cascade,
  author uuid references auth.users (id) on delete set null,
  body text not null,
  created_at timestamptz not null default now(),
  unique (post_id, reporter)
);

-- Fingerprints of the phones of people who were removed, so turning it off and on again doesn't bring them back.
create table app_private.banned_phones (token_hash text primary key, banned_at timestamptz not null default now());

create table app_private.moderators (user_id uuid primary key references auth.users (id) on delete cascade);

-- Wrong codes, so nobody can guess their way in.
create table app_private.code_tries (
  user_id uuid not null references auth.users (id) on delete cascade,
  tried_at timestamptz not null default now()
);
create index code_tries_user on app_private.code_tries (user_id, tried_at desc);

do $$
declare
  t regclass;
begin
  foreach t in array array[
    'public.people', 'public.push_tokens', 'public.buddies', 'public.pings', 'public.groups', 'public.group_members',
    'public.group_posts', 'public.cheers', 'public.blocks', 'app_private.reports', 'app_private.moderators', 'app_private.code_tries', 'app_private.banned_phones'
  ]::regclass[] loop
    execute format('alter table %s enable row level security', t);
    execute format('revoke all on %s from public, anon, authenticated', t);
  end loop;
end;
$$;

-- Helpers -------------------------------------------------------------------------

-- A phone stays signed in for up to an hour after its account is deleted or moved, so this looks the account up.
create function app_private.me() returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from auth.users u where u.id = auth.uid()) then
    raise exception 'account_gone';
  end if;
  return auth.uid();
end;
$$;

-- 8 letters and digits with the look-alikes (I, O, 0, 1) left out, so codes are easy to read aloud.
-- Buddy and group codes share one space, so the app needs only one place to type a code.
create function app_private.new_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  -- Bytes 6 and 8 of a v4 UUID hold fixed bits, so they are skipped.
  spots constant integer[] := array[0, 1, 2, 3, 4, 5, 9, 10];
  bytes bytea;
  made text;
  spot integer;
begin
  loop
    bytes := uuid_send(gen_random_uuid());
    made := '';
    foreach spot in array spots loop
      made := made || substr(alphabet, 1 + get_byte(bytes, spot) % 32, 1);
    end loop;
    exit when not exists (select 1 from public.groups g where g.code = made)
      and not exists (select 1 from public.buddies b where b.code = made);
  end loop;
  return made;
end;
$$;

-- Links and contact details are out, because that is how sellers and scammers reach people here.
create function app_private.check_words(value text) returns void
language plpgsql immutable set search_path = '' as $$
begin
  if value ~* '(https?://|www\.|\m[a-z0-9-]+\.(com|net|org|xxx)\M|\m[a-z0-9-]+\.[a-z]{2,}/\w)'
    or value ~ '(\d[\s().-]*){9,}'
    or value ~* '\m(kys|kill yourself|nigg(er|a)s?|fagg?ots?|trann(y|ies)|kikes?|chinks?|spics?)\M' then
    raise exception 'words_blocked';
  end if;
end;
$$;

create function app_private.clean(value text, longest integer) returns text
language sql immutable set search_path = '' as $$
  select nullif(left(btrim(regexp_replace(coalesce(value, ''), '[[:cntrl:]]+', ' ', 'g')), longest), '');
$$;

create function app_private.in_group(group_id uuid, person uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members m where m.group_id = in_group.group_id and m.user_id = in_group.person);
$$;

create function app_private.owns_group(group_id uuid, person uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members m where m.group_id = owns_group.group_id and m.user_id = owns_group.person and m.owner);
$$;

create function app_private.are_apart(one uuid, other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks b where (b.blocker = one and b.blocked = other) or (b.blocker = other and b.blocked = one));
$$;

-- Sends through the Expo push service. A failure here never blocks the message that caused it.
create function app_private.push_to(users uuid[], title text, body text, data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  messages jsonb;
begin
  select jsonb_agg(jsonb_build_object(
    'to', t.token, 'title', push_to.title, 'body', push_to.body, 'data', push_to.data, 'sound', 'default', 'priority', 'high'
  )) into messages
  from public.push_tokens t where t.user_id = any (push_to.users);
  if messages is null then
    return;
  end if;
  perform net.http_post(
    url := 'https://exp.host/--/api/v2/push/send',
    body := messages,
    headers := '{"Content-Type": "application/json", "Accept": "application/json"}'::jsonb
  );
exception when others then
  raise warning 'push failed: %', sqlerrm;
end;
$$;

-- Your own account ------------------------------------------------------------------

create function public.save_me(
  name text, days integer default null, day_word text default null, habit text default null,
  checked_in date default null, move_hash text default null
) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
  clean_name text := coalesce(app_private.clean(name, 40), 'Friend');
  clean_habit text := app_private.clean(habit, 40);
begin
  perform app_private.check_words(clean_name);
  perform app_private.check_words(clean_habit);
  insert into public.people as p (user_id, name, days, day_word, habit, checked_in, move_hash)
  values (me, clean_name, days, app_private.clean(day_word, 20), clean_habit, checked_in, move_hash)
  on conflict on constraint people_pkey do update set
    name = excluded.name, days = excluded.days, day_word = excluded.day_word, habit = excluded.habit,
    checked_in = excluded.checked_in, move_hash = coalesce(excluded.move_hash, p.move_hash), status_at = now();
end;
$$;

create function public.save_push_token(token text) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
begin
  insert into public.push_tokens (token, user_id) values (token, me)
  on conflict on constraint push_tokens_pkey do update set user_id = excluded.user_id, updated_at = now();
  if exists (select 1 from app_private.banned_phones b where b.token_hash = encode(sha256(convert_to(token, 'UTF8')), 'hex')) then
    perform app_private.ban(me);
  end if;
end;
$$;

create function public.forget_push_token(token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_tokens t where t.token = forget_push_token.token and t.user_id = auth.uid();
$$;

create function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := app_private.me();
begin
  delete from auth.users u where u.id = me;
end;
$$;

-- Everything the People screen shows, in one call.
create function public.my_people() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := app_private.me();
begin
  return jsonb_build_object(
    'me', me,
    'buddies', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', b.id, 'name', p.name, 'days', p.days, 'dayWord', p.day_word, 'habit', p.habit,
        'checkedIn', p.checked_in, 'statusAt', p.status_at,
        'pings', (
          select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'kind', x.kind, 'mine', x.sender = me, 'at', x.created_at) order by x.created_at desc), '[]'::jsonb)
          from (select * from public.pings g where g.buddy_id = b.id order by g.created_at desc limit 20) x
        )
      ) order by b.created_at), '[]'::jsonb)
      from public.buddies b
      join public.people p on p.user_id = case when b.a = me then b.b else b.a end
      where b.b is not null and me in (b.a, b.b)
    ),
    'invite', (
      select jsonb_build_object('id', b.id, 'code', b.code, 'expiresAt', b.expires_at)
      from public.buddies b where b.a = me and b.b is null and b.expires_at > now() limit 1
    ),
    'groups', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', g.id, 'name', g.name, 'code', g.code, 'owner', mine.owner,
        'members', (
          select jsonb_agg(jsonb_build_object('id', m.user_id, 'name', p.name, 'owner', m.owner) order by m.joined_at)
          from public.group_members m join public.people p on p.user_id = m.user_id where m.group_id = g.id
        )
      ) order by mine.joined_at), '[]'::jsonb)
      from public.group_members mine join public.groups g on g.id = mine.group_id where mine.user_id = me
    ),
    'blocked', (
      select coalesce(jsonb_agg(jsonb_build_object('id', p.user_id, 'name', p.name) order by p.name), '[]'::jsonb)
      from public.blocks x join public.people p on p.user_id = x.blocked where x.blocker = me
    )
  );
end;
$$;

-- Buddies -------------------------------------------------------------------------------

create function app_private.buddy_count(person uuid) returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from public.buddies b where b.b is not null and person in (b.a, b.b);
$$;

-- Hands back the open invite when there is one, so tapping twice doesn't make two codes.
create function public.invite_buddy() returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := app_private.me();
  made text;
begin
  perform 1 from public.people p where p.user_id = me for update;
  if not found then
    raise exception 'no_profile';
  end if;
  delete from public.buddies b where b.a = me and b.b is null and b.expires_at <= now();
  select b.code into made from public.buddies b where b.a = me and b.b is null;
  if made is not null then
    return made;
  end if;
  if app_private.buddy_count(me) >= 3 then
    raise exception 'buddy_limit';
  end if;
  made := app_private.new_code();
  insert into public.buddies (a, code, expires_at) values (me, made, now() + interval '7 days');
  return made;
end;
$$;

-- One code box for both. A wrong code returns null instead of an error, so the failed try is saved and counts.
-- Groups have free text, so the app sends `groups` false for people under 18.
create function public.use_code(code text, groups boolean default true) returns jsonb
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  me uuid := app_private.me();
  typed text := upper(regexp_replace(use_code.code, '[^A-Za-z0-9]', '', 'g'));
  invite public.buddies;
  found_group uuid;
  already uuid;
begin
  perform 1 from public.people p where p.user_id = me for update;
  if not found then
    raise exception 'no_profile';
  end if;
  if (select count(*) from app_private.code_tries t where t.user_id = me and t.tried_at > now() - interval '1 hour') >= 10 then
    raise exception 'too_many_tries';
  end if;

  select * into invite from public.buddies b where b.code = typed and b.b is null and b.expires_at > now() for update;
  if invite.id is not null and not app_private.are_apart(me, invite.a) then
    if invite.a = me then
      raise exception 'own_code';
    end if;
    select b.id into already from public.buddies b where (b.a = me and b.b = invite.a) or (b.a = invite.a and b.b = me);
    if already is not null then
      return jsonb_build_object('kind', 'buddy', 'id', already);
    end if;
    if app_private.buddy_count(me) >= 3 or app_private.buddy_count(invite.a) >= 3 then
      raise exception 'buddy_limit';
    end if;
    update public.buddies set b = me, code = null, expires_at = null where id = invite.id;
    perform app_private.push_to(array[invite.a], 'You have a buddy', 'Your invite was accepted. Open KickThat to say hi.',
      jsonb_build_object('kind', 'buddy', 'id', invite.id));
    return jsonb_build_object('kind', 'buddy', 'id', invite.id);
  end if;

  select g.id into found_group from public.groups g where g.code = typed for update;
  if found_group is not null then
    if exists (select 1 from public.people p where p.user_id = me and p.banned) then
      raise exception 'not_allowed';
    end if;
    if not use_code.groups then
      raise exception 'adults_only';
    end if;
    if app_private.in_group(found_group, me) then
      return jsonb_build_object('kind', 'group', 'id', found_group);
    end if;
    if (select count(*) from public.group_members m where m.group_id = found_group) >= 12 then
      raise exception 'group_full';
    end if;
    if (select count(*) from public.group_members m where m.user_id = me) >= 5 then
      raise exception 'group_limit';
    end if;
    insert into public.group_members (group_id, user_id) values (found_group, me);
    return jsonb_build_object('kind', 'group', 'id', found_group);
  end if;

  insert into app_private.code_tries (user_id) values (me);
  return null;
end;
$$;

-- Ends a pair, or takes back an open invite. Either person can do this at any time.
create function public.remove_buddy(buddy_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.buddies b where b.id = remove_buddy.buddy_id and auth.uid() in (b.a, b.b);
$$;

create function public.send_ping(buddy_id uuid, kind text) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
  other uuid;
  my_name text;
begin
  select case when b.a = me then b.b else b.a end into other
  from public.buddies b where b.id = buddy_id and b.b is not null and me in (b.a, b.b);
  if other is null then
    raise exception 'not_buddies';
  end if;
  if (select count(*) from public.pings g where g.sender = me and g.created_at > now() - interval '1 hour') >= 30 then
    raise exception 'slow_down';
  end if;
  insert into public.pings (buddy_id, sender, kind) values (buddy_id, me, kind);
  delete from public.pings g where g.buddy_id = send_ping.buddy_id and g.created_at < now() - interval '30 days';
  select p.name into my_name from public.people p where p.user_id = me;
  -- These show on a lock screen, so they never say what anyone is quitting.
  perform app_private.push_to(
    array[other],
    my_name,
    case kind
      when 'help' then 'I could use you right now.'
      when 'here' then 'I''m here for you.'
      when 'call' then 'Call me if you can.'
      when 'strong' then 'Hang in there. This will pass.'
      when 'proud' then 'I''m proud of you.'
      else 'Thank you.'
    end,
    jsonb_build_object('kind', 'buddy', 'id', buddy_id)
  );
end;
$$;

-- Groups ----------------------------------------------------------------------------------

create function public.start_group(name text) returns uuid
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
  clean_name text := app_private.clean(name, 40);
  made uuid;
begin
  perform 1 from public.people p where p.user_id = me and not p.banned for update;
  if not found then
    raise exception 'not_allowed';
  end if;
  if clean_name is null then
    raise exception 'empty';
  end if;
  perform app_private.check_words(clean_name);
  if (select count(*) from public.group_members m where m.user_id = me) >= 5 then
    raise exception 'group_limit';
  end if;
  insert into public.groups (name, code) values (clean_name, app_private.new_code()) returning id into made;
  insert into public.group_members (group_id, user_id, owner) values (made, me, true);
  return made;
end;
$$;

create function public.leave_group(group_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.group_members m where m.group_id = leave_group.group_id and m.user_id = auth.uid();
$$;

-- Messages go with the person who wrote them, because they can't come back to delete them.
-- When the person who runs a group goes, the longest-standing member takes over. The last one out closes it.
create function app_private.after_member_leaves() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.group_posts p where p.group_id = old.group_id and p.user_id = old.user_id;
  if not exists (select 1 from public.group_members m where m.group_id = old.group_id) then
    delete from public.groups g where g.id = old.group_id;
  elsif old.owner and not exists (select 1 from public.group_members m where m.group_id = old.group_id and m.owner) then
    update public.group_members m set owner = true
    where m.group_id = old.group_id
      and m.user_id = (select x.user_id from public.group_members x where x.group_id = old.group_id order by x.joined_at limit 1);
  end if;
  return null;
end;
$$;
create trigger after_member_leaves after delete on public.group_members
  for each row execute function app_private.after_member_leaves();

create function public.new_group_code(group_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  made text;
begin
  if not app_private.owns_group(new_group_code.group_id, app_private.me()) then
    raise exception 'not_owner';
  end if;
  made := app_private.new_code();
  update public.groups g set code = made where g.id = new_group_code.group_id;
  return made;
end;
$$;

-- Also changes the code, so the person can't walk back in with the old one.
create function public.remove_member(group_id uuid, member uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if remove_member.member = app_private.me() then
    raise exception 'not_allowed';
  end if;
  perform public.new_group_code(remove_member.group_id);
  delete from public.group_members m where m.group_id = remove_member.group_id and m.user_id = remove_member.member;
end;
$$;

create function public.group_feed(group_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := app_private.me();
begin
  if not app_private.in_group(group_feed.group_id, me) then
    raise exception 'not_member';
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', x.id, 'author', x.user_id, 'name', x.name, 'mine', x.user_id = me, 'kind', x.kind, 'body', x.body,
      'days', x.days, 'at', x.created_at,
      'cheers', (select count(*) from public.cheers c where c.post_id = x.id),
      'cheered', exists (select 1 from public.cheers c where c.post_id = x.id and c.user_id = me)
    ) order by x.created_at desc), '[]'::jsonb)
    from (
      select p.*, who.name from public.group_posts p join public.people who on who.user_id = p.user_id
      where p.group_id = group_feed.group_id
        and not p.hidden
        and p.created_at > now() - interval '90 days'
        and not app_private.are_apart(me, p.user_id)
        and not exists (select 1 from app_private.reports r where r.post_id = p.id and r.reporter = me)
      order by p.created_at desc limit 50
    ) x
  );
end;
$$;

create function public.post_to_group(group_id uuid, kind text, body text, days integer default null) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
  words text := nullif(btrim(body), '');
  to_tell uuid[];
begin
  if not app_private.in_group(group_id, me) then
    raise exception 'not_member';
  end if;
  if exists (select 1 from public.people p where p.user_id = me and p.banned) then
    raise exception 'not_allowed';
  end if;
  if words is null then
    raise exception 'empty';
  end if;
  if char_length(words) > 500 then
    raise exception 'too_long';
  end if;
  perform app_private.check_words(words);
  if (select count(*) from public.group_posts p where p.user_id = me and p.created_at > now() - interval '1 day') >= 30 then
    raise exception 'slow_down';
  end if;
  insert into public.group_posts (group_id, user_id, kind, body, days) values (group_id, me, kind, words, days);
  delete from public.group_posts p where p.group_id = post_to_group.group_id and p.created_at < now() - interval '90 days';

  -- At most one alert per group every 30 minutes. It never shows the words or the group's name.
  with told as (
    update public.group_members m set last_alert_at = now()
    where m.group_id = post_to_group.group_id and m.user_id <> me
      and (m.last_alert_at is null or m.last_alert_at < now() - interval '30 minutes')
      and not app_private.are_apart(me, m.user_id)
    returning m.user_id
  ) select array_agg(told.user_id) into to_tell from told;
  perform app_private.push_to(to_tell, 'New in your group', 'Someone shared something. Open KickThat to read it.',
    jsonb_build_object('kind', 'group', 'id', group_id));
end;
$$;

create function public.delete_post(post_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.group_posts p
  where p.id = delete_post.post_id and (p.user_id = auth.uid() or app_private.owns_group(p.group_id, auth.uid()));
$$;

create function public.cheer(post_id uuid, sent boolean) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
begin
  if not exists (select 1 from public.group_posts p where p.id = post_id and app_private.in_group(p.group_id, me)) then
    raise exception 'not_member';
  end if;
  if sent then
    insert into public.cheers (post_id, user_id) values (post_id, me) on conflict do nothing;
  else
    delete from public.cheers c where c.post_id = cheer.post_id and c.user_id = me;
  end if;
end;
$$;

-- The reporter stops seeing the message at once. Two reports hide it for everyone.
create function public.report_post(post_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
  post public.group_posts;
begin
  select * into post from public.group_posts p where p.id = post_id;
  if post.id is null or post.user_id = me or not app_private.in_group(post.group_id, me) then
    raise exception 'not_member';
  end if;
  insert into app_private.reports (post_id, reporter, author, body) values (post_id, me, post.user_id, post.body)
  on conflict do nothing;
  if not found then
    return;
  end if;
  if (select count(*) from app_private.reports r where r.post_id = report_post.post_id) >= 2 then
    update public.group_posts p set hidden = true where p.id = report_post.post_id;
  end if;
  perform app_private.push_to(array(select m.user_id from app_private.moderators m), 'A message was reported', 'Please review it within a day.',
    jsonb_build_object('kind', 'report'));
end;
$$;

-- Hides both people's messages from each other, and ends a buddy pair between them.
create function public.block_person(person uuid, blocked boolean) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
begin
  if not blocked then
    delete from public.blocks b where b.blocker = me and b.blocked = person;
    return;
  end if;
  if not exists (
    select 1 from public.group_members mine join public.group_members theirs on theirs.group_id = mine.group_id
    where mine.user_id = me and theirs.user_id = person
  ) then
    raise exception 'not_member';
  end if;
  insert into public.blocks (blocker, blocked) values (me, person) on conflict do nothing;
  delete from public.buddies b where (b.a = me and b.b = person) or (b.a = person and b.b = me);
end;
$$;

-- Moving to a new phone -------------------------------------------------------------------

-- The secret lives inside the person's locked backup. Whoever holds it takes over their buddies and groups.
-- The next secret takes its place in the same step, so the old phone can't take it back. The phone keeps both until it
-- hears back, and can ask again with either one when the reply gets lost.
create function public.move_here(secret text, next_hash text) returns boolean
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me uuid := app_private.me();
  old public.people;
begin
  if char_length(secret) < 32 then
    return false;
  end if;
  select * into old from public.people p where p.move_hash = encode(sha256(convert_to(secret, 'UTF8')), 'hex') for update;
  if old.user_id is null then
    return false;
  end if;
  if old.user_id = me then
    update public.people p set move_hash = next_hash where p.user_id = me;
    return true;
  end if;
  -- Anything this phone already has under its new account would clash, so the old account's copy wins.
  delete from public.people p where p.user_id = me;
  delete from public.buddies b where me in (b.a, b.b);
  delete from public.blocks b where me in (b.blocker, b.blocked);
  delete from public.group_members m where m.user_id = me;
  delete from public.cheers c where c.user_id = me;
  delete from app_private.reports r where r.reporter = me
    and exists (select 1 from app_private.reports o where o.reporter = old.user_id and o.post_id = r.post_id);
  delete from app_private.moderators m where m.user_id = me;
  update public.people set user_id = me, move_hash = next_hash where user_id = old.user_id;
  update public.buddies set a = me where a = old.user_id;
  update public.buddies set b = me where b = old.user_id;
  update public.pings set sender = me where sender = old.user_id;
  update public.group_members set user_id = me where user_id = old.user_id;
  update public.group_posts set user_id = me where user_id = old.user_id;
  update public.cheers set user_id = me where user_id = old.user_id;
  update public.blocks set blocker = me where blocker = old.user_id;
  update public.blocks set blocked = me where blocked = old.user_id;
  update app_private.reports set reporter = me where reporter = old.user_id;
  update app_private.reports set author = me where author = old.user_id;
  update app_private.moderators set user_id = me where user_id = old.user_id;
  delete from auth.users u where u.id = old.user_id;
  return true;
end;
$$;

-- Looking after reports --------------------------------------------------------------------

create view app_private.review as
  select r.post_id, r.body, count(*) as reports, max(r.created_at) as last_report, (array_agg(r.author))[1] as author,
    bool_or(p.hidden) as hidden
  from app_private.reports r left join public.group_posts p on p.id = r.post_id
  group by r.post_id, r.body order by last_report desc;

-- Takes someone out of every group with their messages, changes those codes, and remembers their phone.
create function app_private.ban(person uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  their_groups uuid[] := array(select m.group_id from public.group_members m where m.user_id = ban.person);
begin
  update public.people p set banned = true where p.user_id = ban.person;
  insert into app_private.banned_phones (token_hash)
    select encode(sha256(convert_to(t.token, 'UTF8')), 'hex') from public.push_tokens t where t.user_id = ban.person
    on conflict do nothing;
  delete from public.group_members m where m.user_id = ban.person;
  update public.groups g set code = app_private.new_code() where g.id = any (their_groups);
end;
$$;
