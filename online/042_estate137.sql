-- Register an existing residence once, under a name and city chosen by its owner.
-- No bulk publication: a keep can already have titles, funded jobs and vassals.
-- The existing keep127 partial unique index protects both registration paths.
--
-- This is the tier-12 boundary of built118()/homeTier118(): all races reach
-- the title at 16 victories. Older saves may only have a stage or family estate.
-- Only the selected, merged campaign can grant the entitlement, never a look,
-- client argument, snapshot or a stored portrait.
create or replace function roads.eligible137(actor137 int)
returns boolean language sql stable set search_path='' as $eligible$
 select exists (
  select from roads.campaign c
  join roads.account_hero a using(pid)
  join roads.united127 u using(pid)
  cross join lateral (select c.frame->'state' as hero) h
  where c.pid=actor137 and a.source='campaign' and h.hero->'united127'='true'::jsonb
   and jsonb_typeof(h.hero->'k')='number'
   and h.hero->>'k' ~ '^[0-9]{1,9}$' and h.hero->'k'>='16'::jsonb
   and (
    (jsonb_typeof(h.hero#>'{road15,tier118}')='number'
      and h.hero#>>'{road15,tier118}' ~ '^(1[2-9]|2[0-9])$')
    or h.hero#>'{road15,home}' in ('5'::jsonb,'6'::jsonb,'7'::jsonb)
    or h.hero->'property'='3'::jsonb
    or h.hero#>'{held110,property}'='3'::jsonb
   )
 )
$eligible$;
revoke all on function roads.eligible137(int) from public,anon,authenticated;

-- Keep market's existing identity, daily wallet rollover, revision checks,
-- name/city constraints, job payouts, catalog filtering and execute grants.
do $patch137$
declare
 src text:=pg_get_functiondef('roads.market(text,jsonb)'::regprocedure);
 before137 text; after137 text;
begin
 for before137,after137 in values
 ($old$extra int:=0; filter_by text;$old$,
  $new$extra int:=0; filter_by text; eligible137 boolean;$new$),
 ($old$insert into roads.purse(pid) values(me) on conflict do nothing;$old$,
  $new$if op='build' and arg->>'kind'='keep' then
  -- Match Guard and merge127's player -> campaign -> purse lock order.
  perform 1 from roads.player where pid=me for update;
  perform 1 from roads.campaign where pid=me for update;
 end if;
 insert into roads.purse(pid) values(me) on conflict do nothing;$new$),
 ($old$if (op='build' and k='inn' or op='collect' or op='fund' or op='build' and k='keep')$old$,
  $new$eligible137:=roads.eligible137(me);
 -- The new client requests free registration explicitly. A stale quote,
 -- wrong kind or malformed flag must never fall back to a paid purchase.
 if arg ? 'free137' and (arg->'free137'='true'::jsonb and op='build'
    and k='keep' and eligible137) is not true then raise exception 'changed';end if;
 if (op='build' and k='inn' or op='collect' or op='fund' or op='build' and k='keep')$new$),
 ($old$cost:=case k when 'inn' then 60 when 'keep' then 240 end;
   if cost is null or w.coins<cost or w.jobs<(case when k='inn' then 6 else 24 end) then raise exception 'requirements';end if;$old$,
  $new$if k='keep' and eligible137 then
    -- Also protect owners still using an older client.
    cost:=0;
   else
    cost:=case k when 'inn' then 60 when 'keep' then 240 end;
    if cost is null or w.coins<cost or w.jobs<(case when k='inn' then 6 else 24 end) then raise exception 'requirements';end if;
   end if;$new$),
 ($old$return to_jsonb(w)||jsonb_build_object('wins',$old$,
  $new$return to_jsonb(w)||jsonb_build_object('eligible137',eligible137,'wins',$new$)
 loop
  if strpos(src,after137)>0 then continue;end if;
  if cardinality(string_to_array(src,before137))<>2 then
   raise exception 'Unexpected roads.market definition near %',before137;
  end if;
  src:=replace(src,before137,after137);
 end loop;
 execute src;
end $patch137$;
