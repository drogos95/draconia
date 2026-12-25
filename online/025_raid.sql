-- One support slot for the entire Kyiv day. It cannot collect a prize, be
-- blessed, transfer goods or disappear when the original sponsor leaves.
create table roads.support115 (
 day date primary key, role integer not null check(role between 0 and 2)
);
alter table roads.support115 enable row level security;
revoke all on roads.support115 from public,anon,authenticated;
alter table roads.raid113 add column iron115 boolean not null default false
 check(not iron115 or claimed);

-- A role counters a different threat each day, irrespective of rank. Include
-- support in the role counts only. The participant list contains players.
create function roads.formation115(d date)
returns table(counts integer[],won boolean,weak integer,helper integer,bonus boolean)
language sql stable set search_path='' as $formation$
 with roles as (
  select x.role,false as hired from roads.raid113 x where x.day=d
  union all select h.role,true from roads.support115 h where h.day=d
 ), formation as (
  select array[count(*) filter(where role=0),count(*) filter(where role=1),
               count(*) filter(where role=2)]::int[] as totals,
         count(distinct role)>=2 as victory,(d-date '2000-01-01')%3 as target,
         max(role) filter(where hired) as reinforcement
  from roles
 )
 select totals,victory,target,reinforcement,victory and totals[target+1]>0 from formation
$formation$;
revoke all on function roads.formation115(date) from public,anon,authenticated;

-- Preserve the account, legacy settlements, grants and disabled 1.13 trading
-- operations. Abort on a mismatched baseline rather than partially installing.
do $patch$
declare
 src text:=pg_get_functiondef('public.roads_exchange113(text,jsonb)'::regprocedure);
 pair text[];
begin
 foreach pair slice 1 in array array[
  [$old$own_role int; collected bool; counts int[]; won bool; now_at timestamptz;$old$,
   $new$own_role int; collected bool; counts int[]; won bool; now_at timestamptz;
 weak115 int; helper115 int; iron_given115 bool; bonus115 bool;$new$],
  [$old$'board','harvest','iron','deliver','cancel','raid','claim','bless'$old$,
   $new$'board','harvest','iron','deliver','cancel','raid','claim','bless','hire'$new$],
  [$old$skipn:=least(100000,greatest(0,(arg->>'offset')::int));$old$,
   $new$skipn:=least(100000,greatest(0,(arg->>'offset')::int));
 -- Serialize join, hire and claim for this day before acquiring any purse.
 -- The existing day/revision check is performed after both locks.
 if op in ('raid','hire','claim') then
  perform pg_catalog.pg_advisory_xact_lock(115,d-date '2000-01-01');
 end if;$new$],
  [$old$elsif op='claim' then
   if jsonb_typeof(arg->'torch') is distinct from 'boolean' then raise exception 'requirements';end if;
   use_torch:=(arg->>'torch')::bool;
   if (use_torch and s.stock[3]<1) or (select count(distinct role) from roads.raid113 where day=d)<2 then raise exception 'requirements';end if;
   update roads.raid113 set claimed=true where day=d and pid=me and not claimed;
   if not found then raise exception 'requirements';end if;$old$,
   $new$elsif op='hire' then
   select role into own_role from roads.raid113 where pid=me and day=d and not claimed;
   if not found then raise exception 'requirements';end if;
   select f.won,f.helper,f.weak into won,helper115,weak115 from roads.formation115(d) f;
   if won or helper115 is not null then raise exception 'changed';end if;
   if jsonb_typeof(arg->'role') is distinct from 'number' or arg->>'role' !~ '^[012]$'
    then raise exception 'requirements';end if;
   n:=(arg->>'role')::int;
   if n=own_role or (weak115<>own_role and n<>weak115) then raise exception 'requirements';end if;
   insert into roads.support115(day,role) values(d,n);
   perform roads.move114(me,4,-1);
   perform roads.move114(me,6,-1);
  elsif op='claim' then
   if jsonb_typeof(arg->'torch') is distinct from 'boolean' then raise exception 'requirements';end if;
   use_torch:=(arg->>'torch')::bool;
   select f.won,f.bonus into won,bonus115 from roads.formation115(d) f;
   if (use_torch and s.stock[3]<1) or not won then raise exception 'requirements';end if;
   update roads.raid113 set claimed=true,iron115=bonus115 where day=d and pid=me and not claimed;
   if not found then raise exception 'requirements';end if;
   if bonus115 then perform roads.move114(me,3,1);end if;$new$],
  [$old$select role,claimed into own_role,collected from roads.raid113 where day=d and pid=me;
 select array[count(*) filter(where role=0),count(*) filter(where role=1),count(*) filter(where role=2)]::int[],
 count(distinct role)>=2 into counts,won from roads.raid113 where day=d;$old$,
   $new$select role,claimed,iron115 into own_role,collected,iron_given115 from roads.raid113 where day=d and pid=me;
 select f.counts,f.won,f.weak,f.helper,f.bonus into counts,won,weak115,helper115,bonus115 from roads.formation115(d) f;$new$],
  [$old$'claimed',coalesce(collected,false)$old$,
   $new$'claimed',coalesce(collected,false),
    'weak',weak115,'helper',helper115,'bonus',bonus115,'iron',coalesce(iron_given115,false),
    'grain',coalesce((select grain from roads.guild114 where pid=me),0)$new$]
 ] loop
  if cardinality(string_to_array(src,pair[1]))<>2 then
   raise exception 'Unexpected roads_exchange113 version at %',left(pair[1],48);
  end if;
  src:=replace(src,pair[1],pair[2]);
 end loop;
 execute src;
end $patch$;
