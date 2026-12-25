-- Disposable empty database after migrations through 021. Fixtures roll back.
begin;
do $$
declare
 u uuid:=gen_random_uuid();v uuid:=gen_random_uuid(); p int;q int;lot int; m text; a jsonb;b jsonb;
begin
 if exists(select from roads.player) then raise exception 'Use an isolated empty test database';end if;
 insert into auth.users(id) values(u),(v);
 insert into roads.player(uid,name) values(u,'Aspen') returning pid into p;
 insert into roads.player(uid,name) values(v,'Beech') returning pid into q;
 insert into roads.account_hero(pid,source,state) values(p,'device','{"k":0}'),(q,'campaign',null);
 insert into roads.purse(pid,coins,change114) values(p,13,3),(q,10,2);
 insert into roads.stores113(pid) values(p),(q);
 insert into roads.auction113(seller,good,price,bidder,ends) values(p,2,9,q,now()-interval '1 minute'),(p,0,3,null,now()-interval '1 minute');
 insert into roads.auction113(seller,good,price) values(p,1,3) returning id into lot;
 assert not has_function_privilege('anon','public.roads_exchange113(text,jsonb)','EXECUTE');
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',u::text,true);
 a:=public.roads_exchange113('board');
 assert a->>'coins'='22' and a->>'change114'='3' and a#>>'{stock,0}'='1' and a#>>'{recent,0,price}'='9';
 a:=public.roads_exchange113('cancel',a||jsonb_build_object('id',lot));
 assert a#>>'{stock,1}'='1' and a->'lots'='[]'::jsonb;
 foreach m in array array['craft','forge','sell','bid'] loop
  begin
   perform public.roads_exchange113(m,a||'{"good":0}'::jsonb);
   raise exception 'Retired operation accepted: %',m;
  exception when others then if sqlerrm<>'requirements' then raise;end if;end;
 end loop;
 a:=public.roads_market('wallet');
 assert a->>'change114'='3';
 a:=public.roads_market('work',jsonb_build_object('job',0,'rev',a->'rev'));
 a:=public.roads_exchange113('harvest',a||jsonb_build_object('day',public.roads_exchange113('board')->'day'));
 assert a->>'coins'='32' and a->>'change114'='3' and a#>>'{stock,1}'='2' and a#>>'{stock,0}'='2';
 perform set_config('request.jwt.claim.sub',v::text,true);
 b:=public.roads_exchange113('board');
 assert b->>'coins'='10' and b->>'change114'='2' and b#>>'{stock,2}'='1';
 assert b#>>'{recent,0,bought}'='true';
end $$;
rollback;
