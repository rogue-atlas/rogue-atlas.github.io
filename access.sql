create table public.atlas_access (
 id integer primary key check(id=1),
 revision integer not null default 1 check(revision>0),
 entrances jsonb not null default '[]'::jsonb check(jsonb_typeof(entrances)='array' and jsonb_array_length(entrances)<=150 and octet_length(entrances::text)<1500000)
);
insert into public.atlas_access(id) values(1);
alter table public.atlas_access enable row level security;
revoke all on public.atlas_access from public, anon, authenticated;
grant select on public.atlas_access to anon, authenticated;
grant update(revision,entrances) on public.atlas_access to authenticated;
create policy read_access on public.atlas_access for select to anon,authenticated using(true);
create policy edit_access on public.atlas_access for update to authenticated
 using(exists(select 1 from public.atlas_admins where user_id=(select auth.uid())))
 with check(exists(select 1 from public.atlas_admins where user_id=(select auth.uid())));
