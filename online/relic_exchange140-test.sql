-- Disposable test database only, after 001–046. No live accounts.
begin;
create function pg_temp.swap_deny140(action text,params jsonb,expected text) returns void
language plpgsql as $$
begin
 begin
  perform public.roads_exchange140(action,params);
 exception when raise_exception then
  if sqlerrm=expected then return;end if;raise;
 end;
 raise exception 'Unexpected success: % %',action,params;
end $$;
do $test$
declare
 u uuid:=gen_random_uuid();v uuid:=gen_random_uuid();w uuid:=gen_random_uuid();
 a int;b int;d int;response jsonb;listing jsonb;inventory jsonb;old_frame jsonb;rev_a bigint;
begin
 assert not has_function_privilege('anon','public.roads_exchange140(text,jsonb)','execute');
 assert not has_function_privilege('authenticated','roads.adjust_jewel140(jsonb,integer,integer)','execute');
 assert not has_table_privilege('authenticated','roads.offer140','select,insert,update,delete');
 assert not has_table_privilege('authenticated','roads.salvage140','select,insert,update,delete');
 assert (select count(*)=2 from pg_class where oid in ('roads.offer140'::regclass,'roads.salvage140'::regclass) and relrowsecurity);
 insert into auth.users(id) values(u),(v),(w);
 insert into roads.player(uid,name) values(u,'Олена') returning pid into a;
 insert into roads.player(uid,name) values(v,'Славко') returning pid into b;
 insert into roads.player(uid,name) values(w,'Лада') returning pid into d;
 insert into roads.account_hero(pid,source) values(a,'campaign'),(b,'campaign'),(d,'campaign');
 insert into roads.campaign(pid,rev,frame) values
  (a,1,'{"state":{"k":15,"zone":0,"g":72,"r":0,"place":"square","jewels140":{"owned":[16,48],"copies":{"16":2,"48":1},"levels":{"16":6},"worn":[16,-1,-1,-1,-1,-1,-1,-1],"dust":3}},"view":{"tag":"stable"}}'),
  (b,1,'{"state":{"k":0,"zone":0,"g":9,"r":0,"place":"square","jewels140":{"owned":[104],"copies":{"104":1},"levels":{"104":5}}}}'),
  (d,1,'{"state":{"k":10,"zone":0,"r":0,"place":"square","kit180":[1,2,3]}}');
 insert into roads.fleet138(pid,finds) values (d,257);
 select frame into old_frame from roads.campaign where pid=a;
 perform set_config('request.jwt.claim.sub',u::text,true);
 set local role authenticated;
 perform pg_temp.swap_deny140('offer','{"give":16,"want":16}','invalid140');
 perform pg_temp.swap_deny140('offer','{"give":16,"want":102}','invalid140');
 perform pg_temp.swap_deny140('offer','{"give":16,"want":120}','invalid140');
 perform pg_temp.swap_deny140('offer','{"give":16,"want":8}','invalid140');
 perform pg_temp.swap_deny140('offer','{"give":16,"want":17,"copies":5}','invalid140');
 perform pg_temp.swap_deny140('offer','{"give":48,"want":56}','rank140');
 perform pg_temp.swap_deny140('offer','{"give":17,"want":16}','copy140');
 response:=public.roads_exchange140('offer','{"give":16,"want":104}');
 select jsonb_build_object('id',v140->'id') into listing from jsonb_array_elements(response->'offers') v140 where v140->>'owner'=a::text;
 assert listing is not null;
 perform pg_temp.swap_deny140('offer','{"give":16,"want":104}','already140');
 perform pg_temp.swap_deny140('accept',listing,'owner140');
 perform set_config('request.jwt.claim.sub',v::text,true);
 perform pg_temp.swap_deny140('cancel',listing,'owner140');
 perform pg_temp.swap_deny140('accept',listing,'rank140');
 reset role;
 assert (select rev=2 and frame#>>'{state,jewels140,copies,16}'='1' from roads.campaign where pid=a);
 update roads.campaign set frame=jsonb_set(frame,'{state,k}','1') where pid=b;
 update roads.campaign set frame=jsonb_set(frame,'{state,dead}','true') where pid=a;
 set local role authenticated;
 perform pg_temp.swap_deny140('accept',listing,'busy140');
 reset role;
 update roads.campaign set frame=frame#-'{state,dead}' where pid=a;
 set local role authenticated;
 perform public.roads_exchange140('accept',listing);
 perform pg_temp.swap_deny140('accept',listing,'stale140');
 reset role;
 select frame#>'{state,jewels140}',rev into inventory,rev_a from roads.campaign where pid=a;
 assert rev_a=3 and inventory->'owned'='[16,48,104]' and inventory->'copies'='{"16":1,"48":1}';
 assert inventory->'levels'='{"16":6}' and inventory->'worn'='[16,-1,-1,-1,-1,-1,-1,-1]' and inventory->>'dust'='3';
 assert (select frame#-'{state,jewels140}'=old_frame#-'{state,jewels140}' from roads.campaign where pid=a);
 select frame#>'{state,jewels140}' into inventory from roads.campaign where pid=b;
 assert inventory->'owned'='[104,16]' and inventory->'levels'='{"104":5}' and inventory->'copies'='{}';
 perform set_config('request.jwt.claim.sub',u::text,true);
 set local role authenticated;
 response:=public.roads_exchange140('offer','{"give":16,"want":104}');
 select jsonb_build_object('id',v140->'id') into listing from jsonb_array_elements(response->'offers') v140 where v140->>'owner'=a::text;
 perform public.roads_exchange140('cancel',listing);
 perform pg_temp.swap_deny140('cancel',listing,'stale140');
 perform set_config('request.jwt.claim.sub',w::text,true);
 assert public.roads_exchange140()->>'sea'='2';
 perform pg_temp.swap_deny140('sea','{"finds":32767}','invalid140');
 response:=public.roads_exchange140('sea');
 assert response->>'sea'='1' and response->>'prize'='16';
 reset role;
 update roads.campaign set frame=jsonb_set(frame,'{state,jewels140,copies,16}','999') where pid=d;
 set local role authenticated;
 perform pg_temp.swap_deny140('sea','{}','full140');
 assert public.roads_exchange140()->>'sea'='1';
 reset role;
 update roads.campaign set frame=frame#-'{state,jewels140,copies,16}' where pid=d;
 set local role authenticated;
 response:=public.roads_exchange140('sea');
 assert response->>'sea'='0' and response->>'prize'='16';
 perform pg_temp.swap_deny140('sea','{}','empty140');
 reset role;
 assert (select frame#>>'{state,jewels140,copies,16}'='1' from roads.campaign where pid=a);
 assert (select rev=3 and frame#>'{state,kit180}'='[1,2,3]' and frame#>'{state,jewels140,owned}'='[16]'
    and frame#>'{state,jewels140,copies}'='{"16":1}' from roads.campaign where pid=d);
end $test$;
rollback;
