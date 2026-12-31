-- Apply once with the Supabase SQL editor, never with a browser credential.
begin;
create table public.atlas_admins (
 user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.atlas_builds (
 slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=80),
 summary text not null default '' check (length(summary)<=200),
 build jsonb not null check (jsonb_typeof(build)='object' and
  coalesce(length(trim(build->>'name')),0) between 1 and 64 and
  coalesce(jsonb_array_length(build->'gear'),0)=7 and octet_length(build::text)<=18000),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.atlas_admins enable row level security;
alter table public.atlas_builds enable row level security;
revoke all on public.atlas_admins,public.atlas_builds from public,anon,authenticated;
grant select on public.atlas_admins to authenticated;
grant select on public.atlas_builds to anon,authenticated;
grant delete on public.atlas_builds to authenticated;
grant insert(slug,build,summary,published),update(build,summary,published) on public.atlas_builds to authenticated;
create policy own_membership on public.atlas_admins for select to authenticated
 using (user_id=(select auth.uid()));
create policy published_only on public.atlas_builds for select to anon,authenticated
 using (published);
create policy curator on public.atlas_builds for all to authenticated
 using (exists(select 1 from public.atlas_admins where user_id=(select auth.uid())))
 with check (exists(select 1 from public.atlas_admins where user_id=(select auth.uid())));
commit;
-- After creating a verified user via Auth, grant access by UUID in the SQL editor.
-- insert into public.atlas_admins(user_id) values ('ADMIN-USER-UUID');
