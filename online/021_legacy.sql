-- Preserve the 1.13 balance, pending lots, receipts, raid and daily supplies.
-- Only the new market may create resource orders or start new production.
-- Keep the original grants and all existing account and campaign checks.
do $patch$
declare
 api text; src text;
 coins text:=$s$'coins',coalesce((select coins from roads.purse where pid=me),0)$s$;
 old_ops text:=$s$'board','harvest','craft','iron','forge','deliver','sell','cancel','bid','raid','claim','bless'$s$;
begin
 foreach api in array array['public.roads_world(text,jsonb)','public.roads_realm(text,jsonb)','public.roads_age(text,jsonb)'] loop
  src:=pg_get_functiondef(api::regprocedure);
  if strpos(src,coins)=0 then raise exception 'Missing purse on %',api;end if;
  src:=replace(src,coins,$s$'change114',coalesce((select change114 from roads.purse where pid=me),0),$s$||coins);
  src:=replace(src,'Відгадано! +4 ◇','Відгадано! +20 ⬡');
  src:=replace(src,'Міська варта додала 2 ◇ новачкові.','Міська варта додала 10 ⬡ новачкові.');
  src:=replace(src,'to_jsonb(s) from roads.dashboard s',$s$to_jsonb(s)||jsonb_build_object('change114',coalesce((select sum(change114) from roads.purse),0)) from roads.dashboard s$s$);
  execute src;
 end loop;
 src:=pg_get_functiondef('public.roads_exchange113(text,jsonb)'::regprocedure);
 if strpos(src,old_ops)=0 or strpos(src,$s$'coins',w.coins,$s$)=0 then raise exception 'Missing 019 exchange';end if;
 src:=replace(src,old_ops,$s$'board','harvest','iron','deliver','cancel','raid','claim','bless'$s$);
 src:=replace(src,$s$'coins',w.coins,$s$,$s$'coins',w.coins,'change114',w.change114,$s$);
 -- Keep any new inventory slots intact when collecting the daily starter bundle.
 src:=replace(src,'stock=array[stock[1]+1,stock[2]+1,stock[3],stock[4],stock[5]]','stock[1]=stock[1]+1,stock[2]=stock[2]+1');
 execute src;
end $patch$;
