-- Disposable empty local database only. Test auth.jwt() reads request.jwt.claims.
begin;
do $$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); p int; q int; rec jsonb; today jsonb;
 seal int; trade int; data jsonb; user114 uuid; peer int; test_day date:=roads.today();
begin
 if exists(select from roads.player) then raise exception 'Use a disposable empty test database';end if;
 assert not has_function_privilege('anon','public.roads_metrics114()','EXECUTE');
 assert not has_function_privilege('authenticated','roads.flow114(integer,bigint,bigint,integer,integer,integer)','EXECUTE');
 assert not has_table_privilege('authenticated','roads.metrics114','SELECT');
 assert not has_table_privilege('authenticated','roads.flows114','SELECT,INSERT,DELETE,UPDATE');
 select to_jsonb(v) into rec from roads.metrics114 v;
 assert jsonb_array_length(rec->'days')=15 and jsonb_array_length(rec->'goods')=7;
 assert rec->>'coverage'='0' and rec->>'growthPct' is null and rec#>>'{days,14,complete}'='false';
 insert into auth.users(id) values(a),(b);
 insert into roads.player(uid,name) values(a,'Peasant') returning pid into p;
 insert into roads.player(uid,name) values(b,'Seller') returning pid into q;
 insert into roads.account_hero(pid,source,state,portrait) values
 (p,'campaign',null,null),(q,'device','{"g":99999999}','{"wins":200}');
 insert into roads.campaign(pid,rev,frame) values(p,1,'{"state":{"k":0,"zone":0,"g":30}}');
 insert into roads.purse(pid,coins) values(p,100),(q,0);
 insert into roads.stores113(pid,stock) values(p,'{0,0,0,0,0}'),(q,'{40,0,0,0,0}');
 insert into roads.guild114(pid,stamp,timber,stone,xp) values(p,test_day,0,0,0),(q,test_day,20,6,2);
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',a::text,true);
 perform set_config('request.jwt.claims','{"user_metadata":{"draconia_admin":true}}',true);
 begin
  perform public.roads_metrics114();
  raise exception 'user-controlled metadata granted admin';
 exception when others then
  if sqlerrm<>'profile' then raise;end if;
 end;
 rec:=public.roads_trade114('board');
 rec:=public.roads_trade114('buy',jsonb_build_object('rev',rec->'rev','day',test_day,'good',0,'price',4,'lots',3));
 assert rec->>'locked'='120';
 reset role;
 select days->14 into today from roads.metrics114;
 assert today->>'net'='500' and today->>'cash'='380' and today->>'held'='120';
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',b::text,true);
 rec:=public.roads_trade114('board');
 rec:=public.roads_trade114('sell',jsonb_build_object('rev',rec->'rev','day',test_day,'good',0,'price',3,'lots',1));
 rec:=public.roads_trade114('guild',jsonb_build_object('rev',rec->'rev','day',test_day));
 rec:=public.roads_trade114('contract',jsonb_build_object('rev',rec->'rev','day',test_day,'id',0));
 reset role;
 select days->14 into today from roads.metrics114;
 -- 500 seed + 20 timber + 110 contract - 2 fee; transferred principal nets out.
 assert today->>'net'='628' and today->>'held'='80' and today->>'turnover'='40' and today->>'active'='2';
 assert today->>'fees'='2' and today->>'lots'='1' and today->>'timber'='20' and today->>'contracts'='110';
 assert today#>>'{bands,0,band}'='-1' and today#>>'{bands,1,band}'='0';
 update roads.orders114 set ends=clock_timestamp()-interval '1 second';
 perform public.roads_trade114('board');
 select days->14 into today from roads.metrics114;
 assert today->>'net'='628' and today->>'held'='0';
 -- A bid merely reserves gold. Releasing escrow and settling a sale burns only its fee.
 insert into roads.seals114(maker,milestone,kind,holder) values(q,12,0,q) returning id into seal;
 perform roads.pay114(p,-50);
 insert into roads.art_lots114(seller,bidder,price,good,ends) values(q,p,50,seal,clock_timestamp()-interval '1 second') returning id into trade;
 select days->14 into today from roads.metrics114;
 assert today->>'net'='628' and today->>'held'='50';
 perform public.roads_art114('board');
 select days->14 into today from roads.metrics114;
 assert today->>'held'='0' and today->>'artTurnover'='50' and today->>'artSales'='1';
 assert (today->>'net')::int=628-(today->>'artFees')::int;
 perform roads.pay114(p,-20);
 insert into roads.auction113(seller,bidder,good,price) values(q,p,0,4);
 select days->14 into today from roads.metrics114;
 assert today->>'held'='20' and (today->>'net')::int=628-(today->>'artFees')::int;
 -- Artificial two-week fixture. A repeated pair cannot outweigh other pairs
 -- or make a week eligible without 20 distinct unordered trading pairs.
 update roads.flows114 set day=test_day-15 where band=-2;
 insert into roads.receipt114(buyer,seller,good,price,lots,fee,at_time)
  select case when i%2=0 then p else q end,case when i%2=0 then q else p end,0,5,1,3,
   ((test_day-10)+time '12:00') at time zone 'Europe/Kyiv' from generate_series(1,40) i;
 for i in 1..20 loop
  user114:=gen_random_uuid();
  insert into auth.users(id) values (user114);
  insert into roads.player(uid,name) values(user114,'Trader'||i) returning pid into peer;
  insert into roads.receipt114(buyer,seller,good,price,lots,fee,at_time)
   select peer,q,g,base+rise,1,2,((test_day-10+7*rise)+time '12:00') at time zone 'Europe/Kyiv'
   from (values (0,3),(3,11),(5,5),(6,14)) as goods(g,base) cross join generate_series(0,1) as w(rise);
  if i=19 then
   select to_jsonb(v) into data from roads.metrics114 v;
   assert data#>>'{goods,0,priorPairs}'='20' and data#>>'{goods,0,lastPairs}'='19';
   assert data->>'growthPct' is null and data->>'priorBasket' is null and data->>'lastBasket' is null;
  end if;
 end loop;
 select to_jsonb(v) into data from roads.metrics114 v;
 assert data->>'coverage'='14' and data->>'priorBasket'='163' and data->>'lastBasket'='187';
 assert (data->>'growthPct')::numeric=14.72;
 assert data::text not like '%Peasant%' and data::text not like '%Seller%' and data::text not like '%"pid"%';
 set local role authenticated;
 perform set_config('request.jwt.claims','{"app_metadata":{"draconia_admin":true}}',true);
 if auth.jwt()#>>'{app_metadata,draconia_admin}'='true' then
  assert public.roads_metrics114()=data;
  perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  begin
   perform public.roads_metrics114();
   raise exception 'missing profile granted admin';
  exception when others then
   if sqlerrm<>'profile' then raise;end if;
  end;
 else
  raise notice 'auth.jwt() fixture does not expose app_metadata; admin success test skipped';
 end if;
 reset role;
end $$;
rollback;
