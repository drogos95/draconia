-- Voluntary cosmetic records. Never used as proof of rank or for payouts.
create table roads.legend(
 pid integer primary key references roads.player(pid) on delete cascade,
 entry bigint generated always as identity unique,
 sex smallint not null check(sex between 0 and 1),
 race smallint not null check(race between 0 and 5),
 law smallint not null check(law in (1,2)),
 inscribed date not null default current_date
);
alter table roads.legend enable row level security;
revoke all on roads.legend from public, anon, authenticated;
create function public.roads_legends(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare me int; appearance jsonb; cursor_id bigint; page jsonb;
begin
 select pid,guise into me,appearance from roads.player where uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 if op='inscribe' then
  if coalesce((appearance->>'wins')::int,0)<200 then raise exception 'rank';end if;
  insert into roads.legend(pid,sex,race,law)
   values(me,(appearance->>'sex')::int,(appearance->>'race')::int,(arg->>'law')::int)
   on conflict(pid) do nothing;
 elsif op='hide' then
  delete from roads.legend where pid=me;
 elsif op is distinct from 'page' then raise exception 'unknown';end if;
 cursor_id:=(arg->>'before')::bigint;
 select coalesce(jsonb_agg(to_jsonb(v) order by v.entry desc),'[]'::jsonb) into page from (
  select d.entry,p.name,d.sex,d.race,d.law,d.inscribed
  from roads.legend d join roads.player p using(pid)
  where cursor_id is null or d.entry<cursor_id order by d.entry desc limit 20
 ) v;
 return jsonb_build_object('mine',exists(select from roads.legend where pid=me),'items',page);
end $$;
revoke all on function public.roads_legends(text,jsonb) from public,anon;
grant execute on function public.roads_legends(text,jsonb) to authenticated;
