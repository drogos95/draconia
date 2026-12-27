-- A posted offer holds exactly one spare copy outside the campaign.
create table roads.offer140 (
 id bigint generated always as identity primary key,
 seller int not null unique references roads.player(pid) on delete cascade,
 give smallint not null check(give between 0 and 95 or give between 104 and 119),
 want smallint not null check(want between 0 and 95 or want between 104 and 119),
 check(give<>want)
);
create table roads.salvage140 (
 pid int primary key references roads.player(pid) on delete cascade,
 claimed int not null check(claimed between 0 and 32767)
);
alter table roads.offer140 enable row level security;
alter table roads.salvage140 enable row level security;
revoke all on roads.offer140,roads.salvage140 from public,anon,authenticated;
revoke all on sequence roads.offer140_id_seq from public,anon,authenticated;

-- Keep upgrades and equipment attached to the original. Never replace a malformed
-- inventory with an empty one. A missing pre-1.40 inventory is initialized lazily.
create function roads.adjust_jewel140(j jsonb,item int,delta int)
returns jsonb language plpgsql immutable set search_path='' as $fn$
declare
 key140 text:=item::text; qty int; has_item bool; revision bigint;
begin
 if j is null then j:='{"owned":[],"copies":{},"levels":{}}';end if;
 if jsonb_typeof(j->'owned') is distinct from 'array'
  or jsonb_typeof(j->'copies') is distinct from 'object'
  or coalesce(j->>'rev','0') !~ '^[0-9]{1,13}$'
  or delta not in (-1,1) then raise exception 'inventory140';end if;
 has_item:=(j->'owned') @> jsonb_build_array(item);
 if (j->'copies')?key140 and (not has_item or
    jsonb_typeof(j->'copies'->key140) is distinct from 'number' or
    j->'copies'->>key140 !~ '^[0-9]{1,3}$') then raise exception 'inventory140';end if;
 qty:=coalesce((j->'copies'->>key140)::int,0);
 if delta=-1 and qty=0 then raise exception 'copy140';end if;
 if delta=1 and qty>=999 then raise exception 'full140';end if;
 if not has_item then
  -- An unowned item has no upgrade record in a valid campaign.
  if (j->'levels')?key140 then raise exception 'inventory140';end if;
  j:=jsonb_set(j,'{owned}',(j->'owned')||jsonb_build_array(item));
 elsif qty+delta=0 then
  j:=j#-array['copies',key140];
 else
  j:=jsonb_set(j,array['copies',key140],to_jsonb(qty+delta));
 end if;
 if delta=1 then j:=jsonb_set(j,'{recent}',to_jsonb(item));end if;
 revision:=coalesce((j->>'rev')::bigint,0)+1;
 return jsonb_set(j,'{rev}',to_jsonb(revision));
end $fn$;
revoke all on function roads.adjust_jewel140(jsonb,int,int) from public,anon,authenticated;

