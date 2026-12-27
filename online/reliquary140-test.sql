-- Disposable test database only, after 001–045. All fixtures roll back.
begin;
create function pg_temp.relic_deny140(action text,params jsonb,expected text) returns void
language plpgsql as $$
begin
 begin
  perform public.roads_reliquary140(action,params);
 exception when raise_exception then
  if sqlerrm=expected then return;end if;raise;
 end;
 raise exception 'Unexpected success: % %',action,params;
end $$;
do $test$
declare
 u uuid:=gen_random_uuid();v uuid:=gen_random_uuid();w uuid:=gen_random_uuid();
 a int;b int;other int;response jsonb;claimed jsonb;n int;req int;
begin
 assert not has_function_privilege('anon','public.roads_reliquary140(text,jsonb)','execute');
 assert not has_table_privilege('authenticated','roads.relic140','select,insert,update,delete');
 assert not has_table_privilege('authenticated','roads.relic_history140','select,insert,update,delete');
 assert (select count(*)=2 from pg_class where oid in ('roads.relic140'::regclass,'roads.relic_history140'::regclass) and relrowsecurity);
 insert into auth.users(id) values(u),(v),(w);
 insert into roads.player(uid,name) values(u,'Хранитель') returning pid into a;
 insert into roads.player(uid,name) values(v,'Лицар') returning pid into b;
 insert into roads.player(uid,name) values(w,'Гість') returning pid into other;
 insert into roads.account_hero(pid,source) values(a,'campaign'),(b,'campaign');
 insert into roads.campaign(pid,rev,frame) values
  (a,1,'{"state":{"k":0,"zone":0,"r":0,"place":"square"}}'),
  (b,1,'{"state":{"k":200,"zone":0,"r":0,"place":"square"}}');
 perform set_config('request.jwt.claim.sub',w::text,true);
 set local role authenticated;
 perform pg_temp.relic_deny140('list','{}','profile');
 perform set_config('request.jwt.claim.sub',u::text,true);
 response:=public.roads_reliquary140();
 assert response->>'me'=a::text and response->>'k'='0' and jsonb_array_length(response->'items')=10;
 assert not response?'history' and response#>'{items,0,owner}'='null'::jsonb;
 perform pg_temp.relic_deny140('claim','{"id":-1}','invalid140');
 perform pg_temp.relic_deny140('claim','{"id":"2"}','invalid140');
 perform pg_temp.relic_deny140('claim','{"id":0,"k":200}','invalid140');
 perform pg_temp.relic_deny140('release','{}','invalid140');
 perform pg_temp.relic_deny140('list','{"pid":1}','invalid140');
 reset role;
 for n in 0..9 loop
  req:=(array[1,4,8,12,20,35,50,90,150,200])[n+1];
  update roads.campaign set frame=jsonb_set(frame,'{state,k}',to_jsonb(req-1)) where pid=a;
  set local role authenticated;
  perform pg_temp.relic_deny140('claim',jsonb_build_object('id',n),'rank140');
  reset role;
  update roads.campaign set frame=jsonb_set(frame,'{state,k}',to_jsonb(req)) where pid=a;
  set local role authenticated;
  response:=public.roads_reliquary140('claim',jsonb_build_object('id',n));
  assert response->'items'->n->>'owner'=a::text and response->'items'->n->>'required'=req::text;
  assert public.roads_reliquary140('claim',jsonb_build_object('id',n))=response;
  if n<9 then perform public.roads_reliquary140('release',jsonb_build_object('id',n));end if;
  reset role;
 end loop;
 set local role authenticated;
 perform pg_temp.relic_deny140('claim','{"id":0}','already140');
 perform set_config('request.jwt.claim.sub',v::text,true);
 perform pg_temp.relic_deny140('release','{"id":9}','owner140');
 perform pg_temp.relic_deny140('claim','{"id":9}','taken140');
 reset role;
 for n in 0..6 loop
  req:=(array[0,1,4,12,35,90,150])[n+1];
  update roads.campaign set frame=jsonb_set(frame,'{state,k}',to_jsonb(200+req)) where pid=a;
  assert (public.roads_reliquary140()#>>'{items,9,level}')::int=n+1;
 end loop;
 update roads.relic140 set started=now()-interval '60 days',confirmed=now()-interval '50 days' where id=9;
 update roads.campaign set changed=now()-interval '46 days' where pid=a;
 update roads.player set active136=now()-interval '44 days' where pid=a;
 set local role authenticated;
 perform pg_temp.relic_deny140('claim','{"id":9}','taken140');
 reset role;
 update roads.player set active136=now()-interval '46 days', seen=now()-interval '46 days' where pid=a;
 set local role authenticated;
 assert public.roads_reliquary140()#>>'{items,9,available}'='true';
 claimed:=public.roads_reliquary140('claim','{"id":9}');
 assert claimed#>>'{items,9,level}'='1';
 assert claimed#>>'{items,9,owner}'=b::text and claimed#>>'{items,9,available}'='false';
 response:=public.roads_reliquary140('history','{"id":9}');
 assert jsonb_array_length(response->'history')=1 and response#>>'{history,0,owner}'=a::text;
 assert response#>>'{history,0,until}'=claimed#>>'{items,9,heldSince}';
 reset role;
 delete from auth.users where id=v;
 assert (select holder is null and started is null from roads.relic140 where id=9);
 assert (select count(*)=2 from roads.relic_history140 where id=9);
 assert (select count(*)=0 from roads.relic_history140 where holder=b);
end $test$;
rollback;
