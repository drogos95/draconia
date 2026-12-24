begin;
do $$
declare a uuid:=gen_random_uuid();res jsonb;f jsonb:='{"state":{"l":1,"k":0,"g":300,"turns":25,"zone":0,"r":0,"sex70":0},"look":{"wins":0,"level":1,"race":0,"sex":0},"law":2}';
begin
 insert into auth.users(id) values(a);
 perform set_config('request.jwt.claim.sub',a::text,true);
 perform public.roads_online('join',jsonb_build_object('name','G'||left(a::text,8)));
 if has_function_privilege('authenticated','public.roads_frame(uuid,bigint,jsonb)','execute') or has_function_privilege('anon','public.roads_frame(uuid,bigint,jsonb)','execute') or has_table_privilege('authenticated','roads.campaign','update') then raise exception 'access';end if;
 perform public.roads_frame(a,0,f);
 begin
  perform public.roads_frame(a,0,f);raise exception 'double';
 exception when others then if sqlerrm<>'stale' then raise;end if;end;
 set local role authenticated;
 perform public.roads_social('sync','{"look":{"sex":1,"race":1,"job":1,"level":1,"wins":200,"armor":0,"weapon":0,"fires":5}}');
 perform public.roads_online('town','{"zone":4}');
 begin
  perform public.roads_legends('inscribe','{"law":1}');raise exception 'unexpected acceptance';
 exception when others then if sqlerrm<>'rank' then raise;end if;end;
 reset role;
 if not exists(select from roads.player where uid=a and zone=0 and guise=f->'look') then raise exception 'changed';end if;
 update roads.campaign set frame=jsonb_set(jsonb_set(f,'{state,k}','200'),'{look,wins}','200') where pid=(select pid from roads.player where uid=a);
 set local role authenticated;
 res:=public.roads_legends('inscribe','{"law":1}');
 if (res->>'mine')::bool is not true or (res#>>'{items,0,law}')::int is distinct from 2 then raise exception 'record';end if;
 if (public.roads_legends('hide')->>'mine')::bool then raise exception 'hide';end if;
end $$;
select 'PASS rollback' as test;
rollback;