create function public.roads_exchange140(op text default 'list',args jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare
 gates constant int[]:=array[0,0,1,2,4,8,12,20,35,50,90,150,0,0,10];
 rarity constant int[]:=array[1,1,2,2,3,3,4,4,4,5,5,6,0,2,4];
 actor int; peer int; listing roads.offer140; entry record; mine jsonb; theirs jsonb;
 wins int; peer_wins int; reward int; remaining int; n int; offers jsonb;
begin
 if jsonb_typeof(args) is distinct from 'object' or op is null or
  op not in ('list','offer','cancel','accept','sea') then raise exception 'invalid140';end if;
 select p.pid into actor from roads.player p join auth.users u on u.id=p.uid
 join roads.account_hero a on a.pid=p.pid join roads.campaign c on c.pid=p.pid
 where p.uid=auth.uid() and u.is_anonymous is false and a.source='campaign'
 and jsonb_typeof(c.frame#>'{state,k}')='number' and c.frame#>>'{state,k}' ~ '^[0-9]{1,9}$';
 if actor is null then raise exception 'profile';end if;

 if op='offer' then
  if jsonb_typeof(args->'give') is distinct from 'number' or args->>'give' !~ '^[0-9]{1,3}$'
   or jsonb_typeof(args->'want') is distinct from 'number' or args->>'want' !~ '^[0-9]{1,3}$'
   or args-'give'-'want'<>'{}'::jsonb then raise exception 'invalid140';end if;
  listing.give:=(args->>'give')::int; listing.want:=(args->>'want')::int;
  if listing.give=listing.want or listing.give>119 or listing.want>119
   or listing.give between 96 and 103 or listing.want between 96 and 103
   or rarity[listing.give/8+1]<>rarity[listing.want/8+1] then raise exception 'invalid140';end if;
 elsif op in ('accept','cancel') then
  if jsonb_typeof(args->'id') is distinct from 'number' or args->>'id' !~ '^[1-9][0-9]{0,15}$'
    or args-'id'<>'{}'::jsonb then raise exception 'invalid140';end if;
  select * into listing from roads.offer140 where id=(args->>'id')::bigint;
  if not found then raise exception 'stale140';end if;
  if (op='cancel')<>(listing.seller=actor) then raise exception 'owner140';end if;
  if op='accept' then peer:=listing.seller;end if;
 elsif args<>'{}'::jsonb then raise exception 'invalid140';end if;

 if op<>'list' then
  -- Always use public player-number order. Recheck the exact listing after
  -- locking; a cancelled offer can never be mistaken for its replacement.
  perform p.pid from roads.player p where p.pid in (actor,peer) order by p.pid for update;
  if op in ('accept','cancel') then
   perform 1 from roads.offer140 where id=listing.id for update;
   if not found then raise exception 'stale140';end if;
  elsif op='offer' and exists(select from roads.offer140 where seller=actor) then
   raise exception 'already140';
  end if;
  for entry in
   select c.pid,c.frame->'state' as hero from roads.campaign c join roads.account_hero a using(pid)
   where c.pid in (actor,peer) and a.source='campaign'
   order by c.pid for update of c for share of a
  loop
   if jsonb_typeof(entry.hero->'k') is distinct from 'number' or entry.hero->>'k' !~ '^[0-9]{1,9}$'
    then raise exception 'profile';end if;
   if entry.hero->>'e' is not null or entry.hero->>'night126' is not null or entry.hero->>'dead'='true'
    then raise exception 'busy140';end if;
   if entry.pid=actor then wins:=(entry.hero->>'k')::int;mine:=entry.hero->'jewels140';
   else peer_wins:=(entry.hero->>'k')::int;theirs:=entry.hero->'jewels140';end if;
  end loop;
  if wins is null or (op='accept' and peer_wins is null) then raise exception 'profile';end if;
 end if;

 -- The verified fleet sets one bit per new landing. No client-supplied voyage
 -- details are accepted. A full inventory leaves the reward unspent.
 select coalesce(f.finds,0) & ~coalesce(s.claimed,0) into remaining
 from (select actor as pid) p left join roads.fleet138 f using(pid) left join roads.salvage140 s using(pid);
 if op='sea' then
  if wins<1 then raise exception 'rank140';end if;
  if remaining=0 then raise exception 'empty140';end if;
  select i into n from generate_series(0,14) i where (remaining & (1<<i))<>0 order by i limit 1;
  reward:=16+n%8;
  mine:=roads.adjust_jewel140(mine,reward,1);
  insert into roads.salvage140 as s(pid,claimed) values(actor,1<<n)
   on conflict(pid) do update set claimed=s.claimed|excluded.claimed;
  remaining:=remaining & ~(1<<n);
 elsif op='offer' then
  if wins<greatest(gates[listing.give/8+1],gates[listing.want/8+1]) then raise exception 'rank140';end if;
  mine:=roads.adjust_jewel140(mine,listing.give,-1);
  insert into roads.offer140(seller,give,want) values(actor,listing.give,listing.want);
 elsif op='cancel' then
  if wins<gates[listing.give/8+1] and not coalesce((mine->'owned') @> jsonb_build_array(listing.give),false)
   then raise exception 'rank140';end if;
  mine:=roads.adjust_jewel140(mine,listing.give,1);
  delete from roads.offer140 where id=listing.id;
 elsif op='accept' then
  if wins<gates[listing.give/8+1] or peer_wins<gates[listing.want/8+1] then raise exception 'rank140';end if;
  mine:=roads.adjust_jewel140(mine,listing.want,-1);
  mine:=roads.adjust_jewel140(mine,listing.give,1);
  theirs:=roads.adjust_jewel140(theirs,listing.want,1);
  update roads.campaign set frame=jsonb_set(frame,'{state,jewels140}',theirs),
   rev=rev+1,changed=clock_timestamp() where pid=peer;
  delete from roads.offer140 where id=listing.id;
 end if;
 if op<>'list' then
  update roads.campaign set frame=jsonb_set(frame,'{state,jewels140}',mine),
    rev=rev+1,changed=clock_timestamp() where pid=actor;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'owner',o.seller,'name',p.name,
    'give',o.give,'want',o.want) order by o.id desc),'[]'::jsonb) into offers
 from (select * from roads.offer140 order by (seller=actor) desc,id desc limit 100) o
 join roads.player p on p.pid=o.seller;
 return jsonb_build_object('me',actor,'offers',offers,'sea',bit_count(remaining::bit(15)))||
   case when reward is null then '{}'::jsonb else jsonb_build_object('prize',reward) end;
end $fn$;
revoke all on function public.roads_exchange140(text,jsonb) from public,anon;
grant execute on function public.roads_exchange140(text,jsonb) to authenticated;
