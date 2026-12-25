-- Private 1.14 pilot. Query with SELECT * FROM roads.metrics114 as the owner.
-- Scope: the trade purse including all three escrow desks. This does not
-- inspect local gold or apply any automatic changes to prices or payouts.
-- Each database worker increments its own daily subtotals. No player IDs,
-- exact times, sessions, individual transactions or balances are logged here.
create table roads.flows114 (
 day date not null, shard integer not null, band integer not null,
 cash bigint not null default 0, held bigint not null default 0,
 timber bigint not null default 0, contracts bigint not null default 0,
 batches bigint not null default 0, primary key(day,shard,band)
);
alter table roads.flows114 enable row level security;
revoke all on roads.flows114 from public,anon,authenticated;
-- Today is only partially observed. The sentinel precedes the first full day.
insert into roads.flows114(day,shard,band) values(roads.today(),0,-2);
create index receipt114_span on roads.receipt114(at_time);
create index art_sales114_span on roads.art_sales114(ended);

-- Victory band is the inclusive lower bound. -1 = device or unverified.
create function roads.flow114(p integer,money bigint,locked bigint,logs integer default 0,
 rewards integer default 0,jobs integer default 0) returns void
language plpgsql set search_path='' as $$
declare k int; b int;
begin
 if money=0 and locked=0 and logs=0 and rewards=0 and jobs=0 then return;end if;
 select case when c.frame#>>'{state,k}' ~ '^[0-9]{1,8}$' then (c.frame#>>'{state,k}')::int end
 into k from roads.account_hero a join roads.campaign c using(pid) where a.pid=p and a.source='campaign';
 b:=case when k is null then -1 when k>=200 then 200 when k>=100 then 100
  when k>=70 then 70 when k>=30 then 30 when k>=10 then 10 when k>0 then 1 else 0 end;
 insert into roads.flows114 as f(day,shard,band,cash,held,timber,contracts,batches)
 values(roads.today(),pg_backend_pid(),b,money,locked,logs,rewards,jobs)
 on conflict(day,shard,band) do update set cash=f.cash+excluded.cash,held=f.held+excluded.held,
  timber=f.timber+excluded.timber,contracts=f.contracts+excluded.contracts,batches=f.batches+excluded.batches;
end $$;
revoke all on function roads.flow114(integer,bigint,bigint,integer,integer,integer) from public,anon,authenticated;

create function roads.observe114() returns trigger language plpgsql security definer set search_path='' as $$
declare
 sizes constant int[]:='{10,1,1,3,1,6,5}';
 m bigint:=0; was int; now_held int; qty int; pay int;
begin
 if tg_table_name='purse' then
  if tg_op<>'DELETE' then m:=new.coins::bigint*5+new.change114;end if;
  if tg_op<>'INSERT' then m:=m-old.coins::bigint*5-old.change114;end if;
  perform roads.flow114(coalesce(new.pid,old.pid),m,0);
 elsif tg_table_name='guild114' then
  qty:=greatest(0,new.sold-old.sold);
  pay:=new.contracts & ~old.contracts;
  perform roads.flow114(new.pid,0,0,20*qty,110*(pay&1)+600*((pay>>1)&1)+6000*((pay>>2)&1),
   greatest(0,new.xp-old.xp));
 elsif tg_table_name='orders114' then
  if tg_op<>'DELETE' and new.buy then m:=new.price*new.lots*sizes[new.good+1];end if;
  if tg_op<>'INSERT' and old.buy then m:=m-old.price*old.lots*sizes[old.good+1];end if;
  perform roads.flow114(coalesce(new.pid,old.pid),0,m);
 else
  -- A new bid returns the previous bidder's reservation. Use gold for both desks.
  m:=case when tg_table_name='auction113' then 5 else 1 end;
  if tg_op<>'INSERT' then was:=old.bidder;end if;
  if tg_op<>'DELETE' then now_held:=new.bidder;end if;
  if was is not null then perform roads.flow114(was,0,-m*old.price);end if;
  if now_held is not null then perform roads.flow114(now_held,0,m*new.price);end if;
 end if;
 return null;
end $$;
revoke all on function roads.observe114() from public,anon,authenticated;
create trigger observe114 after insert or delete or update of coins,change114 on roads.purse
 for each row execute function roads.observe114();
create trigger observe114 after update of xp,sold,contracts on roads.guild114
 for each row execute function roads.observe114();
create trigger observe114 after insert or delete or update of lots,price on roads.orders114
 for each row execute function roads.observe114();
create trigger observe114 after insert or delete or update of bidder,price on roads.auction113
 for each row execute function roads.observe114();
create trigger observe114 after insert or delete or update of bidder,price on roads.art_lots114
 for each row execute function roads.observe114();

