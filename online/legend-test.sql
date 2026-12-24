begin;
do $$
declare a uuid:=gen_random_uuid(); res jsonb;
begin
 insert into auth.users(id) values(a);
 set local role authenticated;
 if has_function_privilege('anon','public.roads_legends(text,jsonb)','execute') or has_table_privilege('authenticated','roads.legend','select') then raise exception 'access';end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 perform public.roads_online('join',jsonb_build_object('name','L'||left(a::text,8)));
 begin
  perform public.roads_legends('inscribe','{"law":1}');raise exception 'unexpected acceptance';
 exception when others then if sqlerrm<>'rank' then raise;end if;end;
 perform public.roads_social('sync','{"look":{"sex":1,"race":1,"job":1,"level":1,"wins":200,"armor":0,"weapon":0,"fires":5}}');
 res:=public.roads_legends('inscribe','{"law":2}');
 if not (res->>'mine')::bool or (res->'items'->0->>'law')::int<>2 then raise exception 'record';end if;
 if public.roads_legends('inscribe','{"law":1}')<>res then raise exception 'duplicate';end if;
 if (public.roads_legends('hide')->>'mine')::bool then raise exception 'hide';end if;
end $$;
select 'PASS rollback' as test;
rollback;
