-- After 046. Preserve all owners, grants, locked transactions and legacy RPCs.
-- Serialize only the short trim at the end of a post. A page read never
-- takes the room lock. Announcements use the very same retention policy.
create function roads.trim_speech143(room_id int) returns void
language plpgsql security invoker set search_path='' as $trim$
begin
 perform pg_catalog.pg_advisory_xact_lock(143,room_id);
 delete from roads.speech where id in (
  select r.id from roads.speech r where r.channel=room_id
    and r.id < (select m.id from roads.speech m where m.channel=room_id order by m.id desc offset 99 limit 1)
    order by r.id for update skip locked
 );
end $trim$;
revoke all on function roads.trim_speech143(int) from public,anon,authenticated;

-- Keep every other trigger and branch intact. Fail if an earlier migration
-- is missing, rather than replacing a different version of the routines.
do $patch$
declare
 old text; src text; part text;
begin
 old:=pg_get_functiondef('roads.announce120()'::regprocedure);
 part:=$s$ delete from roads.speech where channel=0 and id in
   (select id from roads.speech where channel=0 order by id desc offset 100 limit 20);$s$;
 src:=replace(old,part,' perform roads.trim_speech143(0);');
 if src=old then raise exception 'missing 027 announcement trim';end if;
 execute src;

 old:=pg_get_functiondef('roads.discuss(text,jsonb)'::regprocedure);
 part:=$s$  delete from roads.speech where channel=ch and id in
    (select id from roads.speech where channel=ch order by id desc offset 100 limit 20);$s$;
 if position(part in old)=0 or position('cursor_id bigint;' in old)=0 or
    position('cursor_id:=' in old)=0 then raise exception 'missing chat page';end if;
 src:=replace(replace(old,part,''),'cursor_id bigint;','cursor_id bigint; answer143 jsonb;');
 src:=split_part(src,' cursor_id:=',1);
 if src=old or right(rtrim(src,E' \n'),7)<>'end if;' then raise exception 'unexpected chat page boundary';end if;
 -- Resolve at most 30 portraits exactly once each, outside the trim lock.
 execute src||$s$ cursor_id:=(arg->>'before')::bigint;
 with page143 as materialized (
   select m.id,m.author,m.body,m.posted,m.event120,
     case when m.event120 is null then p.name else 'Система' end as name,
     roads.card118(m.author) as face
   from roads.speech m join roads.player p on p.pid=m.author
   where m.channel=ch and m.posted>=now()-interval '7 days'
     and (cursor_id is null or m.id<cursor_id)
     and not exists(select from roads.silence x where x.viewer=me and x.author=m.author)
   order by m.id desc limit 30
 )
 select coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]'::jsonb) into answer143 from (
  select m.id,m.author,m.name,m.body,m.posted,m.event120,m.event120 is not null as system,
   (m.face->>'sex')::smallint as sex,(m.face->>'race')::smallint as race,
   m.face->'lineage121' as "lineage121",
   (m.face->>'job')::smallint as profession,coalesce((m.face->>'wins')::int,0) as wins,
   (m.face->>'armor')::int as armor,(m.face->>'weapon')::int as weapon
  from page143 m
 ) t;
 if op='post' then perform roads.trim_speech143(ch);end if;
 return answer143;
end $function$$s$;
end $patch$;