-- Days are Kyiv calendar days. Never extrapolate from a partial launch day or
-- a partial current day. A single pair trading both ways still counts once.
create view roads.metrics114 with (security_invoker=true) as
with span as (
 select roads.today() as d,min(day)+1 as first from roads.flows114 where band=-2
), cal as (
 select d-n as day, d-n>=first and n>0 as full_day from span cross join generate_series(0,14) n
), bands as (
 select day,band,sum(cash) cash,sum(held) held,sum(cash+held) net,
  sum(timber) timber,sum(contracts) contracts,sum(batches) batches
 from roads.flows114,span where band<>-2 and day between d-14 and d group by day,band
), flows as (
 select day,sum(cash) cash,sum(held) held,sum(net) net,sum(timber) timber,sum(contracts) contracts,
  sum(batches) batches,jsonb_agg(to_jsonb(b)-'day' order by band) as bands
 from bands b group by day
), trades as (
 select (at_time at time zone 'Europe/Kyiv')::date as day,good,price,lots,fee,seller,buyer,
  price*lots*(array[10,1,1,3,1,6,5])[good+1] as amount
 from roads.receipt114,span where at_time>=((d-14)::timestamp at time zone 'Europe/Kyiv')
 and at_time<((d+1)::timestamp at time zone 'Europe/Kyiv')
), auctions as (
 select (ended at time zone 'Europe/Kyiv')::date as day,price,fee,seller,buyer
 from roads.art_sales114,span where ended>=((d-14)::timestamp at time zone 'Europe/Kyiv')
 and ended<((d+1)::timestamp at time zone 'Europe/Kyiv')
), actors as (
 select day,count(distinct participant) as active from (
  select day,unnest(array[seller,buyer]) as participant from trades
  union all select day,unnest(array[seller,buyer]) from auctions
 ) t group by day
), resources as (
 select day,sum(amount) as turnover,sum(lots) as lots,sum(fee) fees,count(*) fills
 from trades group by day
), seals as (
 select day,sum(price) as volume,sum(fee) fees,count(*) sales from auctions group by day
), daily as (
 select c.day,c.full_day as complete,coalesce(f.bands,'[]') bands,
  coalesce(f.cash,0) cash,coalesce(f.held,0) held,coalesce(f.net,0) net,
  coalesce(f.timber,0) timber,coalesce(f.contracts,0) contracts,coalesce(f.batches,0) batches,
  coalesce(r.turnover,0) turnover,coalesce(r.lots,0) lots,coalesce(r.fees,0) fees,coalesce(r.fills,0) fills,
  coalesce(s.volume,0) as "artTurnover",coalesce(s.fees,0) as "artFees",coalesce(s.sales,0) as "artSales",
  coalesce(a.active,0) active
 from cal c left join flows f using(day) left join resources r using(day) left join seals s using(day)
 left join actors a using(day)
), samples as (
 select good,day>=d-7 as recent,least(seller,buyer),greatest(seller,buyer),
  percentile_cont(0.5) within group(order by price) as pair_median
 from trades cross join span where day>=first and day<d and seller is not null and buyer is not null and seller<>buyer
 group by 1,2,3,4
), prices as (
 select good,recent,count(*) as pairs,
  case when count(*)>=20 then percentile_cont(0.5) within group(order by pair_median) end median
 from samples group by good,recent
), products as (
 select good,sum(amount) turnover,sum(lots) lots,sum(fee) fees
 from trades,span where day>=first and day<d group by good
), goods as (
 select g.good,(array[10,0,0,3,0,6,5])[g.good+1] as units,
  coalesce(r.turnover,0) turnover,coalesce(r.lots,0) lots,coalesce(r.fees,0) fees,
  coalesce(p.pairs,0) as "priorPairs",coalesce(l.pairs,0) as "lastPairs",
  case when first<=d-14 then p.median end as "priorPrice",
  case when first<=d-7 then l.median end as "lastPrice"
 from generate_series(0,6) g(good) cross join span
 left join prices p on p.good=g.good and not p.recent
 left join prices l on l.good=g.good and l.recent
 left join products r on r.good=g.good
), basket as (
 select case when count("priorPrice")=4 then sum(units*"priorPrice") end as prev,
  case when count("lastPrice")=4 then sum(units*"lastPrice") end as curr from goods where units>0
)
select d as day, first,least(14,greatest(0,d-first)) as coverage,
 (select jsonb_agg(daily order by day) from daily) as days,
 (select jsonb_agg(goods order by good) from goods) as goods,
 prev as "priorBasket",curr as "lastBasket",
 round((100*curr/nullif(prev,0)-100)::numeric,2) as "growthPct" from span,basket;
revoke all on roads.metrics114 from public,anon,authenticated;
create function public.roads_metrics114() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if coalesce(auth.jwt()->'app_metadata'->>'draconia_admin','')<>'true'
  or not exists(select from roads.player where uid=auth.uid()) then raise exception 'profile';end if;
 return (select to_jsonb(r) from roads.metrics114 r);
end $$;
revoke all on function public.roads_metrics114() from public,anon,authenticated;
grant execute on function public.roads_metrics114() to authenticated;
