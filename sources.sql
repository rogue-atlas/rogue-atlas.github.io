create table public.atlas_sources (
 target text primary key check(length(trim(target)) between 1 and 120),
 monsters text[] not null default '{}' check(cardinality(monsters)<=100 and octet_length(monsters::text)<=6000),
 note text not null default '' check(length(note)<=500),
 revision int not null default 1,
 check(cardinality(monsters)>0 or length(trim(note))>0)
);
alter table public.atlas_sources enable row level security;
revoke all on public.atlas_sources from public, anon, authenticated;
grant select on public.atlas_sources to anon, authenticated;
grant insert, update(monsters,note,revision), delete on public.atlas_sources to authenticated;
create policy read_sources on public.atlas_sources for select to anon, authenticated using (true);
create policy curate_sources on public.atlas_sources for all to authenticated
 using (exists(select 1 from public.atlas_admins where user_id=(select auth.uid())))
 with check (exists(select 1 from public.atlas_admins where user_id=(select auth.uid())));
