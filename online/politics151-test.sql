-- Disposable local database after 001–048. No external calls. Roll back all fixtures.
begin;
create function pg_temp.deny151(op text,payload jsonb,expected text default 'requirements')
returns void language plpgsql as $$
begin
 begin
  perform public.roads_politics151(op,payload);
 exception when raise_exception then
  if sqlerrm=expected then return; end if;
  raise;
 end;
 raise exception 'Accepted invalid request % %',op,payload;
end $$;
do $test$
declare
 u uuid[]:='{}'; p int[]:='{}'; i int; g int; ally int; third int; treaty151 int;
 d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 seed text:='X'||left(gen_random_uuid()::text,6);
 n int; y jsonb; x jsonb; args jsonb; other jsonb; before151 jsonb;
begin
 if has_function_privilege('anon','public.roads_politics151(text,jsonb)','execute')
    or not has_function_privilege('authenticated','public.roads_politics151(text,jsonb)','execute')
    or has_function_privilege('authenticated','roads.routes151(date)','execute')
    or has_function_privilege('authenticated','roads.partner151(int,date)','execute')
    or has_function_privilege('authenticated','roads.arrival151()','execute')
    or has_table_privilege('authenticated','roads.breach151','select,insert,update,delete')
    or has_table_privilege('authenticated','roads.toll151','select,insert,update,delete') then raise exception 'permissions';end if;
 for i in 1..7 loop
  u[i]:=gen_random_uuid();
  insert into auth.users(id) values(u[i]);
  insert into roads.player(uid,name,guise) values(u[i],seed||i,'{"wins":35,"tier118":17}') returning pid into n;
  p[i]:=n;
  if i=7 then continue;end if;
  insert into roads.account_hero(pid,source) values(n,'campaign');
  insert into roads.campaign(pid,rev,frame) values(n,1,jsonb_build_object('state',jsonb_build_object(
   'k',35,'r',0,'l',1,'day',roads.tick122(),'zone',0,'g',5555,'house','PRIVATE_151','road15',jsonb_build_object('tier118',17))));
  insert into roads.citizen(pid,residence) values(n,0) on conflict(pid) do nothing;
  perform roads.merge127(n);
 end loop;
 insert into roads.household(title,chief,stones,points132)
  values(seed||' A',p[1],7,4) returning id into g;
 insert into roads.household(title,chief,stones,points132)
  values(seed||' B',p[2],6,5) returning id into ally;
 insert into roads.household(title,chief,stones)
  values(seed||' C',p[4],6) returning id into third;
 update roads.citizen set guild=g where pid in(p[1],p[3],p[5]);
 update roads.citizen set guild=ally where pid=p[2];
 update roads.citizen set guild=third where pid=p[4];
 insert into roads.treaty(a,b,week,mode,zone,agreed) values (g,ally,wk,0,1,true) returning id into treaty151;
 insert into roads.claim138(day,pid,guild,title,zone,province) values
  (wk-7,p[1],g,seed||' A',1,1),(d-1,p[2],ally,seed||' B',2,0),
  (d-1,p[4],third,seed||' C',2,0);
 select to_jsonb(c) into before151 from roads.campaign c where c.pid=p[1];
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',u[7]::text,true);
 perform pg_temp.deny151('read','{}','profile');
 perform set_config('request.jwt.claim.sub',u[6]::text,true);
 perform pg_temp.deny151('read','{}','profile');
 perform set_config('request.jwt.claim.sub',u[4]::text,true);
 x:=public.roads_politics151('read');
 if (x#>>'{routes,2,access}')::boolean or x->>'ally' is not null then raise exception 'non-member %',x; end if;
 perform set_config('request.jwt.claim.sub',u[1]::text,true);
 x:=public.roads_politics151('read');
 if x::text like '%PRIVATE_151%' or x#>>'{ally,name}' is distinct from seed||' B'
    or jsonb_array_length(x->'routes')<>5 or x#>>'{routes,2,owner}' is distinct from seed||' B'
    or x#>>'{routes,2,access}' is distinct from 'true' then raise exception 'status %',x;end if;
 args:=jsonb_build_object('day',d,'guild',g,'zone',1,'province',1,'pact',treaty151);
 other:=args||jsonb_build_object('guild',ally);
 perform pg_temp.deny151('patrol',other,'changed');
 perform pg_temp.deny151('patrol',args||jsonb_build_object('day',d-1),'changed');
 perform pg_temp.deny151('patrol',args||'{"zone":5}');
 perform pg_temp.deny151('patrol',args||'{"province":-1}');
 perform pg_temp.deny151('patrol',args-'province');
 perform pg_temp.deny151('betray',args);
 x:=public.roads_politics151('patrol',args);
 if x#>>'{routes,1,ours}' is distinct from '2' or x#>>'{claim,zone}' is distinct from '1' then raise exception 'claim %',x;end if;
 perform pg_temp.deny151('patrol',args,'changed');
 y:=public.roads_atlas138('map','{"zone":1}');
 if y->>'canContest'<>'false' then raise exception 'two votes';end if;
 perform set_config('request.jwt.claim.sub',u[2]::text,true);
 perform public.roads_atlas138('contest',other);
 perform pg_temp.deny151('patrol',other,'changed');
 reset role;
 -- Two separate caravans in one guild. The actual settlement RPC creates
 -- delivery deeds, the usual materials and at most one extra clan bonus.
 insert into roads.freight(pid,dest,good,price,arrival) values
  (p[3],2,1,5,now()-interval '1 second'),(p[5],2,0,6,now()-interval '1 second');
 set local role authenticated;
 foreach i in array array[3,5] loop
  perform set_config('request.jwt.claim.sub',u[i]::text,true);
  x:=public.roads_realm('routes','{}');
  perform public.roads_realm('routes',jsonb_build_object('do','delivery','date',d,'rev',x->'rev'));
 end loop;
 x:=public.roads_politics151('read');
 if x#>>'{reward,points}' is distinct from '3' or x->>'points'<>'9' then raise exception 'reward %',x;end if;
 perform pg_temp.deny151('betray',args);
 perform set_config('request.jwt.claim.sub',u[1]::text,true);
 perform pg_temp.deny151('betray',args||'{"pact":0}','changed');
 perform pg_temp.deny151('betray',args||'{"zone":4}');
 x:=public.roads_politics151('betray',args);
 if x->>'points'<>'7' or x#>>'{routes,1,ours}' is distinct from '5' or x#>>'{routes,2,access}' is distinct from 'false'
    or x->>'ban' is distinct from (d+7)::text then raise exception 'breach %',x;end if;
 perform pg_temp.deny151('betray',args,'changed');
 perform set_config('request.jwt.claim.sub',u[2]::text,true);
 y:=public.roads_politics151('read');
 if y->>'points'<>'5' or y#>>'{ally,blocked}' is distinct from (d+7)::text
   or y#>>'{routes,2,access}' is distinct from 'true' then raise exception 'partner %',y;end if;
 perform pg_temp.deny151('betray',other,'changed');
 reset role;
 if (select count(*) from roads.log132 where guild=g and kind='toll151')<>1
   or (select count(*) from roads.log132 where guild=ally and kind='breach151')<>1
   or (select to_jsonb(c) from roads.campaign c where c.pid=p[1]) is distinct from before151
   then raise exception 'logs or hero';end if;
 insert into roads.deed(pid,kind,n,place) values (p[2],'delivery',1,2);
 if (select points from roads.toll151 where day=d and guild=ally) is distinct from 2 then raise exception 'own route';end if;
 insert into roads.deed(pid,kind,n,place) values (p[4],'delivery',1,2);
 if exists(select from roads.toll151 where day=d and guild=third) then raise exception 'non-owner';end if;
 raise notice 'PASS daily shared claims, province bonus, trade settlements, alliance, ban, authority, logs and replay';
end $test$;
rollback;
