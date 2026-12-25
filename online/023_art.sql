-- Hour-long auctions for numbered guild seals. No combat stats or level gates.
-- One design per artisan, one copy per verified production milestone, even after sale.
create table roads.seals114(
 id integer generated always as identity primary key,
 maker integer references roads.player(pid) on delete set null,
 milestone integer not null check(milestone in(12,36,72)),
 kind integer not null check(kind between 0 and 2),
 holder integer references roads.player(pid) on delete set null,
 unique(maker,milestone)
);
create index seals114_held on roads.seals114(holder,kind);
alter table roads.art_lots114 add constraint art_item114 foreign key(good) references roads.seals114(id),
 add constraint art_one114 unique(good),add constraint art_price114 check(price between 50 and 1000000 and price%5=0);
create index art_lots114_seller on roads.art_lots114(seller);
create table roads.art_sales114(
 id bigint primary key, good integer not null references roads.seals114(id),
 seller integer references roads.player(pid) on delete set null,
 buyer integer references roads.player(pid) on delete set null,
 price integer not null, fee integer not null, ended timestamptz not null
);
create index art_sales114_buyer on roads.art_sales114(buyer,ended desc);
create index art_sales114_seller on roads.art_sales114(seller,ended desc);
alter table roads.seals114 enable row level security;
alter table roads.art_sales114 enable row level security;
revoke all on roads.seals114,roads.art_sales114 from public,anon,authenticated;
revoke all on sequence roads.seals114_id_seq from public,anon,authenticated;

