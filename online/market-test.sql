begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); owner_id int; guest_id int; w jsonb; old_rev int; inn int; keep int; j int;
begin
 insert into auth.users(id) values(a),(b);
 perform set_config('request.jwt.claim.sub',a::text,true);
 owner_id:=(public.roads_online('join','{"name":"Рута"}')->>'id')::int;
 perform public.roads_market('wallet');
 update roads.player set guise='{"wins":10}' where pid=owner_id;
 update roads.purse set coins=308,jobs=30 where pid=owner_id;
 perform set_config('request.jwt.claim.sub',b::text,true);
 guest_id:=(public.roads_online('join','{"name":"Гість"}')->>'id')::int;
 set local role authenticated;
 if has_table_privilege('authenticated','roads.purse','update') or has_function_privilege('anon','public.roads_market(text,jsonb)','execute') or has_function_privilege('authenticated','public.roads_quota(text)','execute') then raise exception 'permissions';end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 w:=public.roads_market('build','{"kind":"inn","zone":0,"title":"Сова","rev":1}');
 inn:=(w#>>'{mine,0,id}')::int;
 w:=public.roads_market('build','{"kind":"keep","zone":0,"title":"Гора","rev":2}');
 keep:=(w#>>'{mine,1,id}')::int;
 begin
  perform public.roads_market('meal',jsonb_build_object('id',inn,'rev',3));
  raise exception 'self';
 exception when others then if sqlerrm<>'changed' then raise;end if;end;
 w:=public.roads_market('fund','{"rev":3}');
 if w->>'coins'<>'0' then raise exception 'fund';end if;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if not exists(select from jsonb_array_elements(public.roads_market('list','{"kind":"keep","zone":0,"filter":"jobs"}')) e where (e->>'id')::int=keep) then raise exception 'list';end if;
 w:=public.roads_market('work','{"job":0,"rev":1,"coins":99999}');
 begin
  perform public.roads_market('work','{"job":0,"rev":1}');
  raise exception 'duplicate';
 exception when others then if sqlerrm<>'changed' then raise;end if;end;
 w:=public.roads_market('meal',jsonb_build_object('id',inn,'rev',2));
 if w->>'coins'<>'6' then raise exception 'meal';end if;
 w:=public.roads_market('work',jsonb_build_object('job',1,'id',keep,'rev',3));
 if w->>'coins'<>'28' or w->>'contract'<>'true' then raise exception 'wages';end if;
 w:=public.roads_market('work','{"job":2,"rev":4}');
 if w->>'coins'<>'38' or w->>'mask'<>'7' then raise exception 'total';end if;
 begin
  perform public.roads_market('work','{"job":1,"rev":5}');
  raise exception 'repeat';
 exception when others then if sqlerrm<>'requirements' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 w:=public.roads_market('collect','{"rev":4}');
 if w->>'coins'<>'2' or w#>>'{mine,1,fund}'<>'0' then raise exception 'income';end if;
 reset role;
 update roads.purse set stamp=stamp-1 where pid=guest_id;
 perform set_config('request.jwt.claim.sub',b::text,true);
 w:=public.roads_market('wallet');
 if w->>'coins'<>'38' or w->>'mask'<>'0' then raise exception 'rollover';end if;
 for j in 1..7 loop
  if public.roads_quota(repeat('a',64))<>(j<=6) then raise exception 'quota';end if;
 end loop;
end $$;
select 'PASS' as result;
rollback;