-- First response still supports old clients. Keep the owner's offer on the
-- first page even if it is very old. Other rows use a descending ID cursor.
do $patch$
declare src text;
begin
 src:=pg_get_functiondef('public.roads_exchange140(text,jsonb)'::regprocedure);
 if position('offers jsonb;' in src)=0 or position('order by (seller=actor) desc,id desc limit 100' in src)=0
   then raise exception 'missing 046 offer list';end if;
 src:=replace(src,'offers jsonb;','offers jsonb; cursor143 bigint; next143 bigint; count143 bigint;');
 src:=replace(src,$s$ elsif args<>'{}'::jsonb then raise exception 'invalid140';end if;$s$,
 $s$ elsif op='list' and args?'before' then
  if args-'before'<>'{}'::jsonb or jsonb_typeof(args->'before') is distinct from 'number'
     or args->>'before' !~ '^[1-9][0-9]{0,15}$' then raise exception 'invalid140';end if;
  cursor143:=(args->>'before')::bigint;
 elsif args<>'{}'::jsonb then raise exception 'invalid140';end if;$s$);
 if position('cursor143:=' in src)=0 then raise exception 'missing list validation';end if;
 src:=split_part(src,' select coalesce(jsonb_agg(jsonb_build_object(''id'',o.id',1);
 if right(rtrim(src,E' \n'),7)<>'end if;' then raise exception 'unexpected offer boundary';end if;
 execute src||$s$ with page143 as materialized (
   select * from (
    (select * from roads.offer140 where seller=actor and cursor143 is null)
    union all
    (select * from roads.offer140 where seller<>actor and (cursor143 is null or id<cursor143)
     order by id desc limit 100)
   ) b order by (b.seller=actor) desc,b.id desc limit 100
 ), edge143 as (select min(id) as last from page143 where seller<>actor)
 select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'owner',o.seller,'name',p.name,
     'give',o.give,'want',o.want) order by (o.seller=actor) desc,o.id desc),'[]'::jsonb),
   (select count(*) from roads.offer140),
   (select last from edge143 where exists(select from roads.offer140 where seller<>actor and id<last))
 into offers,count143,next143
 from page143 o join roads.player p on p.pid=o.seller;
 return jsonb_build_object('me',actor,'offers',offers,'total',count143,'next',next143,'sea',bit_count(remaining::bit(15)))||
  case when reward is null then '{}'::jsonb else jsonb_build_object('prize',reward) end;
end $function$$s$;
end $patch$;

-- The inventory, trading and order screens do not render the rich list.
-- Only those clients opt out. Keep the original ranked response by default.
do $patch$
declare src text;
begin
 src:=pg_get_functiondef('public.roads_trade114(text,jsonb)'::regprocedure);
 if position(' with reserved as (' in src)=0 or position('from ranked mine114 where mine114.pid=me;' in src)=0
   then raise exception 'missing trading board';end if;
 src:=replace(src,' with reserved as (',$s$ if arg->'ranking'='false'::jsonb then
  rich:='[]'::jsonb;
  select coalesce(sum(x.price*x.lots*sizes[x.good+1]),0) into escrow
   from roads.orders114 x where x.pid=me and x.buy;
  escrow:=escrow+coalesce((select sum(a.price*5) from roads.auction113 a where a.bidder=me),0)
    +coalesce((select sum(l.price) from roads.art_lots114 l where l.bidder=me),0);
  total:=w.coins::bigint*5+w.change114+escrow;
 else
 with reserved as ($s$);
 src:=replace(src,'from ranked mine114 where mine114.pid=me;', 'from ranked mine114 where mine114.pid=me; end if;');
 execute src;
end $patch$;

-- In expedition actions i is the party ID, not a second player's ID.
-- Hold the actor's revision stable, allowing result rows to reference
-- a party member while that same member waits for the expedition lock.
do $patch$
declare src text; old text;
begin
 old:=pg_get_functiondef('public.roads_saga(text,jsonb)'::regprocedure);
 src:=replace(old,$s$  perform pid from roads.citizen where pid in(me,i) order by pid for update;$s$,
 $s$  if a in ('gather','enter','finish') then
   perform pid from roads.citizen where pid=me for no key update;
  else
   perform pid from roads.citizen where pid in(me,i) order by pid for update;
  end if;$s$);
 if src=old then raise exception 'unexpected saga locks';end if;
 -- A second party member can submit finish after the first has committed.
 -- Return the resolved board to that member without another write or reward.
 old:=src;
 src:=replace(src,$s$  elsif a='finish' then
   select * into strict raid from roads.expedition where id=i and day=d and outcome is null for update;$s$,
 $s$  elsif a='finish' then
   select * into raid from roads.expedition where id=i and day=d for update;
   if not found then raise exception 'changed';end if;
   if raid.outcome is not null then
    if not exists(select from roads.saga where pid=me and day=d and target=i and kind='party') then raise exception 'requirements';end if;
    return public.roads_saga('raid','{}'::jsonb);
   end if;$s$);
 if src=old then raise exception 'unexpected saga finish';end if;
 execute src;
end $patch$;
