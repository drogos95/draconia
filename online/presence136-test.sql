-- Use only a disposable database. All accounts, campaigns and messages roll back.
begin;
do $test136$
declare
 u uuid[]:='{}'; p int[]:='{}'; i int; n int; guild_id int;
 tag text:='Live'||left(gen_random_uuid()::text,7);
 watch jsonb; expected jsonb; row136 jsonb; v jsonb; ids jsonb;
 face jsonb:='{"race":1,"sex":1,"job":2,"level":9,"wins":14,"armor":3,"weapon":2}';
 hero jsonb:='{"state":{"zone":2,"r":1,"k":14,"l":9,"g":250,"lineage121":9,"secret":"private"}}';
begin
 if has_function_privilege('anon','public.roads_social(text,jsonb)','execute')
  or has_function_privilege('authenticated','roads.watch136(int,jsonb)','execute')
  or has_function_privilege('authenticated','roads.visible136(int,int,timestamptz)','execute')
  or has_function_privilege('authenticated','roads.face136(int)','execute')
  or has_table_privilege('authenticated','roads.player','select,update')
  or has_column_privilege('authenticated','roads.player','active136','select,update')
 then raise exception 'presence grants';end if;

 for i in 1..7 loop
  u[i]:=gen_random_uuid();
  insert into auth.users(id) values(u[i]);
  insert into roads.player(uid,name,guise) values(u[i],tag||i,face||'{"fires":4,"camp15":3,"lineage121":13}') returning pid into n;
  p[i]:=n;
  insert into roads.account_hero(pid,source) values(n,'campaign');
  insert into roads.campaign(pid,rev,frame) values(n,1,hero||jsonb_build_object('look',face));
  insert into roads.citizen(pid,residence) values(n,2) on conflict(pid) do nothing;
 end loop;
 -- Older square-only clients, off-square players, both mute directions and exact expiry.
 update roads.player set zone=2,seen=now()-interval '5 seconds',active136=now()-interval '200 seconds' where pid=p[2];
 update roads.player set active136=now()-interval '99 seconds' where pid in(p[3],p[4],p[5]);
 update roads.player set seen=now()-interval '100 seconds',active136=now()-interval '100 seconds' where pid=p[6];
 insert into roads.silence(viewer,author) values(p[1],p[4]),(p[5],p[1]);
 insert into roads.bond(lo,hi,sender,accepted) values(p[1],p[2],p[1],true),(p[1],p[3],p[3],false);
 insert into roads.household(title,chief) values(tag,p[1]) returning id into guild_id;
 update roads.citizen set guild=guild_id where pid in(p[1],p[2]);
 insert into roads.legend(pid,sex,race,law,job,armor,weapon) values(p[2],1,4,1,2,3,2);
 watch:=jsonb_build_object('watch136',to_jsonb(p)||jsonb_build_array(p[2],null,-2,0,1.1,99999999999999,'bad'));
 expected:=jsonb_build_array(p[2],p[3]);
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
 begin
  perform public.roads_social('presence136',watch);
  raise exception 'unregistered caller';
 exception when raise_exception then if sqlerrm<>'profile' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',u[1]::text,true);
 v:=public.roads_social('presence136',watch);
 if v is distinct from jsonb_build_object('online136',expected)
  or public.roads_social('presence136',watch) is distinct from v then raise exception 'read-only lookup %',v;end if;
 if public.roads_social('presence136','{"watch136":"oops"}') is distinct from '{"online136":[]}'::jsonb
  or public.roads_social('presence136',jsonb_build_object('watch136',jsonb_build_array(p[2]::text))) is distinct from '{"online136":[]}'::jsonb
 then raise exception 'invalid watch';end if;
 select jsonb_agg(case when j=101 then p[3] else p[2] end order by j) into ids from generate_series(1,101) j;
 if public.roads_social('presence136',jsonb_build_object('watch136',ids))->'online136'
   is distinct from jsonb_build_array(p[2]) then raise exception 'watch cap';end if;
 v:=public.roads_social('sync',watch||jsonb_build_object('id',p[7],'zone',2));
 expected:=jsonb_build_array(p[1],p[2],p[3]);
 if v->'online136' is distinct from expected or v->>'requests' is distinct from '1'
  or v->'unread' is distinct from '{}'::jsonb or not (v ?& array['appearance','clan134','letters'])
  or public.roads_social('sync')->'online136' is distinct from '[]'::jsonb
 then raise exception 'legacy sync or heartbeat %',v;end if;
 if public.roads_social('view',jsonb_build_object('id',p[7])) is distinct from '{}'::jsonb
 then raise exception 'view access widened';end if;

 -- No current city is granted by the heartbeat alone.
 begin
  perform public.roads_chat('page','{"zone":2,"room":"city"}');
  raise exception 'unauthorized city';
 exception when raise_exception then if sqlerrm<>'room_unavailable' then raise;end if;end;
 v:=public.roads_world('people',jsonb_build_object('text',tag,'group','active'));
 select jsonb_agg((r->>'pid')::int order by (r->>'pid')::int) into ids from jsonb_array_elements(v->'rows') r;
 if ids is distinct from expected then raise exception 'active filter %',v;end if;
 foreach row136 in array array[jsonb_build_object('text',tag),jsonb_build_object('text',tag,'group','active')] loop
  v:=public.roads_world('people',row136);
  if jsonb_array_length(v->'rows')<>(case when row136?'group' then 3 else 7 end)
   or exists(select from jsonb_array_elements(v->'rows') r
     where r->'online136' is distinct from to_jsonb(expected @> (r->'pid'))
     or r ?| array['seen','active136','zone','uid'])
  then raise exception 'incorrect player list %',v;end if;
 end loop;
 reset role;
 if not exists(select from roads.player where pid=p[1] and zone is null and seen is null and active136=now())
   or exists(select from roads.player where pid=p[7] and active136 is not null)
 then raise exception 'activity must belong to the caller only';end if;

 update roads.player set active136=now()-interval '19 seconds' where pid=p[1];
 set local role authenticated;
 perform public.roads_social('sync');
 reset role;
 if (select active136 from roads.player where pid=p[1]) is distinct from now()-interval '19 seconds'
 then raise exception 'unthrottled heartbeat';end if;
 update roads.player set active136=now()-interval '26 seconds' where pid=p[1];
 set local role authenticated;
 perform public.roads_social('sync');
 reset role;
 if (select active136 from roads.player where pid=p[1]) is distinct from now()
 then raise exception 'heartbeat did not renew';end if;

 set local role authenticated;
 -- Server campaign city overrides the supplied zone. Portraits are the same
 -- small, validated projection for a square, a bond, and one's own roster.
 face:=face||'{"lineage121":9}';
 v:=public.roads_online('town','{"zone":3}');
 if v#>'{people,0,guise}' is distinct from face or v#>'{people,0,id}' is distinct from to_jsonb(p[2])
 then raise exception 'town portrait %',v;end if;
 v:=public.roads_online('friends');
 if jsonb_array_length(v)<>2 or exists(select from jsonb_array_elements(v) r
   where r->'guise' is distinct from face or r ?| array['seen','active136','uid']
    or (r->>'id')::int=p[3] and r->>'zone' is not null)
 then raise exception 'bond list %',v;end if;
 v:=public.roads_clan132();
 if jsonb_array_length(v#>'{extra,members}') is distinct from 2
  or exists(select from jsonb_array_elements(v#>'{extra,members}') r where r->'guise' is distinct from face)
 then raise exception 'clan roster %',v;end if;
 if public.roads_legends('page')#>'{items,0,pid}' is distinct from to_jsonb(p[2])
 then raise exception 'legend id';end if;

 perform public.roads_online('leave','{"logout136":"true"}');
 if public.roads_social('presence136',watch)->'online136' is distinct from expected
 then raise exception 'ordinary leave ended presence';end if;
 reset role;
 if exists(select from roads.player where pid=p[1] and (zone is not null or seen is not null))
 then raise exception 'ordinary leave did not clear square';end if;
 set local role authenticated;
 perform public.roads_online('town','{"zone":2}');
 perform public.roads_online('leave','{"logout136":true}');
 if public.roads_social('presence136',watch)->'online136' is distinct from jsonb_build_array(p[2],p[3])
 then raise exception 'logout did not clear presence';end if;
 reset role;
 if exists(select from roads.campaign where pid=any(p) and (rev<>1 or frame is distinct from hero||jsonb_build_object('look',face-'lineage121')))
 then raise exception 'presence modified a campaign';end if;
end $test136$;
select 'PASS presence136' as test;
rollback;