create function public.roads_art114(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $art$
declare
 me integer; w roads.purse; a roads.art_lots114; e roads.seals114; ids bigint[];
 n integer; start_at integer; fees integer; due integer; xp_now integer; ts timestamptz;
 lots jsonb; owned jsonb; recent jsonb; locked_gold bigint;
begin
 if op is null or op not in ('board','sell','cancel','bid') or jsonb_typeof(arg) is distinct from 'object' then raise exception 'requirements';end if;
 select p.pid into me from roads.player p join roads.account_hero h using(pid) where p.uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 start_at:=least(100000,greatest(0,(arg->>'offset')::integer));
 -- Lock lots before purses, then all purses in ascending order as on the resource exchange.
 if op='board' then
  insert into roads.purse(pid) values(me) on conflict do nothing;
  ts:=clock_timestamp();
  ids:=array(select l.id from roads.art_lots114 l where l.ends<=ts or l.seller is null
   order by (l.seller=me or l.bidder=me) desc nulls last,l.ends,l.id limit 64 for update skip locked);
 elsif op in ('cancel','bid') then
  select * into a from roads.art_lots114 l where l.id=(arg->>'id')::bigint for update;
  if not found or a.seller is null then raise exception 'changed';end if;
  ids:=array[a.id];
 end if;
 perform p.pid from roads.purse p where p.pid=me or p.pid in
  (select unnest(array[l.seller,l.bidder]) from roads.art_lots114 l where l.id=any(ids))
  order by p.pid for update;
 select * into w from roads.purse p where p.pid=me;
 if not found or (op<>'board' and (arg->>'rev')::bigint is distinct from w.rev) then raise exception 'changed';end if;
 ts:=clock_timestamp();
 if op in ('cancel','bid') and a.ends<=ts then raise exception 'changed';end if;
 select coalesce((select g.xp from roads.guild114 g where g.pid=me),0) into xp_now;
 if op='board' then
  for a in delete from roads.art_lots114 where id=any(ids) returning * loop
   if a.seller is null then
    if a.bidder is not null then perform roads.pay114(a.bidder,a.price);end if;
   elsif a.bidder is not null then
    -- The seller retains title until settlement, but the unique lot blocks resale.
    update roads.seals114 set holder=a.bidder where id=a.good and holder=a.seller;
    if not found then raise exception 'changed';end if;
    fees:=(a.price+19)/20;
    perform roads.pay114(a.seller,a.price-fees);
    insert into roads.art_sales114 values(a.id,a.good,a.seller,a.bidder,a.price,fees,a.ends);
   end if;
   update roads.purse set rev=rev+1 where pid in (a.seller,a.bidder);
  end loop;
  insert into roads.seals114(maker,milestone,kind,holder)
   select me,m,me%3,me from unnest(array[12,36,72]) m
    where xp_now>=m and not exists(select from roads.seals114 s where s.maker=me and s.milestone=m)
   on conflict(maker,milestone) do nothing;
  if found then update roads.purse set rev=rev+1 where pid=me;end if;
 elsif op='sell' then
  n:=(arg->>'price')::integer;
  if n is null or n not between 50 and 5000 or n%5<>0 then raise exception 'requirements';end if;
  select * into e from roads.seals114 s where s.id=(arg->>'good')::integer and s.holder=me;
  if not found or exists(select from roads.art_lots114 l join roads.seals114 s on l.good=s.id
     where l.seller=me and s.kind=e.kind) then raise exception 'requirements';end if;
  insert into roads.art_lots114(seller,good,price,ends) values(me,e.id,n,ts+interval '1 hour');
 elsif op='cancel' then
  if a.seller<>me or a.bidder is not null then raise exception 'changed';end if;
  delete from roads.art_lots114 where id=a.id;
 elsif op='bid' then
  if me=a.seller or me=a.bidder then raise exception 'requirements';end if;
  due:=case when a.bidder is null then a.price else a.price+5 end;
  if due>1000000 or (arg->>'price')::integer is distinct from due then raise exception 'changed';end if;
  perform roads.pay114(me,-due);
  if a.bidder is not null then
   perform roads.pay114(a.bidder,a.price);
   update roads.purse set rev=rev+1 where pid=a.bidder;
  end if;
  update roads.art_lots114 set bidder=me,price=due where id=a.id;
 end if;
 if op<>'board' then update roads.purse set rev=rev+1 where pid=me;end if;
 select * into strict w from roads.purse p where p.pid=me;
 ts:=clock_timestamp();
 select coalesce(jsonb_agg(t),'[]') into lots from (
  select l.id,l.good,l.seller,l.price,l.bidder,s.kind,p.name,
   case when l.bidder is null then l.price when l.price<1000000 then l.price+5 end as next,
   greatest(1,ceil(extract(epoch from l.ends-ts))::int) as "left"
  from roads.art_lots114 l join roads.seals114 s on s.id=l.good join roads.player p on p.pid=l.seller
  where l.ends>ts order by (l.seller=me) desc,(l.bidder=me) desc nulls last,l.ends,l.id offset start_at limit 13
 ) t;
 select coalesce(jsonb_agg(t),'[]') into owned from (
  select s.kind,min(s.id) as good,count(*) as copies,bool_or(l.id is not null) as listed
   from roads.seals114 s left join roads.art_lots114 l on l.good=s.id
   where s.holder=me group by s.kind order by s.kind
 ) t;
 select coalesce(jsonb_agg(t),'[]') into recent from (
  select r.good,s.kind,r.buyer=me as bought,r.price,r.fee,p.name from roads.art_sales114 r
   join roads.seals114 s on s.id=r.good left join roads.player p on p.pid=case when r.buyer=me then r.seller else r.buyer end
   where me in(r.seller,r.buyer) order by r.ended desc,r.id desc limit 6
 ) t;
 select coalesce(sum(l.price),0) into locked_gold from roads.art_lots114 l where l.bidder=me;
 return jsonb_build_object('pid',me,'rev',w.rev,'gold',w.coins::bigint*5+w.change114,'locked',locked_gold,
  'xp',xp_now,'kind',me%3,'mine',owned,'lots',lots-12,'more',jsonb_array_length(lots)>12,'recent',recent);
exception when unique_violation then raise exception 'changed';
 when invalid_text_representation or numeric_value_out_of_range then raise exception 'requirements';
end $art$;
revoke all on function public.roads_art114(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_art114(text,jsonb) to authenticated;
