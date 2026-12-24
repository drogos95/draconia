begin;
do $$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid();
 p int; q int; v jsonb; snap jsonb:='{"rev":0,"data":{"app":"draconia","format":1,"version":"0.67.0","state":{"l":13,"g":76,"k":0}}}';
begin
 insert into auth.users(id) values(a),(b),(c);
 set local role authenticated;
 if has_table_privilege('authenticated','roads.snapshot','select') or has_function_privilege('anon','public.roads_online(text,jsonb)','execute') then raise exception 'grant'; end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 p:=(public.roads_online('join','{"name":"Крук"}')->>'id')::int;
 perform public.roads_online('save',snap);
 begin
  perform public.roads_online('save',snap);
  raise exception 'conflict not detected';
 exception when others then if sqlerrm<>'stale_save' then raise; end if; end;
 perform public.roads_online('town','{"zone":1}');
 perform set_config('request.jwt.claim.sub',b::text,true);
 q:=(public.roads_online('join','{"name":"Рута"}')->>'id')::int;
 if public.roads_online('read',jsonb_build_object('id',p)) is not null then raise exception 'privacy'; end if;
 v:=public.roads_online('town','{"zone":2}');
 if (v->>'total')::int<1 then raise exception 'town'; end if;
 v:=public.roads_online('town','{"zone":1}');
 if not exists(select from jsonb_array_elements(v->'people') x where (x->>'id')::int=p) then raise exception 'presence'; end if;
 perform public.roads_online('invite',jsonb_build_object('id',p));
 begin
  perform public.roads_online('accept',jsonb_build_object('id',p));
  raise exception 'self approval';
 exception when others then if sqlerrm<>'missing' then raise; end if; end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 if (public.roads_online('friends')#>>'{0,incoming}') is distinct from 'true' then raise exception 'inbox';end if;
 perform public.roads_online('accept',jsonb_build_object('id',q));
 perform public.roads_online('send',jsonb_build_object('id',q,'text','Вітаю'));
 perform set_config('request.jwt.claim.sub',c::text,true);
 perform public.roads_online('join','{"name":"Гість"}');
 begin
  perform public.roads_online('chat',jsonb_build_object('id',q));
  raise exception 'leak';
 exception when others then if sqlerrm<>'friends_only' then raise; end if; end;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if public.roads_online('chat',jsonb_build_object('id',p))#>>'{0,text}' is distinct from 'Вітаю' then raise exception 'chat';end if;
 perform public.roads_online('remove',jsonb_build_object('id',p));
 perform public.roads_online('leave');
 perform set_config('request.jwt.claim.sub',a::text,true);
 if public.roads_online('friends')<>'[]'::jsonb or public.roads_online('read')->'data' is distinct from snap->'data' then raise exception 'state'; end if;
 perform public.roads_online('save',jsonb_set(snap,'{rev}','1'));
 if public.roads_online('info')->>'rev' is distinct from '2' then raise exception 'revision'; end if;
end $$;
select 'PASS' as result;
rollback;
