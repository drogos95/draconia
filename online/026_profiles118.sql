-- Read-time projection for old saves and new saves. The stored character is never rewritten.
-- The input face is the existing public equipment portrait. Do not merge save data into it.
create or replace function roads.portrait118(face jsonb, hero jsonb)
returns jsonb language sql immutable strict set search_path='' as $portrait118$
 with raw as (
  select case when face->>'wins' ~ '^[0-9]{1,9}$' then (face->>'wins')::int else 0 end as wins,
         case when hero#>>'{road15,tier118}' ~ '^([0-9]|[12][0-9])$' then (hero#>>'{road15,tier118}')::int else 0 end as built,
         case when hero#>>'{road15,home}' ~ '^[0-7]$' then (hero#>>'{road15,home}')::int else 0 end as legacy,
         case when hero->>'property' ~ '^[0-3]$' then (hero->>'property')::int else 0 end as property,
         case when hero->>'beacons' ~ '^[0-5]$' then (hero->>'beacons')::int else 0 end as fires,
         case when hero->>'familiar' ~ '^[0-6]$' then (hero->>'familiar')::int end as pet,
         case hero#>>'{road15,pet}' when '0' then 4 when '1' then 6 when '2' then 5 when '3' then 2 end as companion,
         array[0,1,4,5,10,13,14,17] as stages
 ), capped as (
  select *,
   least(greatest(built,case face->>'race' when '3' then 1 when '4' then 3 when '5' then 5 else 0 end,stages[1+legacy],(array[0,4,5,12])[1+property],case when hero#>>'{held110,property}'='3' then 12 else 0 end),
    (select count(*)::int from unnest(array[1,2,3,4,5,6,7,8,10,12,14,16,18,20,23,26,30,35,40,45,50,60,70,80,90,100,120,150,200]) n where wins>=n)
   ) as tier
  from raw
 )
 select face||jsonb_build_object(
   'fires',fires,'tier118',tier,
   'camp15',(select count(*)::int-1 from unnest(stages) milestone where tier>=milestone),
   'friend15',case when pet=companion
       or (pet<4 and fires>=(array[1,3,5,1])[pet+1])
       or (fires=5 and wins>=case pet when 6 then 6 when 4 then 12 when 5 then 20 end)
     then (array[5,6,3,4,0,2,1])[pet+1] end
 )
 from capped
$portrait118$;
revoke all on function roads.portrait118(jsonb,jsonb) from public,anon,authenticated;

-- The current account selection determines the source. Never fall back to another hero.
create or replace function roads.card118(subject_id integer)
returns jsonb language sql stable strict set search_path='' as $card118$
 select case when a.source='device'
   then roads.portrait118(a.portrait,a.state)
   else roads.portrait118(p.guise,coalesce(c.frame->'state','{}'::jsonb)) end
 from roads.player p
 left join roads.account_hero a on a.pid=p.pid
 left join roads.campaign c on c.pid=p.pid
 where p.pid=subject_id
$card118$;
revoke all on function roads.card118(integer) from public,anon,authenticated;

-- Retain caller checks, server-side permissions, and all unrelated game actions.
do $replace118$
declare
 src text;
 marker text;
begin
 src:=pg_get_functiondef('public.roads_social(text,jsonb)'::regprocedure);
 marker:=$frag$(select case when ah.source='device' then ah.portrait else p.guise end from roads.player p left join roads.account_hero ah on ah.pid=p.pid where p.pid=peer)$frag$;
 if strpos(src,marker)=0 then raise exception 'Unexpected social profile projection'; end if;
 execute replace(src,marker,'roads.card118(peer)');
 src:=pg_get_functiondef('public.roads_world(text,jsonb)'::regprocedure);
 marker:=$frag$'name',p.name,'guise',p.guise,'title',h.title$frag$;
 if strpos(src,marker)=0 then raise exception 'Unexpected world profile projection'; end if;
 execute replace(src,marker,$frag$'name',p.name,'guise',roads.card118(p.pid),'title',h.title$frag$);
end $replace118$;
