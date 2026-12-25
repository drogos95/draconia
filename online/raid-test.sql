-- Disposable empty test database only, migrations 001–025. Fixtures roll back.
begin;
create function pg_temp.reject115(action text,payload jsonb,expected text) returns void language plpgsql as $$
begin
 begin perform public.roads_exchange113(action,payload);
 exception when others then if sqlerrm=expected then return;end if;raise;
 end;
 raise exception 'Accepted invalid raid operation %',action;
end $$;
do $$
declare
 u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); z uuid:=gen_random_uuid();
 p int; q int; r int; d date:=roads.today(); daily_role int; other_role int; third int;
 a jsonb; b jsonb; c jsonb; x jsonb; bid jsonb; old jsonb;
begin
 if exists(select from roads.player) or exists(select from roads.support115) then
  raise exception 'Use an isolated empty test database';
 end if;
 assert not has_function_privilege('anon','public.roads_exchange113(text,jsonb)','execute');
 assert not has_function_privilege('authenticated','roads.formation115(date)','execute');
 assert not has_table_privilege('authenticated','roads.support115','insert');
 assert not has_table_privilege('anon','roads.support115','select');
 assert (select relrowsecurity from pg_class where oid='roads.support115'::regclass);
 select f.weak into daily_role from roads.formation115(d) f;
 other_role:=(daily_role+1)%3;third:=(daily_role+2)%3;
 assert (select f.weak=other_role from roads.formation115(d+1) f);
 assert (select f.weak=third from roads.formation115(d+2) f);
 assert (select f.weak=daily_role from roads.formation115(d+3) f);
 insert into auth.users(id) values(u),(v),(z);
 insert into roads.player(uid,name) values(u,'Carver') returning pid into p;
 insert into roads.player(uid,name) values(v,'Frost') returning pid into q;
 insert into roads.player(uid,name) values(z,'Lark') returning pid into r;
 insert into roads.account_hero(pid,source,state) values
  (p,'device','{"g":987654,"k":0,"stock114":[0,9,9,9,9,9,9]}'),(q,'campaign',null);
 insert into roads.campaign(pid,rev,frame) values(q,1,'{"state":{"k":200,"zone":0,"g":123}}');
 insert into roads.purse(pid,coins,change114) values(p,0,3),(q,0,4);
 insert into roads.stores113(pid,stock) values(p,'{0,0,0,0,1}'),(q,'{0,0,0,0,1}');
 insert into roads.guild114(pid,grain) values(p,0),(q,1);
 insert into roads.raid113(pid,day,role,claimed) values(p,d-1,daily_role,true);
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',z::text,true);
 perform pg_temp.reject115('board','{}','profile');
 perform set_config('request.jwt.claim.sub',u::text,true);
 a:=public.roads_exchange113('board');
 assert a#>>'{raid,weak}'=daily_role::text and a#>>'{raid,grain}'='0' and a#>>'{raid,role}' is null
  and a#>>'{raid,won}'='false' and a#>>'{raid,bonus}'='false';
 perform pg_temp.reject115('hire',a||jsonb_build_object('role',daily_role),'requirements');
 a:=public.roads_exchange113('raid',a||jsonb_build_object('role',other_role));
 bid:=a||jsonb_build_object('role',daily_role,'pid',q,'grain',10,'cost',0);
 perform pg_temp.reject115('hire',bid||jsonb_build_object('day',d-1),'changed');
 perform pg_temp.reject115('hire',bid||jsonb_build_object('rev',0),'changed');
 perform pg_temp.reject115('hire',bid||jsonb_build_object('role',other_role),'requirements');
 perform pg_temp.reject115('hire',bid||jsonb_build_object('role',third),'requirements');
 perform pg_temp.reject115('hire',bid||jsonb_build_object('role',null),'requirements');
 perform pg_temp.reject115('hire',bid,'requirements');
 perform pg_temp.reject115('claim',a||'{"torch":false,"bonus":true,"helper":1}'::jsonb,'requirements');
 x:=public.roads_exchange113('board');
 assert x->'rev'=a->'rev' and x#>>'{stock,4}'='1' and x#>>'{raid,helper}' is null;
 reset role;
 assert not exists(select from roads.support115);
 update roads.guild114 set grain=1 where pid=p;
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',v::text,true);
 b:=public.roads_exchange113('board');
 b:=public.roads_exchange113('raid',b||jsonb_build_object('role',other_role));
 assert b#>>'{raid,won}'='false' and b#>>array['raid','counts',other_role::text]='2';
 perform set_config('request.jwt.claim.sub',u::text,true);
 a:=public.roads_exchange113('hire',bid);
 assert a#>>'{raid,won}'='true' and a#>>'{raid,bonus}'='true' and a#>>'{raid,helper}'=daily_role::text;
 assert a#>>array['raid','counts',daily_role::text]='1' and jsonb_array_length(a->'participants')=1;
 assert a#>>'{raid,grain}'='0' and a#>>'{stock,4}'='0' and a->>'coins'='0' and a->>'change114'='3';
 perform pg_temp.reject115('hire',bid,'changed');
 perform pg_temp.reject115('hire',a||jsonb_build_object('role',daily_role),'changed');
 perform pg_temp.reject115('claim',a||'{"torch":true}'::jsonb,'requirements');
 perform set_config('request.jwt.claim.sub',v::text,true);
 perform pg_temp.reject115('hire',b||jsonb_build_object('role',daily_role),'changed');
 b:=public.roads_exchange113('board');
 assert b#>>'{stock,4}'='1' and b#>>'{raid,grain}'='1';
 b:=public.roads_exchange113('bless',b||jsonb_build_object('pid',p));
 b:=public.roads_exchange113('claim',b||'{"torch":false,"amount":5000}'::jsonb);
 assert b#>>'{raid,iron}'='true' and b#>>'{stock,3}'='1' and b->>'coins'='10' and b->>'change114'='4';
 perform pg_temp.reject115('claim',b||'{"torch":false}'::jsonb,'requirements');
 perform set_config('request.jwt.claim.sub',u::text,true);
 perform pg_temp.reject115('claim',a||'{"torch":false}'::jsonb,'changed');
 a:=public.roads_exchange113('board');
 assert a#>>'{stock,2}'='1' and a->>'blessedBy'='Frost';
 a:=public.roads_exchange113('claim',a||'{"torch":true}'::jsonb);
 assert a->>'coins'='20' and a->>'change114'='3' and a#>>'{raid,iron}'='true'
  and a#>>'{raid,claimed}'='true' and a->'stock'='[0,0,0,1,0]'::jsonb;
 perform pg_temp.reject115('claim',a||'{"torch":false}'::jsonb,'requirements');
 reset role;
 assert (select count(*)=1 from roads.support115);
 assert (select state->>'g'='987654' and state#>>'{stock114,6}'='9' from roads.account_hero where pid=p);
 assert (select rev=1 and frame#>>'{state,g}'='123' from roads.campaign where pid=q);
 assert (select claimed and not iron115 from roads.raid113 where pid=p and day=d-1);

 -- Second isolated scenario, a real teammate arrives between the hire preview
 -- and confirmation. Both standard roles win, only the counter adds iron.
 delete from roads.support115 where day=d;
 delete from roads.raid113 where day=d;
 insert into roads.account_hero(pid,source,state) values(r,'device','{"k":0}');
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',v::text,true);
 b:=public.roads_exchange113('raid',b||jsonb_build_object('role',third));
 old:=b;
 perform set_config('request.jwt.claim.sub',u::text,true);
 a:=public.roads_exchange113('raid',a||jsonb_build_object('role',other_role));
 assert a#>>'{raid,won}'='true' and a#>>'{raid,bonus}'='false';
 perform set_config('request.jwt.claim.sub',v::text,true);
 perform pg_temp.reject115('hire',old||jsonb_build_object('role',daily_role),'changed');
 b:=public.roads_exchange113('board');
 assert b->'rev'=old->'rev' and b#>>'{stock,4}'='1' and b#>>'{raid,grain}'='1';
 b:=public.roads_exchange113('claim',b||'{"torch":false,"bonus":true}'::jsonb);
 assert b#>>'{stock,3}'='1' and b#>>'{raid,iron}'='false';
 perform set_config('request.jwt.claim.sub',z::text,true);
 c:=public.roads_exchange113('board');
 perform pg_temp.reject115('claim',c||'{"torch":false}'::jsonb,'requirements');
 c:=public.roads_exchange113('raid',c||jsonb_build_object('role',daily_role));
 assert c#>>'{raid,bonus}'='true';
 perform set_config('request.jwt.claim.sub',v::text,true);
 b:=public.roads_exchange113('board');
 assert b#>>'{raid,iron}'='false' and b#>>'{raid,claimed}'='true';
 perform pg_temp.reject115('claim',b||'{"torch":false}'::jsonb,'requirements');
 perform set_config('request.jwt.claim.sub',u::text,true);
 a:=public.roads_exchange113('claim',a||'{"torch":false}'::jsonb);
 assert a#>>'{stock,3}'='2' and a#>>'{raid,iron}'='true';
 reset role;
 assert not exists(select from roads.support115);
end $$;
rollback;
