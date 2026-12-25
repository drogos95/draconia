-- Campaign and trade share one balance. The original server rows and the
-- pre-cutover device snapshot are private and never used as spendable balances.
create table roads.legacy127(
 pid int primary key references roads.player(pid) on delete cascade,
 original jsonb not null,version bigint not null, cut timestamptz not null default now()
);
create table roads.united127(
 pid int primary key references roads.player(pid) on delete cascade,
 original jsonb not null, joined timestamptz not null default now()
);
alter table roads.legacy127 enable row level security;
alter table roads.united127 enable row level security;
revoke all on roads.legacy127,roads.united127 from public,anon,authenticated;
insert into roads.legacy127(pid,original,version)
 select pid,state,rev from roads.account_hero where source='device' and jsonb_typeof(state)='object';

-- Stored currency has a base-5 major component. The remainder is already
-- denominated in gold. Escrow, bank deposits, credit and unclaimed income
-- stay in their own rows and are never counted as spendable.
create function roads.merge127(who127 int) returns void language plpgsql
 security definer set search_path='' as $merge$
declare
 c roads.campaign; p roads.purse; h roads.guild114; store roads.stores113;
 u roads.citizen; hero jsonb; logs127 int; items int[]; cash127 bigint;
 herbs127 int; grain127 int; i int; work jsonb; due timestamptz; oldq jsonb;
