-- Disposable empty database only. The only time override is the maturity of
-- completed work. The new merchant receives no seeded inventory, wins or gold.
begin;
do $$
declare
 peasant uuid:=gen_random_uuid(); king uuid:=gen_random_uuid(); merchant_id int; king_id int;
 rec jsonb; job record; n int; remain int; elapsed int:=0; i int;
begin
 if exists(select from roads.player) then raise exception 'Use a disposable empty test database';end if;
 insert into auth.users(id) values (peasant),(king);
 insert into roads.player(uid,name) values(peasant,'Peasant') returning pid into merchant_id;
 insert into roads.player(uid,name) values(king,'King') returning pid into king_id;
 insert into roads.account_hero(pid,source,state,portrait) values
  (merchant_id,'campaign',null,null),(king_id,'campaign',null,null);
 insert into roads.campaign(pid,rev,frame) values
  (merchant_id,1,'{"state":{"k":0,"zone":0,"g":0}}'),(king_id,1,'{"state":{"k":70,"zone":0,"g":1000}}');
 insert into roads.purse(pid,coins) values(king_id,1000);
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',peasant::text,true);
 rec:=public.roads_trade114('board');
 assert rec->>'rank'='2' and rec->>'total'='0' and rec->>'xp'='0';
 for job in select * from (values (0,15),(1,2),(3,11),(5,7),(6,5),(2,8),(4,12)) z(g,lots) loop
  remain:=job.lots;
  while remain>0 loop
   n:=least(remain,(rec->>'cap')::int);
   rec:=public.roads_trade114('queue',jsonb_build_object('day',rec->'day','rev',rec->'rev','good',job.g,'lots',n));
   elapsed:=elapsed+n*case when job.g in(2,4) then 10 else 30 end;
   remain:=remain-n;
   assert jsonb_array_length(rec->'queue')=n;
   reset role;
   update roads.queue114 set ends=ends-interval '6 hours' where pid=merchant_id;
   set local role authenticated;
   rec:=public.roads_trade114('claim',jsonb_build_object('day',rec->'day','rev',rec->'rev'));
  end loop;
 end loop;
 assert elapsed=1400 and rec->>'xp'='60' and rec->>'cap'='8';
 assert rec->'stock'='[130,0,8,21,12,42,25]'::jsonb;
 for i in 0..2 loop
  rec:=public.roads_trade114('contract',jsonb_build_object('day',rec->'day','rev',rec->'rev','id',i));
 end loop;
 assert rec->'stock'='[0,0,0,0,0,0,0]'::jsonb and rec->>'gold'='6710' and rec->>'rank'='1';
 assert rec#>>'{rich,0,wins}'='0' and rec#>>'{rich,0,verified}'='true' and rec#>>'{rich,1,wins}'='70';
 reset role;
 assert (select frame#>>'{state,g}' from roads.campaign where pid=merchant_id)='0';
end $$;
rollback;

-- Multi-maker demand, pagination, price improvement, residue and expiry.
begin;
do $$
declare
 u uuid; buyer uuid:=gen_random_uuid(); seller_id int; buyer_id int; i int; rec jsonb;
begin
 if exists(select from roads.player) then raise exception 'Use a disposable empty test database';end if;
 insert into auth.users(id) values (buyer);
 insert into roads.player(uid,name) values(buyer,'Consumer') returning pid into buyer_id;
 insert into roads.account_hero(pid,source,state,portrait) values(buyer_id,'device','{}','{"wins":0}');
 insert into roads.purse(pid,coins) values(buyer_id,1000);
 for i in 1..16 loop
  u:=gen_random_uuid();
  insert into auth.users(id) values (u);
  insert into roads.player(uid,name) values(u,'Seller'||i) returning pid into seller_id;
  insert into roads.account_hero(pid,source,state,portrait) values(seller_id,'device','{}','{"wins":0}');
  insert into roads.purse(pid,coins) values(seller_id,0);
  insert into roads.stores113(pid,stock) values(seller_id,'{100,0,0,0,0}');
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',u::text,true);
  rec:=public.roads_trade114('board');
  rec:=public.roads_trade114('sell',jsonb_build_object('day',rec->'day','rev',rec->'rev','good',0,'lots',10,'price',4));
  reset role;
 end loop;
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',buyer::text,true);
 rec:=public.roads_trade114('board');
 assert rec->>'more'='true' and jsonb_array_length(rec->'orders')=12;
 rec:=public.roads_trade114('board','{"offset":12}');
 assert rec->>'more'='false' and jsonb_array_length(rec->'orders')=4;
 rec:=public.roads_trade114('buy',jsonb_build_object('day',rec->'day','rev',rec->'rev','good',0,'lots',100,'price',5));
 assert rec->>'gold'='1000' and rec#>>'{stock,0}'='1000' and rec->>'locked'='0' and rec->>'wood'='0';
 reset role;
 assert (select sum(lots)=100 and sum(fee)=200 from roads.receipt114);
 assert (select min(lots)=3 and max(lots)=4 and sum(lots)=60 from roads.orders114);
 assert (select sum(coins*5+change114)=4800 from roads.purse);
 update roads.orders114 set ends=clock_timestamp()-interval '1 second';
 set local role authenticated;
 rec:=public.roads_trade114('board');
 assert rec->'orders'='[]'::jsonb;
 reset role;
 assert (select sum(stock[1])=1600 from roads.stores113);
 assert (select sum(coins*5+change114)=4800 from roads.purse);
end $$;
rollback;
