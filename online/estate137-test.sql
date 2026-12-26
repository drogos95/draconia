-- Run only on a disposable database with migrations 001..042.
begin;
create function pg_temp.deny137(request137 jsonb, expected137 text default 'changed')
returns void language plpgsql as $$
begin
 begin
  perform public.roads_market('build',request137);
 exception when raise_exception then
  if sqlerrm=expected137 then return;end if;
  raise;
 end;
 raise exception 'Accepted invalid build %',request137;
end $$;

do $test137$
declare
 u uuid[]:='{}'; p int[]:='{}'; who int; i int; wins int; id137 int;
 w jsonb; original jsonb; after137 jsonb; cmd jsonb; hero jsonb; change137 jsonb; r jsonb;
 title137 constant text:='Срібна брама';
begin
 if has_function_privilege('anon','public.roads_market(text,jsonb)','execute')
  or not has_function_privilege('authenticated','public.roads_market(text,jsonb)','execute')
  or has_function_privilege('authenticated','roads.eligible137(int)','execute')
  or has_function_privilege('anon','roads.eligible137(int)','execute')
  or has_table_privilege('authenticated','roads.campaign','update')
  or has_table_privilege('authenticated','roads.venue','insert,update,delete')
  then raise exception 'permissions';end if;
 -- Fixtures use the real campaign merge and wallet synchronization triggers.
 for i in 1..5 loop
  u[i]:=gen_random_uuid();wins:=case i when 2 then 10 when 4 then 15 else 16 end;
  insert into auth.users(id) values(u[i]);
  insert into roads.player(uid,name,guise) values(u[i],'T'||left(u[i]::text,10),
    jsonb_build_object('wins',wins,'level',1,'race',0,'tier118',29)) returning pid into who;
  p[i]:=who;
  hero:=jsonb_build_object('k',wins,'l',1,'r',0,'zone',0,'g',case when i=1 then 0 else 1643 end,
    'turns',15,'road15',jsonb_build_object('tier118',case when i=2 then 1 else 12 end));
  insert into roads.account_hero(pid,source) values(who,'campaign');
  insert into roads.campaign(pid,rev,frame) values(who,1,
    jsonb_build_object('state',hero,'look',jsonb_build_object('wins',wins,'tier118',29)));
  if i=5 then continue;end if;
  perform roads.merge127(who);
  if i<>1 then update roads.purse set jobs=24 where pid=who;end if;
 end loop;

 -- An unmerged frame, a high portrait and a residence above the title cap
 -- must not authorize registration, even when the old full price is available.
 for i in 4..5 loop
  perform set_config('request.jwt.claim.sub',u[i]::text,true);
  set local role authenticated;
  w:=public.roads_market('wallet','{"eligible137":true,"tier118":29}');
  if w->'eligible137' is distinct from 'false'::jsonb then raise exception 'untrusted %',i;end if;
  perform pg_temp.deny137(jsonb_build_object('rev',w->'rev','free137',true,'kind','keep',
    'zone',1,'title','Early','eligible137',true,'property',3,'pid',p[1]));
  if public.roads_market('wallet') is distinct from w then raise exception 'untrusted charge';end if;
  reset role;
 end loop;

 -- No jobs, no coins, no automatic publication. The first choice is permanent.
 perform set_config('request.jwt.claim.sub',u[1]::text,true);
 select to_jsonb(c) into original from roads.campaign c where c.pid=p[1];
 set local role authenticated;
 w:=public.roads_market('wallet');
 if not (w @> '{"eligible137":true,"coins":0,"jobs":0}') or w->'mine' is distinct from '[]'::jsonb
  then raise exception 'first quote %',w;end if;
 cmd:=jsonb_build_object('kind','keep','zone',2,'title',title137,'free137',true,'rev',w->'rev');
 perform pg_temp.deny137(cmd||'{"rev":-1}');
 perform pg_temp.deny137(cmd||'{"free137":"true"}');
 perform pg_temp.deny137(cmd||'{"kind":"inn"}');
 begin
  perform public.roads_market('build',cmd||'{"zone":5}');
  raise exception 'invalid zone';
 exception when check_violation then null;end;
 begin
  perform public.roads_market('build',cmd||'{"title":"!"}');
  raise exception 'invalid name';
 exception when check_violation then null;end;
 after137:=public.roads_market('build',cmd);
 if (after137-'rev'-'mine') is distinct from (w-'rev'-'mine')
   or (after137->>'rev')::bigint<>(w->>'rev')::bigint+1
   or after137#>>'{mine,0,title}' is distinct from title137
   or after137#>>'{mine,0,zone}' is distinct from '2'
   or after137#>>'{mine,0,kind}' is distinct from 'keep'
  then raise exception 'free activation %',after137;end if;
 perform pg_temp.deny137(cmd);
 perform pg_temp.deny137(cmd||jsonb_build_object('rev',after137->'rev','zone',1,'title','Again'));
 if public.roads_market('wallet') is distinct from after137 then raise exception 'duplicate registration';end if;
 r:=public.roads_crown('fort');
 if r#>>'{extra,keep}' is distinct from 'true' then raise exception 'castle not connected';end if;
 perform public.roads_crown('fort',jsonb_build_object('date',r->'date','rev',r->'rev','do','build','pick',0));
 if public.roads_crown('fort')#>>'{extra,parts,0}' is distinct from '1' then raise exception 'fortification';end if;
 reset role;
 if (select to_jsonb(c) from roads.campaign c where c.pid=p[1]) is distinct from original
   then raise exception 'free activation modified campaign';end if;

 -- A paid castle at ten wins keeps its identity, jobs, funding and defenses.
 perform set_config('request.jwt.claim.sub',u[2]::text,true);
 set local role authenticated;
 w:=public.roads_market('wallet');
 if w->'eligible137' is distinct from 'false'::jsonb then raise exception 'early home';end if;
 cmd:=jsonb_build_object('kind','keep','zone',1,'title','Old Keep','rev',w->'rev');
 perform pg_temp.deny137(cmd||'{"free137":true}');
 w:=public.roads_market('build',cmd);
 if w->>'coins' is distinct from '88' then raise exception 'legacy price';end if;
 id137:=(w#>>'{mine,0,id}')::int;
 for i in 1..2 loop
  w:=public.roads_market('fund',jsonb_build_object('rev',w->'rev'));
 end loop;
 r:=public.roads_crown('fort');
 perform public.roads_crown('fort',jsonb_build_object('date',r->'date','rev',r->'rev','do','build','pick',2));
 perform set_config('request.jwt.claim.sub',u[1]::text,true);
 w:=public.roads_market('wallet');
 w:=public.roads_market('work',jsonb_build_object('job',0,'id',id137,'rev',w->'rev'));
 if not w @> '{"coins":17,"jobs":1,"contract":true}' then raise exception 'job payout %',w;end if;
 perform set_config('request.jwt.claim.sub',u[2]::text,true);
 original:=public.roads_market('wallet');
 if not original @> '{"coins":72,"change114":3,"jobs":24,"eligible137":false,
   "mine":[{"title":"Old Keep","visits":1,"fund":1,"zone":1}]}' then raise exception 'owner %',original;end if;
 reset role;
 update roads.campaign set rev=rev+1,frame=jsonb_set(jsonb_set(frame,'{state,k}','16'),'{state,property}','3')
  where pid=p[2];
 update roads.player set guise=jsonb_set(guise,'{wins}','16') where pid=p[2];
 set local role authenticated;
 w:=public.roads_market('wallet');
 if w is distinct from (original||'{"eligible137":true,"wins":16}'::jsonb)
   or public.roads_crown('fort')#>>'{extra,parts,2}' is distinct from '1' then raise exception 'investment lost';end if;
 perform pg_temp.deny137(cmd||jsonb_build_object('rev',w->'rev','free137',true));
 reset role;

 -- Test the complete boundary against stale UI and old unflagged requests.
 perform set_config('request.jwt.claim.sub',u[3]::text,true);
 select frame->'state' into hero from roads.campaign where pid=p[3];
 update roads.purse set mask=3,stamp=roads.today(),bonus=5,meal=true where pid=p[3];
 w:=public.roads_market('wallet');
 cmd:=jsonb_build_object('kind','keep','zone',3,'title','Legacy','rev',w->'rev');
 for change137 in select value from jsonb_array_elements('[
   {"road15":{"tier118":11}}, {"road15":{"tier118":30}},
   {"road15":{"tier118":"12","home":"5"},"property":"3"},
   {"road15":{"home":4},"property":2}, {"road15":null,"held110":{"property":2}},
   {"united127":false}]')
 loop
  update roads.campaign set frame=jsonb_set(frame,'{state}',hero||change137),rev=rev+1 where pid=p[3];
  set local role authenticated;
  perform pg_temp.deny137(cmd||'{"free137":true}');
  if public.roads_market('wallet') is distinct from w||'{"eligible137":false}'::jsonb
    then raise exception 'invalid home charged %',change137;end if;
  reset role;
 end loop;
 for change137 in select value from jsonb_array_elements('[
   {"road15":{"tier118":29}}, {"road15":{"home":5}}, {"road15":{"home":7}},
   {"road15":null,"held110":{"property":3}}, {"road15":null,"property":3}]')
 loop
  update roads.campaign set frame=jsonb_set(frame,'{state}',hero||change137),rev=rev+1 where pid=p[3];
  if public.roads_market('wallet')->'eligible137' is distinct from 'true'::jsonb
    then raise exception 'missing home %',change137;end if;
 end loop;
 select to_jsonb(c) into original from roads.campaign c where c.pid=p[3];
 set local role authenticated;
 after137:=public.roads_market('build',cmd);
 if (after137-'rev'-'mine') is distinct from (w-'rev'-'mine') or after137#>>'{mine,0,title}' is distinct from 'Legacy'
  then raise exception 'old client charged %',after137;end if;
 reset role;
 if (select to_jsonb(c) from roads.campaign c where c.pid=p[3]) is distinct from original
  then raise exception 'hidden fee';end if;
end $test137$;
select 'PASS estate137: free registration, no fees or duplicate publication, rank gates, old clients, jobs, titles and fortifications' as test;
rollback;