begin
 if exists(select from roads.united127 where pid=who127) then return;end if;
 perform pid from roads.player where pid=who127 for update;
 select * into c from roads.campaign where pid=who127 for update;
 if c.pid is null or not exists(select from roads.account_hero where pid=who127 and source='campaign')
   or exists(select from roads.united127 where pid=who127) then return; end if;
 hero:=c.frame->'state';
 if hero->>'g' is null or coalesce(hero->>'night126','')<>'' then return; end if;
 insert into roads.purse(pid) values(who127) on conflict do nothing;
 insert into roads.stores113(pid) values(who127) on conflict do nothing;
 insert into roads.guild114(pid) values(who127) on conflict do nothing;
 insert into roads.citizen(pid,residence) values(who127,(hero->>'zone')::int) on conflict do nothing;
 select * into strict p from roads.purse where pid=who127 for update nowait;
 select * into strict store from roads.stores113 where pid=who127 for update nowait;
 select * into strict h from roads.guild114 where pid=who127 for update nowait;
 select * into strict u from roads.citizen where pid=who127 for update nowait;
 select coalesce(jsonb_agg(to_jsonb(a) order by a.ends),'[]') into oldq from roads.queue114 a where pid=who127;
 cash127:=p.coins::bigint*5+p.change114+(hero->>'g')::bigint;
 items:=store.stock||array[h.stone,h.grain];
 for i in 1..7 loop
  items[i]:=items[i]+coalesce((hero->'stock114'->>(i-1))::int,0);
 end loop;
 logs127:=coalesce((hero#>>'{road15,build}')::int,0);
 items[1]:=items[1]+10*logs127;
 grain127:=items[7]+u.stock[1]+coalesce((hero->>'grain')::int,0);
 herbs127:=u.stock[2]+coalesce((hero->>'herbs')::int,0);
 if cash127 not between 0 and 10737418239 or 1000000000<any(items) or 0>any(items)
  or grain127 not between 0 and 1000000000 or herbs127 not between 0 and 1000000000
  or jsonb_typeof(coalesce(hero->'queue114','[]'))<>'array' then raise exception 'range127';end if;
 if logs127>0 then hero:=jsonb_set(hero,'{road15,build}','0');end if;
 -- Absolute readiness including batches that finished while the player was away.
 for work in select value from jsonb_array_elements(hero->'queue114') loop
  due:=to_timestamp((work->>'end')::bigint/1000.0);
  while exists(select from roads.queue114 where pid=who127 and ends=due) loop
   due:=due+interval '1 microsecond';
  end loop;
  insert into roads.queue114(pid,good,ends) values(who127,(work->>'good')::int,due);
 end loop;
 update roads.purse set coins=(cash127/5)::int,change114=(cash127%5)::int,rev=rev+1 where pid=who127;
 update roads.stores113 set stock=items[1:5] where pid=who127;
 update roads.guild114 set stone=items[6],grain=grain127,
   xp=greatest(xp,case when hero->>'sawmill114'='true' or hero->>'quarry114'='true' then 12 else 0 end),
   timber=timber+least(coalesce((hero->>'ownWood114')::int,0),coalesce((hero#>>'{stock114,0}')::int,0)),
   sold=least(2,case when stamp=roads.today() then sold else 0 end+
    case when replace(hero#>>'{daily114,day}','-','')=to_char(roads.today(),'YYYYMMDD') then coalesce((hero#>>'{daily114,sold}')::int,0) else 0 end),
   contracts=case when stamp=roads.today() then contracts else 0 end,stamp=roads.today()
   where pid=who127;
 update roads.citizen set stock[1]=grain127,stock[2]=herbs127,rev=rev+1 where pid=who127;
 -- A public branch created before the change remains attached to its city.
 hero:=hero||jsonb_build_object('innPublic127',coalesce((select jsonb_object_agg(zone,title)
    from roads.venue where pid=who127 and kind='inn'),'{}'::jsonb));
 items[7]:=0;
 hero:=hero||jsonb_build_object('g',cash127,'stock114',items,'grain',grain127,'herbs',herbs127,
   'queue114','[]'::jsonb,'ownWood114',(select timber from roads.guild114 where pid=who127),'united127',true);
 update roads.campaign set frame=jsonb_set(frame,'{state}',hero),rev=rev+1 where pid=who127;
 insert into roads.united127(pid,original) values(who127,jsonb_build_object(
    'campaign',to_jsonb(c),'wallet',to_jsonb(p),'inventory',to_jsonb(store),'guild',to_jsonb(h),'citizen',to_jsonb(u),'queue',oldq));
end $merge$;
revoke all on function roads.merge127(int) from public,anon,authenticated;

-- Campaign commands, including bank and night, already use optimistic
-- revisions. Materialize their balances for all existing market procedures.
-- Only outer writes propagate. Nested mirror writes are not new payments.
create function roads.out127() returns trigger language plpgsql security definer set search_path='' as $out$
declare
 a jsonb:=old.frame->'state'; b jsonb:=new.frame->'state'; bag int[];
 cash127 bigint; grain127 int; herbs127 int; lumber int;
begin
 if pg_trigger_depth()>1 or not exists(select from roads.united127 where pid=new.pid) then return new; end if;
 if new.rev<=old.rev then raise exception 'stale';end if;
 if (a->'g',a->'stock114',a->'grain',a->'herbs',a->'ownWood114') is not distinct from
    (b->'g',b->'stock114',b->'grain',b->'herbs',b->'ownWood114') then return new; end if;
 cash127:=(b->>'g')::bigint;
 if cash127 is null or cash127 not between 0 and 10737418239 then raise exception 'range127';end if;
 perform pid from roads.purse where pid=new.pid for update nowait;
 update roads.purse set coins=(cash127/5)::int,change114=(cash127%5)::int,rev=rev+1
  where pid=new.pid and coins::bigint*5+change114=(a->>'g')::bigint;
 if not found then raise exception 'stale';end if;
 if (a->'stock114',a->'grain',a->'herbs',a->'ownWood114') is not distinct from
    (b->'stock114',b->'grain',b->'herbs',b->'ownWood114') then return new; end if;
 bag:=array(select coalesce((b->'stock114'->>i)::int,0) from generate_series(0,5) i);
 grain127:=coalesce((b->>'grain')::int,0);herbs127:=coalesce((b->>'herbs')::int,0);
 lumber:=coalesce((b->>'ownWood114')::int,0);
 if coalesce((b#>>'{stock114,6}')::int,0)<>0 or grain127 not between 0 and 1000000000
   or herbs127 not between 0 and 1000000000 or lumber not between 0 and bag[1] then raise exception 'range127';end if;
 perform pid from roads.stores113 where pid=new.pid for update nowait;
 perform pid from roads.guild114 where pid=new.pid for update nowait;
 perform pid from roads.citizen where pid=new.pid for update nowait;
 update roads.stores113 set stock=bag[1:5] where pid=new.pid and stock<>bag[1:5];
 update roads.guild114 set stone=bag[6],grain=grain127,timber=lumber
   where pid=new.pid and (stone,grain,timber) is distinct from (bag[6],grain127,lumber);
 update roads.citizen set stock[1]=grain127,stock[2]=herbs127,rev=rev+1
   where pid=new.pid and (stock[1],stock[2]) is distinct from (grain127,herbs127);
 return new;
exception when lock_not_available then raise exception 'stale';
end $out$;
revoke all on function roads.out127() from public,anon,authenticated;
create trigger unified127 after update of frame on roads.campaign for each row execute function roads.out127();

-- All other writers (including remote fills, auction refunds and city
-- contracts) invalidate the open campaign frame in the same transaction.
create function roads.in127() returns trigger language plpgsql security definer set search_path='' as $in$
declare hero jsonb; snapshot jsonb; money127 bigint; bag int[]; grain127 int; herbs127 int; lumber int; nrev bigint;
begin
 if pg_trigger_depth()>1 or not exists(select from roads.united127 where pid=new.pid) then return new;end if;
 select frame->'state' into strict hero from roads.campaign where pid=new.pid for update nowait;
 snapshot:=hero;
 if tg_table_name='purse' then
  money127:=new.coins::bigint*5+new.change114;
  if hero->>'night126' is not null and money127<(hero->>'g')::bigint then raise exception 'asleep';end if;
  hero:=jsonb_set(hero,'{g}',to_jsonb(money127));
 else
  if tg_table_name='citizen' then
   grain127:=new.stock[1];herbs127:=new.stock[2];
   if grain127 is distinct from old.stock[1] then
    perform pid from roads.guild114 where pid=new.pid for update nowait;
    update roads.guild114 set grain=grain127 where pid=new.pid;
   end if;
   if (new.stock[1],new.stock[2]) is distinct from (old.stock[1],old.stock[2]) then
    perform pid from roads.purse where pid=new.pid for update nowait;
    update roads.purse set rev=rev+1 where pid=new.pid;
   end if;
  elsif tg_table_name='guild114' then
   if new.grain is distinct from old.grain then
    perform pid from roads.citizen where pid=new.pid for update nowait;
    update roads.citizen set stock[1]=new.grain,rev=rev+1 where pid=new.pid;
   end if;
  end if;
  select v.stock||array[h.stone,0],h.grain,u.stock[2],h.timber into strict bag,grain127,herbs127,lumber
    from roads.stores113 v join roads.guild114 h using(pid) join roads.citizen u using(pid) where v.pid=new.pid;
  if 1000000000<any(bag) or grain127 not between 0 and 1000000000 or herbs127 not between 0 and 1000000000
     then raise exception 'range127';end if;
  hero:=hero||jsonb_build_object('stock114',bag,'grain',grain127,'herbs',herbs127,'ownWood114',lumber,
   'firstGrain',least(grain127,coalesce((hero->>'firstGrain')::int,0)),
   'firstHerbs',least(herbs127,coalesce((hero->>'firstHerbs')::int,0)));
 end if;
 if hero is distinct from snapshot then
  update roads.campaign set frame=jsonb_set(frame,'{state}',hero),rev=rev+1 where pid=new.pid returning rev into nrev;
  if hero->>'night126' is not null then update roads.rest126 set rev=nrev where id=(hero->>'night126')::int and pid=new.pid and ended is null;end if;
 end if;
 return new;
exception when lock_not_available then raise exception 'changed';
end $in$;
revoke all on function roads.in127() from public,anon,authenticated;
create trigger zz_in127 after update of coins,change114 on roads.purse for each row when
  (new.coins<>old.coins or new.change114<>old.change114) execute function roads.in127();
create trigger zz_in127 after update of stock on roads.stores113 for each row when
  (new.stock<>old.stock) execute function roads.in127();
create trigger zz_in127 after update of grain,stone,timber on roads.guild114 for each row when
  (new.grain<>old.grain or new.stone<>old.stone or new.timber<>old.timber) execute function roads.in127();
create trigger zz_in127 after update of stock on roads.citizen for each row when
  (new.stock<>old.stock) execute function roads.in127();
-- The service validates the session and replays the frozen server copy using
-- current campaign rules. The client can only confirm a revision, never submit
-- its own frame, items or gold. Leave a newer or conflicting save untouched.
create function public.roads_unite127(owner_id uuid, expected bigint default null, draft jsonb default null)
 returns jsonb language plpgsql security definer set search_path='' as $join$
declare actor127 int; a roads.account_hero; c roads.campaign; v jsonb; prior jsonb; look127 jsonb;
begin
 select pid into strict actor127 from roads.player where uid=owner_id for update;
 select * into a from roads.account_hero where pid=actor127 for update;
 select * into c from roads.campaign where pid=actor127 for update;
 if a.source='campaign' then
  perform roads.merge127(actor127);
  return public.roads_frame(owner_id);
 end if;
 if expected is null or a.source is distinct from 'device' or a.rev<>expected or
    (c.pid is not null and c.frame is distinct from '{"retired176":true}'::jsonb) then raise exception 'changed'; end if;
 select original into prior from roads.legacy127 where pid=actor127 and version=expected;
 if prior is null or a.state is distinct from prior or prior->>'night126' is not null then raise exception 'changed';end if;
 if draft is null then return jsonb_build_object('legacy127',prior);end if;
 v:=draft->'state';look127:=draft->'look';
 if (v->'k'=prior->'k' and v->'l'=prior->'l' and v->'g'=prior->'g'
  and look127->'wins'=v->'k' and look127->'level'=v->'l' and v->'r'=prior->'r'
  and v->'sex70'=prior->'sex70' and v->'c'=prior->'c'
  and (v->>'g')::bigint>=0 and (v->>'zone')::int between 0 and 4) is not true
  then raise exception 'invalid frame'; end if;
 update roads.account_hero set source='campaign',rev=rev+1,state=null,portrait=null,changed=clock_timestamp() where pid=actor127;
 insert into roads.campaign(pid,rev,frame) values(actor127,coalesce(c.rev,0)+1,draft)
  on conflict(pid) do update set rev=excluded.rev,frame=excluded.frame,changed=clock_timestamp();
 update roads.player set guise=look127 where pid=actor127;
 perform roads.merge127(actor127);
 if not exists(select from roads.united127 where pid=actor127) then raise exception 'changed';end if;
 return jsonb_build_object('joined',true);
exception when lock_not_available then raise exception 'stale';
end $join$;
revoke all on function public.roads_unite127(uuid,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.roads_unite127(uuid,bigint,jsonb) to service_role;

-- A public inn is the same branch as the proprietor's campaign inn in
-- this city. Publishing a legacy branch requires choosing a public name.
-- Never publish private names, stories or guest data as part of a migration.
create function roads.till127(hero jsonb) returns bigint language sql immutable set search_path='' as $total$
 select coalesce((hero->>'cash')::bigint,0)+coalesce((select sum((x->>'cash')::bigint)
   from jsonb_array_elements(coalesce(hero->'branches','[]')) with ordinality e(x,i)
   where i-1 is distinct from (hero->>'inCity')::int and coalesce((x->>'tav')::int,0)>0),0)::bigint
$total$;
revoke all on function roads.till127(jsonb) from public,anon,authenticated;
create function public.roads_hall127(op text,arg jsonb default '{}') returns jsonb
 language plpgsql security definer set search_path='' as $hall$
declare actor127 int; c roads.campaign; a roads.account_hero; h jsonb; w roads.purse; v roads.venue;
 branch jsonb; i int; z int; need int; cost int; family bigint; rooms bigint; meals bigint; price bigint;
 zeroes jsonb:='{"cash":0,"carried":0,"qualityPay":0,"cupSold":0,"cupGross":0,"inMeals":0,"inTips":0,"inCosts":0,"served":0,"stays":0}';
begin
 if op is null or op not in ('terms','till','collect','open') or jsonb_typeof(arg) is distinct from 'object' or octet_length(arg::text)>512
 then raise exception 'requirements';end if;
 select pid into actor127 from roads.player where uid=auth.uid() for update;
 if actor127 is null then raise exception 'profile';end if;
 select * into a from roads.account_hero where pid=actor127;
 select * into c from roads.campaign where pid=actor127 for update;
 select * into w from roads.purse where pid=actor127 for update nowait;
 if op='terms' then
  return jsonb_build_object('eligible',a.source='device' and (c.pid is null or c.frame='{"retired176":true}'::jsonb)
    and exists(select from roads.legacy127 where pid=actor127 and version=a.rev and original=a.state),
    'rev',a.rev,'balance',coalesce(w.coins::bigint*5+w.change114,0));
 end if;
 h:=c.frame->'state';
 if a.source is distinct from 'campaign' or not exists(select from roads.united127 where pid=actor127)
  or h->>'night126' is not null or c.rev is null or w.rev is null then raise exception 'profile';end if;
 perform id from roads.venue where pid=actor127 and kind='inn' order by id for update nowait;
 select coalesce(sum(earned::bigint*5),0) into meals from roads.venue where pid=actor127 and kind='inn';
 select coins into rooms from roads.income126 where pid=actor127 for update nowait;
 rooms:=coalesce(rooms,0);family:=roads.till127(h);price:=rooms+meals+family;
 if op='till' then return jsonb_build_object('rev',c.rev,'family',family,'meals',meals,'rooms',rooms,'amount',price);end if;
 if arg->>'rev' is distinct from c.rev::text or h->>'e' is not null or coalesce(h->>'dead','false')<>'false'
  then raise exception 'changed';end if;
 if op='collect' then
  if price<=0 or arg->>'amount' is distinct from price::text then raise exception 'changed';end if;
  update roads.income126 set coins=0 where pid=actor127 and coins>0;
  update roads.venue set earned=0 where pid=actor127 and kind='inn' and earned>0;
  if coalesce((h->>'cash')::bigint,0)>0 then h:=h||zeroes;end if;
  for i in 0..4 loop
   branch:=h->'branches'->i;
   if i is distinct from (h->>'inCity')::int and coalesce((branch->>'tav')::int,0)>0 and coalesce((branch->>'cash')::bigint,0)>0
    then h:=jsonb_set(h,array['branches',i::text],branch||zeroes);end if;
  end loop;
  h:=jsonb_set(h,'{g}',to_jsonb((h->>'g')::bigint+price));
 elsif op='open' then
  z:=(h->>'zone')::int;
  if z is distinct from (h->>'inCity')::int or arg->>'zone' is distinct from z::text or (h->>'k')::int<5
   or btrim(arg->>'title') is null or exists(select from roads.venue where pid=actor127 and kind='inn' and zone=z)
   then raise exception 'changed';end if;
  cost:=case when coalesce((h->>'tav')::int,0)>0 then 0 else 300 end;
  if cost>0 then
   select count(*)+1 into i from jsonb_array_elements(coalesce(h->'branches','[]')) b where coalesce((b->>'tav')::int,0)>0;
   need:=(array[5,8,12,16,20])[i];
   if need is null or (h->>'k')::int<need or coalesce(jsonb_array_length(h#>'{held110,inns}'),0)>0 then raise exception 'requirements';end if;
  end if;
  if cost>0 and (w.jobs<6 or (h->>'g')::bigint<cost) or arg->>'price' is distinct from cost::text then raise exception 'requirements';end if;
  insert into roads.venue(pid,kind,zone,title) values(actor127,'inn',z,btrim(arg->>'title')) returning * into v;
  if cost>0 then
   h:=h||jsonb_build_object('g',(h->>'g')::bigint-cost,'house',v.title,'tav',1,'rate',6,'markup',3,'recipe',-1,'tavAt',floor(extract(epoch from clock_timestamp())*1000)::bigint);
  end if;
  h:=h||jsonb_build_object('innPublic127',coalesce(h->'innPublic127','{}')||jsonb_build_object(z::text,v.title));
 end if;
 update roads.campaign set rev=rev+1,frame=jsonb_set(frame,'{state}',h),changed=clock_timestamp() where pid=actor127;
 return jsonb_build_object('ok',true,'rev',c.rev+1,'amount',case when op='collect' then price else -cost end);
exception when lock_not_available or unique_violation then raise exception 'changed';
end $hall$;
revoke all on function public.roads_hall127(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_hall127(text,jsonb) to authenticated;

-- One public branch per owner per town, still only one keep.
create unique index branch127 on roads.venue(pid,zone) where kind='inn';
create unique index keep127 on roads.venue(pid) where kind='keep';
alter table roads.venue drop constraint venue_pid_kind_key;

CREATE OR REPLACE FUNCTION public.roads_port114(op text, arg jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 me int; a roads.account_hero; c roads.campaign; w roads.purse;
 g int; n bigint; hv bigint; v jsonb; cur bigint; stock jsonb; report jsonb;
begin
 select pid into me from roads.player where uid=auth.uid() for update;
 if me is null then raise exception 'profile';end if;
 select * into a from roads.account_hero where pid=me for update;
 if not found then raise exception 'profile';end if;
 if op='chronicle' then
  with states as (
   select p.name,p.pid,b.source='campaign' as verified,
          case when b.source='campaign' then q.frame->'state' else b.state end as data
   from roads.account_hero b join roads.player p using(pid) left join roads.campaign q using(pid)
  ), marks as (
   select pid,name,verified,
    case when data->>'banquets114' ~ '^[0-9]{1,9}$' then (data->>'banquets114')::int else 0 end as banquets,
    case when data#>>'{festival114,completed}' ~ '^[0-9]{1,9}$' then (data#>>'{festival114,completed}')::int else 0 end as feasts,
    case when data#>>'{festival114,monuments}' ~ '^[0-9]{1,9}$' then (data#>>'{festival114,monuments}')::int else 0 end as monuments
   from states
  )
  select coalesce(jsonb_agg(t),'[]') into report from (
   select * from marks where greatest(banquets,feasts,monuments)>0
   order by verified desc,monuments desc,feasts desc,banquets desc,pid limit 40
  ) t;
  return report;
 end if;
 if exists(select from roads.united127 where pid=me) then raise exception 'changed';end if;
 if op is distinct from 'deliver' or jsonb_typeof(arg) is distinct from 'object' then raise exception 'requirements';end if;
 g:=(arg->>'good')::int; n:=(arg->>'qty')::bigint;
 if g is null or g not between -1 and 6 or n is null or n not between 1 and 1000000000 then raise exception 'requirements';end if;
 if a.source='campaign' then
  select * into c from roads.campaign where pid=me for update;
  v:=c.frame->'state';hv:=c.rev;
 else v:=a.state;hv:=a.rev;
 end if;
 if hv is null or jsonb_typeof(v) is distinct from 'object' or (arg->>'heroRev')::bigint is distinct from hv then raise exception 'changed';end if;
 select * into w from roads.purse where pid=me for update;
 if w.pid is null or w.rev is distinct from (arg->>'rev')::bigint or roads.today() is distinct from (arg->>'day')::date then raise exception 'changed';end if;
 if g=-1 then
  cur:=(v->>'g')::bigint;
  if cur is null or cur<0 or cur>9007199254740991-n then raise exception 'requirements';end if;
  perform roads.pay114(me,-n);
  v:=jsonb_set(v,'{g}',to_jsonb(cur+n));
 else
  stock:=coalesce(v->'stock114','[0,0,0,0,0,0,0]'::jsonb);
  if jsonb_typeof(stock)<>'array' or jsonb_array_length(stock)<>7 then raise exception 'requirements';end if;
  cur:=(stock->>g)::bigint;
  if cur is null or cur not between 0 and 1000000000-n then raise exception 'requirements';end if;
  perform roads.move114(me,g,-n::int);
  v:=jsonb_set(v,'{stock114}',jsonb_set(stock,array[g::text],to_jsonb(cur+n)));
 end if;
 update roads.purse set rev=rev+1 where pid=me;
 if a.source='campaign' then
  update roads.campaign set frame=jsonb_set(frame,'{state}',v),rev=rev+1,changed=clock_timestamp() where pid=me;
 else
  if octet_length(v::text)>=800000 then raise exception 'requirements';end if;
  update roads.account_hero set state=v,rev=rev+1,changed=clock_timestamp() where pid=me;
 end if;
 return jsonb_build_object('heroRev',hv+1,'good',g,'qty',n,'pid',me);
exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow or numeric_value_out_of_range then raise exception 'requirements';
end $function$

;
CREATE OR REPLACE FUNCTION roads.market(op text, arg jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 me int; d date:=(now() at time zone 'Europe/Kyiv')::date;
 w roads.purse; v roads.venue; z int; k text; cost int; j int; extra int:=0; filter_by text;
begin
 select pid into me from roads.player where uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 insert into roads.purse(pid) values(me) on conflict do nothing;
 select * into w from roads.purse where pid=me for update;
 if w.stamp is distinct from d then
  update roads.purse set stamp=d,mask=0,meal=false,bonus=0,rev=rev+1 where pid=me returning * into w;
 end if;
 z:=(arg->>'zone')::int;k:=arg->>'kind';
 if op='list' then
  filter_by:=arg->>'filter';
  return (select coalesce(jsonb_agg(row_to_json(t)),'[]') from (
   select x.id,x.title,x.visits,x.zone,x.kind,x.fund,p.name,p.pid,x.born>now()-interval '7 days' as fresh
   from roads.venue x join roads.player p using(pid)
   where x.pid<>me and x.zone=z and x.kind=k
    and (filter_by<>'fresh' or x.born>now()-interval '7 days')
    and (filter_by<>'jobs' or x.fund>0)
    and (filter_by<>'friends' or exists(select from roads.bond where lo=least(x.pid,me) and hi=greatest(x.pid,me) and accepted))
   order by (x.kind='keep' and x.fund>0) desc, (x.visits<5) desc,
    md5(x.id::text||'/'||me::text||'/'||d::text),x.id
   offset least(100000,greatest(0,(arg->>'offset')::int)) limit 9) t);
 end if;
 
 if (op='build' and k='inn' or op='collect' or op='fund' or op='build' and k='keep')
 and not exists(select from roads.player where pid=me and (guise->>'wins')::int>=case when op='fund' or op='build' and k='keep' then 10 else 5 end) then raise exception 'requirements';end if;
 if op<>'wallet' then
  if (arg->>'rev')::bigint is distinct from w.rev then raise exception 'changed';end if;
  if k='inn' and op='build' and (exists(select from roads.united127 where pid=me)
    or exists(select from roads.venue where pid=me and kind='inn')) then raise exception 'changed';end if;
  if op='collect' and exists(select from roads.united127 where pid=me) then raise exception 'changed';end if;
  if op='build' then
   cost:=case k when 'inn' then 60 when 'keep' then 240 end;
   if cost is null or w.coins<cost or w.jobs<(case when k='inn' then 6 else 24 end) then raise exception 'requirements';end if;
   insert into roads.venue(pid,kind,zone,title) values(me,k,z,btrim(arg->>'title'));
   w.coins:=w.coins-cost;
  elsif op='fund' then
   if w.coins<8 then raise exception 'requirements';end if;
   update roads.venue set fund=fund+1 where pid=me and kind='keep' and fund<10;
   if not found then raise exception 'requirements';end if;
   w.coins:=w.coins-8;
  elsif op='meal' then
   if w.coins<4 or w.meal or w.mask=7 then raise exception 'requirements';end if;
   update roads.venue set visits=visits+1,earned=earned+2 where id=(arg->>'id')::int and pid<>me and kind='inn' returning * into v;
   if not found then raise exception 'changed';end if;
   insert into roads.deal values(me,d,'meal',v.id);
   w.coins:=w.coins-4;w.meal:=true;w.bonus:=5;
  elsif op='work' then
   j:=(arg->>'job')::int;
   if j is null or j not between 0 and 2 or (w.mask & (1<<j))<>0 then raise exception 'requirements';end if;
   if arg->>'id' is not null then
    update roads.venue set fund=fund-1,visits=visits+1 where id=(arg->>'id')::int and pid<>me and kind='keep' and fund>0 returning * into v;
    if not found then raise exception 'changed';end if;
    insert into roads.deal values(me,d,'keep',v.id);extra:=7;
   end if;
   w.coins:=w.coins+10+w.bonus+extra;w.bonus:=0;w.mask:=w.mask | (1<<j);w.jobs:=w.jobs+1;
  elsif op='collect' then
   select * into v from roads.venue where pid=me and kind='inn' for update;
   if not found or v.earned=0 then raise exception 'changed';end if;
   update roads.venue set earned=0 where id=v.id;
   w.coins:=w.coins+v.earned;
  else raise exception 'unknown';end if;
  update roads.purse set coins=w.coins,mask=w.mask,jobs=w.jobs,meal=w.meal,bonus=w.bonus,rev=rev+1
    where pid=me returning * into w;
 end if;
 return to_jsonb(w)||jsonb_build_object('wins',(select coalesce((guise->>'wins')::int,0) from roads.player where pid=me),'contract',exists(select from roads.deal where pid=me and stamp=d and kind='keep'),
 'mine',coalesce((select jsonb_agg(to_jsonb(t) order by t.kind) from roads.venue t where pid=me),'[]'));
exception when unique_violation then raise exception 'changed';
end $function$

;
CREATE OR REPLACE FUNCTION public.roads_realm(op text, arg jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 me int; w roads.citizen; d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 a text:=coalesce(arg->>'do',''); i int:=(arg->>'id')::int; j int:=(arg->>'pick')::int; txt text:=trim(arg->>'text');
 sk int:=greatest(0,least(100000,coalesce((arg->>'skip')::int,0))); k int; z int; n int; m int; q int; other int;
 deal roads.treaty; relic roads.artifact; cargo roads.freight; patron_id int; is_chief boolean; elder boolean;
 result jsonb:='{}'; items jsonb:='[]'; msg text:=''; tasks text[]; event int; badge int;
begin
 select p.pid,(p.guise->>'wins')::int into me,k from roads.player p where p.uid=auth.uid();
 if me is null or op is null or op not in ('routes','pact','honor','smith','event','gods','admin') then raise exception 'profile';end if;
 if op='admin' then
  if coalesce(auth.jwt()->'app_metadata'->>'draconia_admin','')<>'true' then raise exception 'profile';end if;
  return (select to_jsonb(s)||jsonb_build_object('change114',coalesce((select sum(change114) from roads.purse),0)) from roads.dashboard s);
 end if;
 if a<>'' then
  
 if coalesce(k,0)<(case when a in('dispatch','delivery') then 8 when a='supply' then 5 when a in ('forge','purchase','offer','withdraw') then 1 when a in('treaty','agree','refuse') then 14 else 0 end) then raise exception 'requirements';end if;
 if a='purchase' then select holder into other from roads.artifact where id=i;end if;
  perform pid from roads.citizen where pid in(me,other) order by pid for update;
 end if;
 select * into strict w from roads.citizen where pid=me;
 z:=w.residence;
 event:=get_byte(decode(md5(d::text||'/'||z::text),'hex'),0)%4;
 select exists(select from roads.household where id=w.guild and roads.household.chief=me) into is_chief;
 select exists(select from roads.cult where patron=me) into elder;
 select patron into patron_id from roads.faith where pid=me;
 if a<>'' then
  if w.rev is distinct from (arg->>'rev')::bigint or arg->>'date' is distinct from d::text then raise exception 'changed';end if;
  insert into roads.purse(pid) values(me) on conflict do nothing;
  if a='dispatch' and i between 0 and 4 and i<>z and j between 0 and 2 then
   perform pg_advisory_xact_lock(901,i*3+j);
   q:=roads.quote(i,j);
   if q is distinct from (arg->>'price')::int then raise exception 'changed';end if;
   update roads.citizen set stock[j+1]=stock[j+1]-1 where pid=me and stock[j+1]>0;
   if not found then raise exception 'requirements';end if;
   insert into roads.freight values(me,i,j,q,now()+interval '10 minutes');
   insert into roads.deed(pid,kind,n,place) values(me,a,j,i);
  elsif a='delivery' then
   delete from roads.freight where pid=me and arrival<=now() returning * into cargo;
   if not found then raise exception 'changed';end if;
   update roads.purse set coins=coins+case when cargo.price=7 then 2 else 1 end,rev=rev+1 where pid=me;
   insert into roads.deed(pid,kind,n,place) values(me,a,cargo.good,cargo.dest);
  elsif a='supply' and not exists(select from roads.deed where pid=me and kind='supply' and day>d-3) and exists(select from roads.venue where pid=me and kind='inn') then
   update roads.citizen set stock[1]=stock[1]-1 where pid=me and stock[1]>0;
   if not found then raise exception 'requirements';end if;
   update roads.venue set earned=earned+4 where id=(select id from roads.venue where pid=me and kind='inn'
      order by id limit 1) returning zone into n;
   insert into roads.deed(pid,kind,n,place) values(me,a,0,n);
  elsif a='treaty' and is_chief and i<>w.guild and j in(0,1) then
   perform id from roads.household where id in(w.guild,i) order by id for update;
   if not exists(select from roads.household where id=i and stones>=3)
    or not exists(select from roads.household where id=w.guild and stones>=3)
    or exists(select from roads.treaty t where week=wk and (t.a=w.guild or t.b=w.guild) and (agreed or t.a=w.guild))
    or (select count(*) from roads.treaty t where week=wk and t.b=i)>=5 then raise exception 'requirements';end if;
   insert into roads.treaty(a,b,week,mode,zone) values(w.guild,i,wk,j,z);
   insert into roads.deed(pid,kind,guild) values(me,a,w.guild);
  elsif a in ('agree','refuse') and is_chief then
   select * into deal from roads.treaty t where id=i and t.b=w.guild and week=wk and not agreed;
   if not found then raise exception 'changed';end if;
   perform id from roads.household where id in(deal.a,deal.b) order by id for update;
   if a='refuse' then delete from roads.treaty where id=i and not agreed;
   else
    if exists(select from roads.treaty t where week=wk and agreed and (t.a in(deal.a,deal.b) or t.b in(deal.a,deal.b))) then raise exception 'changed';end if;
    update roads.treaty set agreed=true where id=i and not agreed;
   end if;
  elsif a='sortie' and w.guild is not null then
   select * into deal from roads.treaty t where id=i and w.guild in(t.a,t.b) and agreed and week=wk;
   if not found then raise exception 'requirements';end if;
   insert into roads.sortie values(i,me,w.guild,d);
   insert into roads.deed(pid,kind,guild,place) values(me,'expedition',w.guild,deal.zone);
   if deal.mode=0 then
    -- Each side helps its ally. One expedition cannot be multiplied by changing clans.
    update roads.household set stones=stones+1 where id=case when w.guild=deal.a then deal.b else deal.a end;
   end if;
  elsif a='rogue' and k>=1 and not exists(select from roads.deed where pid=me and day=d and kind in ('escort','arrest')) then
   insert into roads.warrant values(me,d,false) on conflict(pid) do update set day=d,caught=false;
   insert into roads.deed(pid,kind) values(me,a);
  elsif a='arrest' and i<>me and k>=1 and not exists(select from roads.deed where pid=me and day=d and kind='rogue') then
   update roads.warrant set caught=true where pid=i and day=d and not caught;
   if not found then raise exception 'changed';end if;
   insert into roads.deed(pid,kind,peer) values(me,a,i);
   update roads.purse set coins=coins+2,rev=rev+1 where pid=me;
  elsif a='escort' and not exists(select from roads.deed where pid=me and day=d and kind='rogue') then
   insert into roads.deed(pid,kind,place) values(me,a,z);
  elsif a='forge' and j between 0 and 2 then
   update roads.citizen set stock[3]=stock[3]-1,stock[2]=stock[2]-1 where pid=me and stock[3]>0 and stock[2]>0;
   if not found then raise exception 'requirements';end if;
   q:=case when random()<case when roads.decision(z)=1 or exists(select from roads.act13 where town=z and day=d and kind='court.spend' and choice=1) then 0.10 else 0.08 end then 3 when random()<0.3 then 2 else 1 end;
   insert into roads.artifact(maker,holder,title,part,rarity) values(me,me,txt,j,q) returning id into n;
   insert into roads.provenance(item,pid) values(n,me);
   insert into roads.deed(pid,kind,n) values(me,a,q);
  elsif a='offer' and j between 3 and 30 then
   update roads.artifact set price=j where id=i and holder=me and price is null;
   if not found then raise exception 'changed';end if;
  elsif a='withdraw' then
   update roads.artifact set price=null where id=i and holder=me;
   if not found then raise exception 'changed';end if;
  elsif a='purchase' and other<>me then
   select * into relic from roads.artifact where id=i and holder=other and price=j for update;
   if not found then raise exception 'changed';end if;
   perform pid from roads.purse where pid in(me,other) order by pid for update;
   update roads.purse set coins=coins-j,rev=rev+1 where pid=me and coins>=j;
   if not found then raise exception 'requirements';end if;
   update roads.purse set coins=coins+j-1,rev=rev+1 where pid=other;
   update roads.artifact set holder=me,price=null where id=i;
   insert into roads.provenance(item,pid) values(i,me);
  elsif a='rescue' and j in(0,1) then
   insert into roads.deed(pid,kind,n,place) values(me,a,j,z);
  elsif a='explore' and exists(select from roads.deed where day=d and kind='rescue' and pid=me) then
   insert into roads.deed(pid,kind,n,place) values(me,a,event,z);
  elsif a='found' and k>=200 then
   insert into roads.cult(patron,title) values(me,txt);
  elsif a='vow' and i<>me and exists(select from roads.cult where patron=i) then
   insert into roads.deed(pid,kind,peer) values(me,a,i);
   insert into roads.faith values(me,i,d) on conflict(pid) do update set patron=i,since_day=d;
  elsif a='leave' then delete from roads.faith where pid=me;
  elsif a='shrine' and patron_id is not null then
   insert into roads.deed(pid,kind,peer) values(me,a,patron_id);
   update roads.cult set stones=stones+1 where patron=patron_id;
  elsif a='bless' and elder and k>=200 and roads.alive13(me) then
   update roads.throne13 set active=d where pid=me;
   insert into roads.deed(pid,kind) values(me,a);
   update roads.cult set blessing=d where patron=me;
  elsif a='token' and exists(select from roads.cult where patron=patron_id and blessing=d) then
   insert into roads.deed(pid,kind,peer) values(me,a,patron_id);
  else raise exception 'requirements';end if;
  update roads.citizen set rev=rev+1 where pid=me returning * into w;
  select exists(select from roads.cult where patron=me) into elder;
  select patron into patron_id from roads.faith where pid=me;
 end if;
 select array_agg(kind) into tasks from roads.deed where pid=me and day=d;
 if op='routes' then
  select jsonb_build_object('wait',coalesce((select max(day)+3-d from roads.deed where pid=me and kind='supply' and day>d-3),0),'inn',exists(select from roads.venue where pid=me and kind='inn'),
   'cargo',(select jsonb_build_object('dest',dest,'good',good,'price',price,'minutes',greatest(0,ceil(extract(epoch from (arrival-now()))/60))) from roads.freight where pid=me)) into result;
  select jsonb_agg(jsonb_build_object('city',c,'demand',array[roads.demand120(c,0),roads.demand120(c,1),roads.demand120(c,2)],'goods',array[roads.quote(c,0),roads.quote(c,1),roads.quote(c,2)]) order by c)
   into items from generate_series(0,4)c where c<>z;
 elsif op='pact' and w.guild is not null then
  select jsonb_build_object('chief',is_chief,'ready',h.stones>=3,'treaties',(select jsonb_agg(v) from (
    select t.id,t.mode,t.agreed,t.zone,t.b=w.guild as incoming,h2.title,
    (select count(*) from roads.sortie where treaty=t.id and side=w.guild) as ours,
    (select count(*) from roads.sortie where treaty=t.id and side<>w.guild) as theirs
    from roads.treaty t join roads.household h2 on h2.id=case when t.a=w.guild then t.b else t.a end
    where w.guild in(t.a,t.b) and week=wk order by agreed desc,t.id) v))
   into result from roads.household h where h.id=w.guild;
  select jsonb_agg(v) into items from (select h.title,h.id from roads.household h where h.id<>w.guild and h.stones>=3 and not exists(select from roads.treaty t where week=wk and h.id in(t.a,t.b) and (agreed or w.guild in(t.a,t.b))) order by h.id offset sk limit 9)v;
 elsif op='honor' then
  select jsonb_object_agg(v.role,v.score) into result from (
   select kind as role,count(*) as score from roads.deed where pid=me and day>d-30 and kind in ('delivery','rogue','arrest','mentor','escort','donate','forge','token','explore') group by kind) v;
  select jsonb_agg(v) into items from (select p.pid,p.name from roads.warrant r join roads.player p using(pid) where day=d and not caught and r.pid<>me order by r.pid offset sk limit 9)v;
 elsif op='smith' then
  select jsonb_build_object('parts',count(distinct part)) into result from roads.artifact where holder=me;
  select jsonb_agg(v) into items from (
   select h.*,exists(select from roads.saga where kind='relic' and target=h.id) as bound,p.name as maker_name,(select jsonb_agg(u.name order by u.seq desc) from
     (select p2.name,b.seq from roads.provenance b left join roads.player p2 using(pid) where b.item=h.id order by b.seq desc limit 8) u) as history
   from roads.artifact h left join roads.player p on p.pid=h.maker
   where case when arg->>'group'='shop' then h.price is not null and h.holder<>me else h.holder=me end order by h.id desc offset sk limit 9)v;
 elsif op='event' then
  select jsonb_build_object('event',event,'banner',(
     select h.title from roads.sortie s join roads.treaty t on t.id=s.treaty join roads.household h on h.id=s.side
     where t.week=wk-7 and t.mode=1 and t.zone=z and t.agreed
     group by h.id,h.title order by count(*) desc,min(t.id),h.id limit 1),'votes0',count(*) filter(where day=d and roads.deed.n=0),'votes1',count(*) filter(where day=d and roads.deed.n=1),
   'last',case when count(*) filter(where day=d-1)=0 then null when count(*) filter(where day=d-1 and roads.deed.n=0)>=count(*) filter(where day=d-1 and roads.deed.n=1) then 0 else 1 end)
   into result from roads.deed where place=z and day>=d-1 and kind='rescue';
 elsif op='gods' then
  select jsonb_build_object('elder',elder,'fallen',not roads.alive13(me),'patron',patron_id,'name',(select title from roads.cult where patron=patron_id),
   'blessed',exists(select from roads.cult where patron=patron_id and blessing=d),'tokens',(select count(*) from roads.deed where pid=me and kind='token')) into result;
  select jsonb_agg(v) into items from (
   select p.name,c.title,c.patron,c.stones,c.sphere,c.rite,c.law,(select count(*) from roads.faith where patron=c.patron) as followers,
    (select count(distinct pid) from roads.deed where kind='shrine' and day>=wk and peer=c.patron) as support
   from roads.cult c join roads.player p on p.pid=c.patron order by support desc,c.patron offset sk limit 9)v;
 end if;
 return jsonb_build_object('rev',w.rev,'date',d,'stock',w.stock,'me',me,'k',k,'city',z,'guild',w.guild,'done',coalesce(tasks,'{}'),
 'change114',coalesce((select change114 from roads.purse where pid=me),0),'coins',coalesce((select coins from roads.purse where pid=me),0),'extra',coalesce(result,'{}'),'rows',coalesce(items,'[]'),'note',msg);
end $function$

;
