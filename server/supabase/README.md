# KickThat's server (self-hosted Supabase on OVH)

Buddies, groups, backups and the AI coach run on one Supabase stack, next to your other apps on `149.56.19.140`. It has its own database, so its data never mixes with theirs.

## Set it up once

1. In Namecheap, open `kickthat.app` and add an **A record**: host `db`, value `149.56.19.140`.
2. From your Mac, in this repo, copy the folder to the server:

```bash
scp -r server/supabase <you>@149.56.19.140:~/kickthat-supabase
```

3. Run the script there:

```bash
ssh -t <you>@149.56.19.140 'sudo bash ~/kickthat-supabase/setup.sh'
```

It makes fresh secrets on the server, picks free ports, applies the files in `migrations/`, and copies the web address setup from your other Supabase stacks. It's safe to run again, because it keeps the secrets and data and only adds new migrations. To use another address, put `DOMAIN=db.example.com` after `sudo`.

4. The script ends by printing `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`. Both are public. Add them to the KickThat project on expo.dev under **Environment variables**, for every build environment. Until they're there, the app hides buddies, groups and backup.

## The AI coach

The setup script asks for a Claude API key. You can press Enter to skip it, and run the script again when you have one. You can make a key at platform.claude.com, and it's a good idea to set a spending limit there too. The key stays on the server and is never in the app. Once it's there, the script also prints `EXPO_PUBLIC_COACH=1` to add on expo.dev. Without that, the app hides the coach.

- **Cost:** about 1 to 2 cents a message. The coach stops for everyone when a month reaches $25, and each person can send 30 messages a day. To change either one:

```sql
update app_private.coach_settings set monthly_limit = 50000000, daily_messages = 30; -- $50, in millionths of a dollar
```

- **Data:** the model needs Claude's standard 30-day retention, so it won't work on an account set to keep nothing. Our server stores only counts and cost.
- **Mistaken refusals:** if a safety check stops the main model, another Claude model answers.
- **Reported replies:** `select * from app_private.coach_reports order by created_at desc;`
- **What it's told:** `functions/coach/rules.ts`. Please have a clinician read it before launch.

## What the server can and can't see

| Thing | Stored | Who can read it |
|---|---|---|
| Name, day count, habit name | Only what the person switches on | Their buddies, and us |
| Notes between buddies | Which ready-made note, for 30 days after the next one is sent | The two buddies, and us |
| Group messages | The words. They stop showing after 90 days, and go for good when the group next gets a message. They also go when their writer leaves | The group, and us |
| Coach | How many messages each person sent today, the month's cost, and replies someone reported. Never what they wrote | Us. Messages pass through to Anthropic |
| Backup | One locked block | Only someone with the recovery code. We can't open it or tell whose it is |

There are no emails, phone numbers or passwords. The app calls functions only, and every table is closed.

## Looking after reports

Apple expects reported messages to be handled within a day. To get an alert for each report, turn on buddies in your own app and allow alerts. Then, in Studio's SQL editor, find yourself and add yourself as a moderator:

```sql
select user_id, name, created_at from public.people where name = 'Your name';
insert into app_private.moderators values ('<your user_id>');
```

To see reports, and to remove someone who breaks the rules:

```sql
select * from app_private.review;
select app_private.ban('<author id>');
```

`ban` takes them out of every group with their messages, and changes those groups' codes. It also remembers their phone when they had alerts on, so turning buddies off and on again won't bring them back. Someone with alerts off can still start over with a new account, but they'd need a new code from a member.

## Limits that protect the server

- 200 new accounts an hour from one internet address. This needs Traefik to see people's real addresses, so after the first setup it's worth a look at the auth log: if everyone shares one address there, please raise `GOTRUE_RATE_LIMIT_ANONYMOUS_USERS` in `docker-compose.kickthat.yml`.
- New backups stop once all backups together pass 20 GB. People who already have one keep saving. The number is in `migrations/0002_backups.sql`.

## Testing

The tests sign in several throwaway phones and check that nobody can get where they shouldn't. Please use a test stack, never the live one:

```bash
KICKTHAT_TEST_URL=http://127.0.0.1:8000 KICKTHAT_TEST_KEY=sb_publishable_... npm run test:server
```

## Before launch

- Nightly copies of the Postgres volume, kept off this server.
- The privacy policy and Apple's privacy answers need to cover names, day counts, messages, push addresses, and coach messages that go to Anthropic.
