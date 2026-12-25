-- Run only on an isolated empty database after 020, 021 and 022. No persistent fixtures.
begin;
create function pg_temp.port_rejected(args jsonb,reason text,cmd text default 'deliver') returns void language plpgsql as $$
begin
 begin perform public.roads_port114(cmd,args);
 exception when others then if sqlerrm=reason then return;end if;raise;
 end;
 raise exception 'Accepted invalid port request % %',cmd,args;
end $$;
do $$
declare
 u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); y uuid:=gen_random_uuid();
 p int;q int;r int;person int;other int;who uuid;day0 date:=roads.today();
 hv bigint;wr bigint;g int;n int; payload jsonb;res jsonb;shop jsonb;report jsonb;bad jsonb;
 device jsonb:='{"g":47,"k":0,"l":1,"r":0,"c":1,"sex70":1,"banquets114":15,"festival114":{"completed":4,"monuments":3}}';
 campaign0 jsonb:='{"law":2,"look":{"level":15,"race":2,"sex":0,"wins":200},"state":{"zone":2,"l":15,"k":200,"r":2,"sex70":0,"g":800,"stock114":[7,6,5,4,3,2,1],"banquets114":1,"festival114":{"completed":1,"monuments":1}}}';
begin
 if exists(select from roads.player) then raise exception 'Use an isolated empty test database';end if;
 assert not has_function_privilege('anon','public.roads_port114(text,jsonb)','EXECUTE');
 insert into auth.users(id) values(u),(v),(y);
 insert into roads.player(uid,name) values(u,'Aspen') returning pid into p;
 insert into roads.player(uid,name) values(v,'Beech') returning pid into q;
 insert into roads.player(uid,name) values(y,'Cedar') returning pid into r;
 insert into roads.account_hero(pid,source,rev,state) values(p,'device',7,device),(q,'campaign',1,null);
 insert into roads.campaign(pid,rev,frame) values(q,21,campaign0);
 insert into roads.purse(pid,coins,change114,rev) values(p,10,3,41),(q,10,3,82);
 insert into roads.stores113(pid,stock) values(p,'{10,10,10,10,10}'),(q,'{10,10,10,10,10}');
 insert into roads.guild114(pid,stone,grain,timber) values(p,10,10,10),(q,10,10,10);
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',y::text,true);
 perform pg_temp.port_rejected('{}','profile');
 perform pg_temp.port_rejected('{}','profile','chronicle');
 foreach who in array array[u,v] loop
  perform set_config('request.jwt.claim.sub',who::text,true);
  person:=case when who=u then p else q end;
  other:=case when who=u then q else p end;
  hv:=case when who=u then 7 else 21 end;
  wr:=case when who=u then 41 else 82 end;
  shop:=public.roads_trade114('board');
  assert shop->>'gold'='53' and shop->>'rev'=wr::text and shop->'stock'='[10,10,10,10,10,10,10]'::jsonb;
  payload:=jsonb_build_object('day',day0,'rev',wr,'heroRev',hv,'good',-1,'qty',7);
  perform pg_temp.port_rejected(payload,'requirements','deposit');
  perform pg_temp.port_rejected('[]','requirements');
  perform pg_temp.port_rejected(payload-'rev','changed');
  perform pg_temp.port_rejected(payload-'day','changed');
  perform pg_temp.port_rejected(payload-'heroRev','changed');
  perform pg_temp.port_rejected(payload||jsonb_build_object('day',day0-1),'changed');
  perform pg_temp.port_rejected(payload||jsonb_build_object('rev',case when who=u then 82 else 49 end),'changed');
  perform pg_temp.port_rejected(payload||jsonb_build_object('heroRev',case when who=u then 21 else 15 end),'changed');
  perform pg_temp.port_rejected(payload||'{"day":"not-a-date"}','requirements');
  foreach bad in array array['{"good":-2}'::jsonb,'{"good":7}','{"good":null}','{"qty":null}','{"qty":0}',
    '{"qty":-1}','{"qty":1.5}','{"qty":"x"}','{"qty":1000000001}','{"qty":999999999999999999999}',
    '{"qty":54}','{"good":0,"qty":11}','{"good":5,"qty":11}','{"good":6,"qty":11}'] loop
   perform pg_temp.port_rejected(payload||bad,'requirements');
  end loop;
  assert public.roads_trade114('board')=shop;
  -- Ignore client-supplied destination, fake price and state. Exercise every real storage slot.
  for g in -1..6 loop
   n:=case when g=-1 then 7 else g+1 end;
   payload:=jsonb_build_object('day',day0,'rev',wr,'heroRev',hv,'good',g,'qty',n,'pid',other,'price',0,
    'state','{"g":900000,"k":999}'::jsonb);
   res:=public.roads_port114('deliver',payload);
   assert res=jsonb_build_object('pid',person,'heroRev',hv+1,'good',g,'qty',n);
   wr:=wr+1;hv:=hv+1;
   perform pg_temp.port_rejected(payload,'changed');
   perform pg_temp.port_rejected(payload||jsonb_build_object('heroRev',hv),'changed');
   perform pg_temp.port_rejected(payload||jsonb_build_object('rev',wr),'changed');
  end loop;
  shop:=public.roads_trade114('board');
  assert shop->>'gold'='46' and shop->>'rev'=wr::text and shop->'stock'='[9,8,7,6,5,4,3]'::jsonb and shop->>'wood'='9';
  -- Device records are clearly marked, and no private state appears in the chronicle.
  report:=public.roads_port114('chronicle');
  assert report=jsonb_build_array(
   jsonb_build_object('pid',q,'name','Beech','verified',true,'banquets',1,'feasts',1,'monuments',1),
   jsonb_build_object('pid',p,'name','Aspen','verified',false,'banquets',15,'feasts',4,'monuments',3));
 end loop;
 reset role;
 assert (select rev=15 and state=device||'{"g":54,"stock114":[1,2,3,4,5,6,7]}'::jsonb from roads.account_hero where pid=p);
 assert not exists(select from roads.campaign where pid=p);
 assert (select rev=1 and state is null from roads.account_hero where pid=q);
 assert (select rev=29 and frame=jsonb_set(campaign0,'{state}',(campaign0->'state')||'{"g":807,"stock114":[8,8,8,8,8,8,8]}'::jsonb) from roads.campaign where pid=q);
 assert (select count(*)=2 from roads.purse where pid in(p,q) and coins=9 and change114=1);
 -- Malformed old saves, overflow and a failed write after debiting must not burn funds.
 update roads.account_hero set state=device||'{"g":9007199254740991,"stock114":[0],"banquets114":"invalid","festival114":{"completed":-1}}'::jsonb where pid=p;
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',u::text,true);
 payload:=jsonb_build_object('day',day0,'rev',49,'heroRev',15,'good',-1,'qty',1);
 perform pg_temp.port_rejected(payload,'requirements');
 perform pg_temp.port_rejected(payload||'{"good":0}','requirements');
 assert jsonb_array_length(public.roads_port114('chronicle'))=1;
 reset role;
 update roads.account_hero set state=device||'{"stock114":[1000000000,0,0,0,0,0,0]}'::jsonb where pid=p;
 set local role authenticated;
 perform pg_temp.port_rejected(payload||'{"good":0}','requirements');
 reset role;
 update roads.account_hero set state=device||jsonb_build_object('padding',repeat('a',800000)) where pid=p;
 set local role authenticated;
 perform pg_temp.port_rejected(payload,'requirements');
 shop:=public.roads_trade114('board');
 assert shop->>'gold'='46' and shop->>'rev'='49' and shop->'stock'='[9,8,7,6,5,4,3]'::jsonb;
end $$;
rollback;
