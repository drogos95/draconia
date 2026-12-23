begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); p int; q int; v jsonb;
begin
 insert into auth.users(id) values(a),(b);
 set local role authenticated;
 if has_function_privilege('anon','public.roads_social(text,jsonb)','execute') then raise exception 'access';end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 p:=(public.roads_online('join',jsonb_build_object('name','A'||left(a::text,8)))->>'id')::int;
 perform public.roads_online('town','{"zone":1}');
 perform public.roads_social('sync','{"look":{"sex":1,"race":1,"job":1,"level":13,"wins":3,"armor":2,"weapon":1,"fires":4,"secret":42}}');
 begin
  perform public.roads_social('sync','{"look":{"race":7}}');raise exception 'invalid';
 exception when others then if sqlerrm<>'appearance' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',b::text,true);
 q:=(public.roads_online('join',jsonb_build_object('name','B'||left(b::text,8)))->>'id')::int;
 if public.roads_social('view',jsonb_build_object('id',p))<>'{}'::jsonb then raise exception 'visibility';end if;
 perform public.roads_online('town','{"zone":1}');
 v:=public.roads_social('view',jsonb_build_object('id',p));
 if v?'secret' or v->>'sex' is distinct from '1' then raise exception 'public';end if;
 perform public.roads_online('invite',jsonb_build_object('id',p));
 perform set_config('request.jwt.claim.sub',a::text,true);
 if public.roads_social('sync')->>'requests' is distinct from '1' then raise exception 'invite';end if;
 perform public.roads_online('accept',jsonb_build_object('id',q));
 v:=public.roads_social('send',jsonb_build_object('id',q,'text','test'));
 if v->>'requests'<>'0' or v->'unread'<>'{}'::jsonb then raise exception 'own';end if;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if public.roads_social('sync')->'unread'->>(p::text) is distinct from '1' then raise exception 'missing';end if;
 v:=public.roads_social('chat',jsonb_build_object('id',p));
 if v->'unread'<>'{}'::jsonb or v#>>'{letters,0,text}' is distinct from 'test' then raise exception 'read';end if;
end $$;
rollback;
