-- Disposable local database, after 001..043. All gameplay calls below run
-- with the ordinary authenticated role. The only time travel edits fixtures.
begin;
create function pg_temp.deny138(op text, payload jsonb, expected text default 'requirements')
returns void language plpgsql as $$
begin
 begin
  perform public.roads_atlas138(op,payload);
 exception when raise_exception then
  if sqlerrm=expected then return;end if;
  raise;
 end;
 raise exception 'Accepted invalid request % %',op,payload;
end $$;
do $test$
declare
 u uuid[]:='{}'; p int[]:='{}'; dom int[]:='{}'; ids int[]:='{}'; i int; first138 int; other138 int;
 week138 date:=date_trunc('week',roads.today()::timestamp)::date;
 seed text:='A'||left(gen_random_uuid()::text,6); n int; seat int; spot int;
 x jsonb; y jsonb; z jsonb; snap jsonb; ballot jsonb; claim jsonb; keep138 jsonb;
begin
 if has_function_privilege('anon','public.roads_atlas138(text,jsonb)','execute')
    or not has_function_privilege('authenticated','public.roads_atlas138(text,jsonb)','execute')
    or has_function_privilege('authenticated','roads.castle138(int)','execute')
    or has_table_privilege('authenticated','roads.claim138','select,insert,update,delete')
    or has_table_privilege('authenticated','roads.poll138','select,insert,update,delete')
    or has_table_privilege('authenticated','roads.ballot138','select,insert,update,delete') then raise exception 'permissions';end if;
 for i in 1..14 loop
  u[i]:=gen_random_uuid();
  insert into auth.users(id) values(u[i]);
  insert into roads.player(uid,name,guise) values(u[i],seed||i,'{"wins":200,"tier118":29}') returning pid into n;
  p[i]:=n;
  if i=14 then continue;end if;
  insert into roads.account_hero(pid,source) values(n,'campaign');
  insert into roads.campaign(pid,rev,frame) values(n,1,jsonb_build_object('state',jsonb_build_object(
   'k',case i when 13 then 0 when 11 then 9 else 35 end,'r',0,'l',1,'day',roads.tick122(),'zone',0,
   'g',5555,'house','NEVER_PUBLIC','estateName','NEVER_PUBLIC','personal','NEVER_PUBLIC',
   'fiscal132',jsonb_build_object('day',roads.tick122()-case when i=2 then 1 else 0 end,'income',267,'expense',41),
   'road15',jsonb_build_object('tier118',17,'village118',jsonb_build_object('people',900)))));
  insert into roads.citizen(pid,residence) values(n,0) on conflict(pid) do nothing;
  perform roads.merge127(n);
  if i<=11 then
   insert into roads.venue(pid,kind,title,zone) values(n,'keep',seed||' Castle '||i,case when i=10 then 4 else 0 end)
    returning id into n; ids[i]:=n;
  end if;
  if i<=3 then
   insert into roads.domains121(founder,kind,name,personal,home,sigil,law,nature)
    values(p[i],'kingdom',seed||' Realm '||i,false,0,0,0,0) returning id into n; dom[i]:=n;
  end if;
 end loop;
 insert into roads.domains121(founder,kind,name,personal,home,sigil,law,nature)
 values(p[12],'kingdom',seed||' Land',false,3,1,0,0) returning id into n;
 insert into roads.towns121(realm,slot,name,race,pop) values(n,1,'Срібна долина',0,7);
 dom[12]:=n;
 insert into roads.ties121(sender,recipient,kind,status,stamp) values
  (dom[1],dom[2],'alliance','accepted',roads.today()),(dom[3],dom[1],'empire','accepted',roads.today());
 insert into roads.fief13(pid,lord,accepted) values (p[4],p[1],true),(p[5],p[1],false);
 insert into roads.household(title,chief,stones,emblem132,fort132)
  values(seed||' House',p[1],12,5,'Камелот') returning id into first138;
 insert into roads.household(title,chief) values(seed||' Guild',p[2]) returning id into other138;
 update roads.citizen set guild=first138 where pid in(p[1],p[10]);
 update roads.citizen set guild=other138 where pid=p[2];
 select zone,province into seat,spot from roads.seat138 where guild=first138;
 update roads.household set chief=p[10] where id=first138;
 insert into roads.claim138(day,pid,guild,title,zone,province) values
  (week138-7,p[1],first138,'First',0,2),(week138-6,p[2],other138,'Other',0,2);
 select to_jsonb(c) into snap from roads.campaign c where c.pid=p[1];
 select to_jsonb(v) into keep138 from roads.venue v where v.id=ids[1];
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',u[14]::text,true);
 perform pg_temp.deny138('map','{}','profile');
 perform set_config('request.jwt.claim.sub',u[1]::text,true);
 y:=public.roads_atlas138('map',jsonb_build_object('kind','kingdoms','zone',3,'province',(dom[12]-1)%3));
 if (y#>>'{rows,0,id}')::int is distinct from dom[12] or y#>>'{rows,0,capital}' is distinct from 'Срібна долина'
   then raise exception 'unregistered kingdom %',y;end if;
 x:=public.roads_atlas138('map');
 if x::text like '%NEVER_PUBLIC%' or x::text like '%"g":%' or jsonb_array_length(x->'zones')<>5
  or x#>>'{zones,0,players}' is distinct from '10' or x#>>'{zones,4,players}' is distinct from '1'
  or x#>>'{zones,0,control,2}' is distinct from 'First'
  or not x @> '{"home":0,"canVote":true,"canContest":true,"more":true,"mine":{"tier":17,
     "candidate":true,"people":750,"cap":750,"income":267,"expense":41,"allies":1,"vassals":1}}'
  or (x#>>'{mine,kingdomId}')::int<>dom[1] or (x#>>'{mine,empireId}')::int<>dom[3]
  or x#>>'{rows,1,income}' is distinct from '0' or jsonb_array_length(x->'rows')<>8
  then raise exception 'public map %',x;end if;
 y:=public.roads_atlas138('map','{"zone":0,"offset":8}');
 if jsonb_array_length(y->'rows')<>2 or y->>'more'<>'false'
  or (y#>>'{rows,0,pid}')::int<>p[9] or y#>>'{rows,1,candidate}'<>'false' then raise exception 'pagination';end if;
 y:=public.roads_atlas138('map',jsonb_build_object('kind','clans','zone',seat,'province',spot));
 if not (y->'rows' @> '[{"fort":"Камелот","members":2,"lands":[1,0,0,0,1],"tier":3,"emblem":5}]')
  then raise exception 'clan seat %',y;end if;
 perform pg_temp.deny138('emblem','{"emblem":16}');
 y:=public.roads_atlas138('emblem',jsonb_build_object('emblem',15,'id',p[2]));
 if y#>>'{mine,emblem}'<>'15' or y#>>'{rows,1,emblem}'<>'0'
    or y#>'{mine,province}'<>x#>'{mine,province}' then raise exception 'emblem';end if;
 perform pg_temp.deny138('map','{"province":3}');
 perform pg_temp.deny138('map','{"zone":5}');
 perform pg_temp.deny138('map','{"offset":-1}');
 perform pg_temp.deny138('map','{"offset":"99999999999999999"}');
 ballot:=jsonb_build_object('kind','election','id',p[1],'week',x->'week','zone',0,'score',999);
 claim:=jsonb_build_object('kind','contest','zone',1,'province',0,'day',x->'day','guild',first138);
 perform pg_temp.deny138('vote',ballot||jsonb_build_object('week',week138-7),'changed');
 perform pg_temp.deny138('vote',ballot||jsonb_build_object('id',p[10]));
 perform pg_temp.deny138('vote',ballot||jsonb_build_object('id',p[11]));
 perform pg_temp.deny138('vote',ballot||jsonb_build_object('id',p[12]));
 perform pg_temp.deny138('vote',ballot||jsonb_build_object('id',p[10],'zone',4));
 perform pg_temp.deny138('contest',claim||jsonb_build_object('guild',other138),'changed');
 perform pg_temp.deny138('contest',claim||jsonb_build_object('day',week138-7),'changed');
 y:=public.roads_atlas138('contest',claim);
 if y->>'canContest'<>'false' or y#>>'{rows,0,points}'<>'1' or y#>>'{contested,province}'<>'0' then raise exception 'claim %',y;end if;
 perform pg_temp.deny138('contest',claim||'{"province":1}','changed');
 y:=public.roads_atlas138('vote',ballot);
 if not y @> '{"canVote":false,"rows":[{"development":2,"economy":2,"diplomacy":2,"control":1,"score":12,"votes":1}]}'
   or (y->>'voted')::int<>p[1] then raise exception 'candidate %',y;end if;
 perform pg_temp.deny138('vote',ballot,'changed');
 perform set_config('request.jwt.claim.sub',u[13]::text,true);
 perform pg_temp.deny138('vote',ballot);
 perform pg_temp.deny138('emblem','{"emblem":1}');
 if public.roads_atlas138('map')->>'mine' is not null then raise exception 'auto creation';end if;
 reset role;
 if snap is distinct from (select to_jsonb(c) from roads.campaign c where c.pid=p[1]) or
  keep138 is distinct from (select to_jsonb(v) from roads.venue v where v.id=ids[1])
   then raise exception 'changed base property';end if;
 update roads.ties121 set status='ended' where sender=dom[1];
 update roads.campaign set rev=rev+1,frame=jsonb_set(frame,'{state,fiscal132,income}','0') where pid=p[1];
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',u[12]::text,true);
 y:=public.roads_atlas138('vote',ballot);
 if not y @> '{"rows":[{"votes":2,"score":17,"diplomacy":2,"economy":2}]}'
    or y->'mine' is distinct from 'null'::jsonb then raise exception 'snapshot';end if;
 perform set_config('request.jwt.claim.sub',u[2]::text,true);
 perform public.roads_atlas138('vote',ballot||jsonb_build_object('id',p[2]));
 reset role;
 -- Simulate the subsequent Monday. Neither owner edits nor deletion of the
 -- public entry may change a previously recorded tally.
 update roads.poll138 set week=week138-7 where week=week138;
 update roads.ballot138 set week=week138-7 where week=week138;
 update roads.player set name=seed||' New' where pid=p[1];
 delete from roads.venue where id=ids[1];
 set local role authenticated;
 z:=public.roads_atlas138('map','{"kind":"history","zone":0}');
 if jsonb_array_length(z->'rows')<>1 or z#>>'{zones,0,ruler,score}' is distinct from '17'
   or z#>>'{rows,0,name}' is distinct from seed||'1'
   or z#>'{rows,0}' is distinct from z#>'{zones,0,ruler}' or z->>'canVote'<>'true'
   then raise exception 'history %',z;end if;
 reset role;
end $test$;
select 'PASS atlas138 public keeps, provinces, clan seat, real economy, empire, endorsements, claims, rank gates, election and immutable history' as test;
rollback;
