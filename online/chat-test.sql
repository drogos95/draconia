begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); p int; q int; note bigint; items jsonb;
begin
 insert into auth.users(id) values(a),(b);
 set local role authenticated;
 if has_table_privilege('authenticated','roads.speech','select') or has_function_privilege('anon','public.roads_chat(text,jsonb)','execute') then raise exception 'access';end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 p:=(public.roads_online('join',jsonb_build_object('name','A'||left(a::text,8)))->>'id')::int;
 perform public.roads_online('town','{"zone":0}');
 items:=public.roads_chat('post','{"room":"city","zone":0,"sex":1,"race":4,"profession":1,"body":" Вітаю   місто! "}');
 note:=(items->-1->>'id')::bigint;
 if items->-1->>'body' is distinct from 'Вітаю місто!' then raise exception 'post';end if;
 begin
  perform public.roads_chat('post','{"room":"help","body":"abc"}');raise exception 'rate';
 exception when others then if sqlerrm<>'slow' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',b::text,true);
 q:=(public.roads_online('join',jsonb_build_object('name','B'||left(b::text,8)))->>'id')::int;
 perform public.roads_online('town','{"zone":2}');
 begin
  perform public.roads_chat('page','{"room":"city","zone":2}');raise exception 'wrong city';
 exception when others then if sqlerrm<>'room_unavailable' then raise;end if;end;
 if exists(select from jsonb_array_elements(public.roads_chat('page','{"room":"world"}')) m where (m->>'id')::bigint=note) then raise exception 'leak';end if;
 perform public.roads_online('town','{"zone":0}');
 if public.roads_chat('page','{"room":"city","zone":0}')->-1->>'race' is distinct from '0' then raise exception 'avatar';end if;
 begin
  perform public.roads_chat('erase',jsonb_build_object('room','city','zone',0,'id',note));raise exception 'erase';
 exception when others then if sqlerrm<>'no_message' then raise;end if;end;
 perform public.roads_chat('mute',jsonb_build_object('id',p));
 if exists(select from jsonb_array_elements(public.roads_chat('page','{"room":"city","zone":0}')) m where (m->>'author')::int=p) then raise exception 'mute';end if;
 perform public.roads_chat('unmute',jsonb_build_object('id',p));
 perform set_config('request.jwt.claim.sub',a::text,true);
 perform public.roads_chat('erase',jsonb_build_object('room','city','zone',0,'id',note));
end $$;
select 'PASS' as result;
rollback;
