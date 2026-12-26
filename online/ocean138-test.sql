-- Test database only.
begin;
create function pg_temp.rig138(a jsonb) returns jsonb language sql as $$
 select jsonb_build_object('rev',a->'rev','day',a->'day')
$$;
create function pg_temp.denyOcean138(op text,arg jsonb) returns void language plpgsql as $$
begin
 begin
  perform public.roads_ocean138(op,arg);
 exception when raise_exception then
  if sqlerrm in ('invalid138','stale138','travel138','profile') then return;end if;
  raise;
 end;
 raise exception 'Unexpected success % %',op,arg;
end $$;
do $test$
declare
 u uuid:=gen_random_uuid();v uuid:=gen_random_uuid();me int;other_id int;f jsonb;a jsonb;old jsonb;
 zone int;i int;k int; realm int;initial jsonb;
begin
 if has_function_privilege('anon','public.roads_ocean138(text,jsonb)','execute')
 or has_table_privilege('authenticated','roads.fleet138','select,insert,update,delete') then raise exception 'permissions';end if;
 insert into auth.users(id) values(u),(v);
 insert into roads.player(uid,name) values(u,'Капітан') returning pid into me;
 insert into roads.player(uid,name) values(v,'Моряк') returning pid into other_id;
 insert into roads.account_hero(pid,source) values(me,'campaign'),(other_id,'campaign');
 insert into roads.campaign(pid,rev,frame) values(me,1,'{"state":{"place":"travel","zone":2,"k":0,"r":1,"g":5,"e":null}}'),
  (other_id,1,'{"state":{"place":"estate","zone":2,"k":200,"r":0}}');
 insert into roads.domains121(founder,kind,name,personal,home,sigil,law,nature)
 values(me,'kingdom','Альбіон',false,1,1,1,1) returning id into realm;
 perform set_config('request.jwt.claim.sub',v::text,true);
 set local role authenticated;
 f:=public.roads_ocean138('read');
 perform pg_temp.denyOcean138('sail',pg_temp.rig138(f)||'{"pick":0}');
 perform set_config('request.jwt.claim.sub',u::text,true);
 f:=public.roads_ocean138('read');
 perform pg_temp.denyOcean138('sail',pg_temp.rig138(f)||'{"pick":0,"wins":200}');
 reset role;
 for i in 0..4 loop
  k:=(array[1,10,30,80,200])[i+1];zone:=(array[2,3,1,4,0])[i+1];
  update roads.campaign set frame=jsonb_set(jsonb_set(frame,'{state,k}',to_jsonb(k)),'{state,zone}',to_jsonb(zone)) where pid=me;
  select frame into initial from roads.campaign where pid=me;
  set local role authenticated;
  f:=public.roads_ocean138('read');a:=pg_temp.rig138(f);
  if i<4 then perform pg_temp.denyOcean138('sail',a||jsonb_build_object('pick',i+1));end if;
  perform pg_temp.denyOcean138('trade',a);
  perform pg_temp.denyOcean138('sail',a||'{"pick":0,"day":"2000-01-01"}');
  f:=public.roads_ocean138('sail',a||jsonb_build_object('pick',i,'zone',4,'pid',other_id));
  if (f->>'origin')::int<>zone then raise exception 'origin %',f;end if;
  perform pg_temp.denyOcean138('land',a||'{"pick":0}');
  perform pg_temp.denyOcean138('trade',pg_temp.rig138(f));
  perform pg_temp.denyOcean138('land',pg_temp.rig138(f)||'{"pick":3}');
  perform pg_temp.denyOcean138('land',pg_temp.rig138(f)||jsonb_build_object('pick',2,'answer',(array[0,0,1,1,1])[i+1]));
  f:=public.roads_ocean138('land',pg_temp.rig138(f)||jsonb_build_object('pick',2,'answer',(array[1,1,0,0,0])[i+1]));
  if ((f->>'finds')::int & (1<<(i*3+2)))=0 then raise exception 'lost discovery %',f;end if;
  old:=f;f:=public.roads_ocean138('trade',pg_temp.rig138(f));
  if (f->>'bonus')::int<>4+(f->>'ship')::int or (f->>'shipment')::int<>(i=2)::int then raise exception 'bonus %',f;end if;
  perform pg_temp.denyOcean138('trade',pg_temp.rig138(old));
  perform pg_temp.denyOcean138('trade',pg_temp.rig138(f));
  f:=public.roads_ocean138('return',pg_temp.rig138(f));
  f:=public.roads_ocean138('sail',pg_temp.rig138(f)||jsonb_build_object('pick',i));
  f:=public.roads_ocean138('land',pg_temp.rig138(f)||jsonb_build_object('pick',1,'answer',(array[1,0,1,0,1])[i+1]));
  perform pg_temp.denyOcean138('trade',pg_temp.rig138(f));
  f:=public.roads_ocean138('return',pg_temp.rig138(f));
  if i=0 then
   f:=public.roads_ocean138('upgrade',pg_temp.rig138(f));
   if not f @> '{"ship":1,"marks":0}' then raise exception 'ship %',f;end if;
   perform pg_temp.denyOcean138('upgrade',pg_temp.rig138(f));
  end if;
  reset role;
  if (select frame from roads.campaign where pid=me)<>initial then raise exception 'campaign was modified';end if;
 end loop;
 if (select stock from roads.domains121 where id=realm)<>6 then raise exception 'supply';end if;
 update roads.fleet138 set day=day-1 where pid=me;
 set local role authenticated;
 if public.roads_ocean138('read')->>'markets'<>'0' then raise exception 'day';end if;
 perform set_config('request.jwt.claim.sub',v::text,true);
 if not public.roads_ocean138('read') @> '{"ports":0,"ship":0,"marks":0}' then raise exception 'cross-account';end if;
 reset role;
end $test$;
select 'PASS sea routes, shipyard, active hero, actual ports, discoveries, kingdom goods, day rollover and repeated calls' as test;
rollback;
