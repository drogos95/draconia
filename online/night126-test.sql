-- Called from a rollback-only fixture after loading a temporary fight126.
-- The logged first die makes the expected damage deterministic on every run.
do $verifyfight$
declare
 hero jsonb := '{"l":15,"k":7,"h":126,"m":1,"c":0,"r":0,"w":0,"a":0}'::jsonb;
 v jsonb;
 expected record;
 line text;
 n int;
 side int;
 st jsonb;
begin
 for expected in select * from (values
    ('base','{}','{}',0,32), ('armour','{}','{"a":2}',0,30),
    ('weapon','{"w":2}','{}',0,36), ('mage','{"c":1}','{}',1,39),
    ('elf','{"r":1}','{}',1,40), ('dwarf','{"r":2}','{}',2,37),
    ('orc','{"r":3}','{}',0,36), ('orc finisher','{"r":3}','{"h":63}',0,42),
    ('asur','{"r":4}','{}',1,38), ('asur low','{"r":4,"h":63}','{}',1,43),
    ('dark elf','{"r":1,"lineage121":9}','{}',1,42),
    ('elir','{"lineage121":18}','{}',1,43),
    ('elir low','{"lineage121":18,"h":63}','{}',1,38),
    ('ward','{}','{"lineage121":18}',0,30),
    ('ward off','{}','{"lineage121":18,"h":63}',0,32),
    ('pet and escort','{"beacons":1,"familiar":0,"famXP":[60],"escort57":0,"crew":[{"role":0,"lv":15}]}','{}',0,42),
    ('unlit and away','{"beacons":0,"familiar":0,"famXP":[60],"escort57":0,"crew":[{"role":0,"lv":15,"trip":{"end":9000}}]}','{}',0,32)
   ) f(test_name,att,def,stance,damage) loop
  v := roads.fight126(hero||expected.att::jsonb,hero||expected.def::jsonb,expected.stance,0,0);
  line := v#>>'{log,0}';
  if substring(line from '−([0-9]+)')::int-substring(line from '🎲([1-6])')::int is distinct from expected.damage then
   raise exception 'Bad first strike % %',expected.test_name,line;
  end if;
 end loop;

 v := roads.fight126(hero||'{"r":1}'::jsonb,hero,1,0,0);
 if (v#>>'{log,1}') not like '%+1 MP%' or (v#>>'{log,2}') not like '%вогонь%'
    or (v#>>'{log,3}') like '%+1 MP%' then raise exception 'Bad mana refund %',v; end if;
 v := roads.fight126(hero||'{"r":1,"m":0}'::jsonb,hero,1,0,0);
 if (v->>'log') like '%+1 MP%' or (v->>'log') like '%вогонь%' then raise exception 'Free mana %',v; end if;
 v := roads.fight126(hero,hero,2,0,0);
 if (v#>>'{log,1}') not like '%щит%' or (v#>>'{log,2}') like '%щит%' then raise exception 'Shield timing %',v; end if;
 v := roads.fight126(hero||'{"r":5,"h":63}'::jsonb,hero,0,0,0);
 if (v#>>'{log,0}') not like '%+6 HP%' then raise exception 'Vampire threshold %',v; end if;
 v := roads.fight126(hero,hero,0,0,10);
 line := v#>>'{log,0}';
 if substring(line from '−([0-9]+)')::int is distinct from round((32+substring(line from '🎲([1-6])')::int)*0.7)::int then
  raise exception 'Fort effect %',line;
 end if;
 v := roads.fight126(hero,hero||'{"h":1}'::jsonb,0,0,10);
 if v->>'won'<>'true' or v->>'rounds'<>'1' or v#>>'{hp,1}'<>'0' or v#>>'{start,1}'<>'1' then
  raise exception 'Defender missing HP ignored %',v;
 end if;
 v := roads.fight126(hero||'{"h":1}'::jsonb,hero,0,0,0);
 if v->>'won'<>'false' or v#>>'{hp,0}'<>'0' then raise exception 'Attacker missing HP ignored %',v; end if;

 for side in 0..8 loop
  st := hero||'{"k":1000,"h":3105,"m":3,"w":9999,"a":9999,"c":2,"r":5}'::jsonb;
  v := roads.fight126(st,st,side/3,side%3,10);
  n := (v->>'rounds')::int;
  if n not between 1 and 10 or jsonb_array_length(v->'log') is distinct from n or v->'start'<>'[3105,3105]'::jsonb
     or (v#>>'{hp,0}')::int not between 0 and 3105 or (v#>>'{hp,1}')::int not between 0 and 3105
     or (v->>'won')::boolean is distinct from ((v#>>'{hp,0}')::int>(v#>>'{hp,1}')::int) then
   raise exception 'Unbounded fight or inconsistent winner %',v;
  end if;
 end loop;
 begin
  perform roads.fight126(hero,hero,0,3,0);
  raise exception 'Invalid tactic accepted' using errcode='P0002';
 exception when raise_exception then
  if sqlerrm<>'requirements' then raise; end if;
 end;
 begin
  perform roads.fight126(hero||'{"dead":true}'::jsonb,hero,0,0,0);
  raise exception 'Invalid sleeper accepted' using errcode='P0002';
 exception when raise_exception then
  if sqlerrm<>'requirements' then raise; end if;
 end;
end $verifyfight$;
-- Isolated RPC fixture. pg_temp is explicit for every test update and insert.
create function pg_temp.as_night126(actor int,method text,opts jsonb default '{}') returns jsonb
language plpgsql as $act$
declare u uuid; request126 jsonb;
begin
 select uid into strict u from pg_temp.player where pid=actor;
 perform set_config('request.jwt.claim.sub',u::text,true);
 select jsonb_build_object('rev',rev,'tick',roads.tick122()) into strict request126 from pg_temp.campaign where pid=actor;
 return public.roads_night126(method,request126||opts);
end $act$;
create function pg_temp.reject_night126(actor int,method text,opts jsonb,why text default 'requirements') returns void
language plpgsql as $deny$
begin
 perform pg_temp.as_night126(actor,method,opts);
 raise exception 'unexpected success % % %',actor,method,opts using errcode='P0002';
exception when raise_exception then
 if sqlerrm<>why then raise exception 'player % % % expected %, got %',actor,method,opts,why,sqlerrm; end if;
end $deny$;
create function pg_temp.gold126(actor int) returns bigint language sql stable as $gold$
 select (frame#>>'{state,g}')::bigint from pg_temp.campaign where pid=actor
$gold$;

do $nighttest$
declare
 field_opts jsonb := '{"spot":"field","stake":10,"pick":0,"fee":0}';
 inn_opts jsonb := '{"spot":"inn","inn":65,"stake":30,"pick":2,"fee":5}';
 raid_opts jsonb; reply126 jsonb; token126 int; first_raid int; contract int; x int;
begin
 insert into pg_temp.player(pid,uid,name,zone) select i,gen_random_uuid(),'Ніч '||i,0 from generate_series(1,14)i;
 insert into pg_temp.account_hero(pid,source,state)
  select pid,case when pid=9 then 'device' else 'campaign' end,'{"k":999,"g":222}'::jsonb from pg_temp.player;
 insert into pg_temp.campaign(pid,rev,frame)
  select pid,1,jsonb_build_object(
   'state',jsonb_build_object('k',case pid when 7 then 0 when 8 then 200 else 7 end,
     'l',case when pid=10 then 14 else 5 end,'zone',case when pid=11 then 2 else 0 end,
     'h',case when pid in (1,5,6,12,13,14) then 1 else 70 end,'g',100,'b',400,
     'r',0,'c',0,'m',3,'w',1,'a',1,'e',null,'dead',false,'ward126',1),
   'look',jsonb_build_object('tier118',case when pid=2 then 8 else 0 end))
   from pg_temp.player;
 insert into pg_temp.citizen(pid,rev,guild) select pid,0,case when pid=2 then 17 end from pg_temp.player;
 insert into pg_temp.household(id,title,chief) values(17,'Крила',2);
 insert into pg_temp.venue(id,pid,title,kind,zone) values(65,3,'Ліхтар','inn',0);
 -- No hero is a target by default. Practice is read-only.
 perform pg_temp.reject_night126(9,'panel','{}','profile');
 perform pg_temp.reject_night126(7,'sleep',field_opts);
 perform pg_temp.reject_night126(1,'sleep',field_opts||'{"rev":0}','changed');
 perform pg_temp.reject_night126(1,'sleep',field_opts||'{"tick":0}','changed');
 perform pg_temp.reject_night126(1,'sleep',field_opts||'{"spot":"home"}');
 perform pg_temp.reject_night126(1,'sleep',field_opts||'{"spot":"clan"}');
 perform pg_temp.reject_night126(1,'sleep',field_opts||'{"spot":"shrine"}');
 perform pg_temp.reject_night126(1,'sleep',field_opts||'{"stake":55}');
 perform pg_temp.reject_night126(1,'sleep',field_opts||'{"pick":9}');
 perform pg_temp.reject_night126(1,'sleep',inn_opts||'{"fee":0}');
 perform pg_temp.reject_night126(1,'sleep',inn_opts||'{"stake":100}');
 perform pg_temp.reject_night126(11,'sleep',inn_opts,'changed');
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,e}','{"h":30}'::jsonb) where pid=4;
 perform pg_temp.reject_night126(4,'sleep',field_opts);
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,e}','null'::jsonb) where pid=4;
 reply126:=pg_temp.as_night126(2,'practice','{"id":2,"pick":1}');
 if reply126#>>'{practice,rounds}' is null or exists(select from pg_temp.rest126)
   or exists(select from pg_temp.campaign where rev<>1) then raise exception 'practice modified state'; end if;

 -- Fortification, barracks, shrine and timed expiry.
 reply126:=pg_temp.as_night126(2,'sleep',field_opts||'{"spot":"home"}');
 if reply126->>'ward' is distinct from '4' then raise exception 'home bonus %',reply126;end if;
 perform pg_temp.as_night126(2,'rise',jsonb_build_object('id',reply126->'sleep'));
 reply126:=pg_temp.as_night126(2,'sleep',field_opts||'{"spot":"clan"}');
 if reply126->>'ward' is distinct from '3' then raise exception 'barracks %',reply126;end if;
 token126:=(reply126->>'sleep')::int;
 update pg_temp.rest126 set ready=now()-interval '9 hours',closes=now()-interval '1 hour' where id=token126;
 perform pg_temp.reject_night126(4,'raid',jsonb_build_object('id',token126,'stake',10,'pick',1,'fee',0),'changed');
 perform pg_temp.as_night126(2,'rise',jsonb_build_object('id',token126));
 reply126:=pg_temp.as_night126(8,'sleep',field_opts||'{"spot":"shrine"}');
 if reply126->>'stake' is distinct from '0' then raise exception 'shrine %',reply126; end if;
 token126:=(reply126->>'sleep')::int;
 update pg_temp.rest126 set ready=now()-interval '1 hour' where id=token126;
 perform pg_temp.reject_night126(4,'raid',jsonb_build_object('id',token126,'stake',10,'pick',1,'fee',0),'changed');
 perform pg_temp.as_night126(8,'rise',jsonb_build_object('id',token126));

 -- Only consent can start a night. A heartbeat renews the disconnect grace.
 reply126:=pg_temp.as_night126(1,'sleep',inn_opts);
 token126:=(reply126->>'sleep')::int;
 raid_opts:=jsonb_build_object('id',token126,'stake',30,'fee',20,'pick',1);
 if pg_temp.gold126(1)<>95 or (select zone from pg_temp.player where pid=1) is not null
  or (select coins from pg_temp.income126 where pid=3) is distinct from 5 then raise exception 'room payment';end if;
 perform pg_temp.reject_night126(1,'sleep',inn_opts,'asleep');
 perform pg_temp.reject_night126(1,'rise','{"id":0}','changed');
 perform pg_temp.reject_night126(1,'raid',raid_opts,'changed');
 perform pg_temp.reject_night126(2,'raid',raid_opts,'changed');
 update pg_temp.rest126 set ready=now()-interval '1 hour' where id=token126;
 reply126:=pg_temp.as_night126(1,'hold',jsonb_build_object('id',token126));
 if reply126->>'resting' is distinct from 'true' then raise exception 'hold failed'; end if;
 perform pg_temp.reject_night126(2,'raid',raid_opts,'changed');
 update pg_temp.rest126 set ready=now()-interval '1 hour' where id=token126;
 perform pg_temp.reject_night126(3,'raid',raid_opts,'changed'); -- own inn
 perform pg_temp.reject_night126(8,'raid',raid_opts,'changed'); -- veteran vs new hero
 perform pg_temp.reject_night126(10,'raid',raid_opts,'changed');
 if jsonb_array_length(pg_temp.as_night126(3,'panel')->'targets')<>0
  or jsonb_array_length(pg_temp.as_night126(8,'panel')->'targets')<>0
  or jsonb_array_length(pg_temp.as_night126(2,'panel')->'targets')<>1 then raise exception 'listing rules';end if;
 perform pg_temp.reject_night126(11,'raid',raid_opts,'changed');
 perform pg_temp.reject_night126(7,'raid',raid_opts);
 insert into pg_temp.silence(viewer,author) values(1,2);
 perform pg_temp.reject_night126(2,'raid',raid_opts,'changed');
 delete from pg_temp.silence where viewer=1 and author=2;
 perform pg_temp.reject_night126(2,'raid',raid_opts||'{"stake":10}');
 perform pg_temp.reject_night126(2,'raid',raid_opts||'{"fee":0}');
 perform pg_temp.reject_night126(2,'raid',raid_opts||'{"pick":3}');
 if exists(select from pg_temp.encounter126) then raise exception 'blocked raid counted'; end if;

 -- The sleeper has 1 HP. A win moves 30, a bribe costs 20, nobody touches savings.
 reply126:=pg_temp.as_night126(2,'raid',raid_opts);
 select id into strict first_raid from pg_temp.encounter126 where rest=token126 and attacker_won and fee=20;
 if pg_temp.gold126(1)<>65 or pg_temp.gold126(2)<>110 or not exists(
  select from pg_temp.income126 where pid=3 and coins=25 and rooms=1 and tips=1) then raise exception 'raid settlement'; end if;
 perform pg_temp.reject_night126(2,'raid',raid_opts,'changed');
 perform pg_temp.reject_night126(4,'raid',raid_opts,'changed');
 if pg_temp.as_night126(1,'panel')->>'lost' is distinct from 'true' then raise exception 'lost status'; end if;
 perform pg_temp.as_night126(1,'rise',jsonb_build_object('id',token126));
 perform pg_temp.reject_night126(1,'rise',jsonb_build_object('id',token126),'changed');
 perform pg_temp.reject_night126(3,'collect','{"amount":5}','changed');
 perform pg_temp.as_night126(3,'collect','{"amount":25}');
 perform pg_temp.reject_night126(3,'collect','{"amount":25}','changed');
 if pg_temp.gold126(3)<>125 then raise exception 'inn collection'; end if;

 -- Only a victim can sponsor. Revenge cannot pay a bounty to its own poster.
 perform pg_temp.reject_night126(2,'bounty',jsonb_build_object('id',first_raid));
 perform pg_temp.as_night126(1,'bounty',jsonb_build_object('id',first_raid));
 perform pg_temp.reject_night126(1,'bounty',jsonb_build_object('id',first_raid));
 perform pg_temp.reject_night126(1,'refund',jsonb_build_object('id',first_raid),'changed');
 if pg_temp.gold126(1)<>45 then raise exception 'escrow debit'; end if;
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,h}',to_jsonb(case when pid=1 then 70 else 1 end)) where pid in(1,2);
 token126:=(pg_temp.as_night126(2,'sleep',field_opts)->>'sleep')::int;
 update pg_temp.rest126 set ready=now()-interval '1 hour' where id=token126;
 raid_opts:=jsonb_build_object('id',token126,'stake',10,'pick',0,'fee',0);
 perform pg_temp.as_night126(1,'raid',raid_opts);
 select id into strict contract from pg_temp.encounter126 where rest=token126 and revenge and prize=0;
 if pg_temp.gold126(1)<>55 then raise exception 'self bounty';end if;
 perform pg_temp.as_night126(2,'rise',jsonb_build_object('id',token126));
 perform pg_temp.as_night126(2,'bounty',jsonb_build_object('id',contract));
 update pg_temp.bounty126 set posted=now()-interval '25 hours' where encounter=contract;
 perform pg_temp.reject_night126(1,'refund',jsonb_build_object('id',contract),'changed');
 perform pg_temp.as_night126(2,'refund',jsonb_build_object('id',contract));
 perform pg_temp.reject_night126(2,'refund',jsonb_build_object('id',contract),'changed');
 if pg_temp.gold126(2)<>100 then raise exception 'refund';end if;

 -- The attacker now has 1 HP. A defender can win three times, only once per rival.
 token126:=(pg_temp.as_night126(4,'sleep',field_opts)->>'sleep')::int;
 update pg_temp.rest126 set ready=now()-interval '1 hour' where id=token126;
 raid_opts:=raid_opts||jsonb_build_object('id',token126);
 perform pg_temp.as_night126(2,'raid',raid_opts);
 if pg_temp.gold126(4)<>130 or pg_temp.gold126(2)<>90 or not exists(
   select from pg_temp.bounty126 where encounter=first_raid and hunter=4 and settled is not null)
   then raise exception 'defence prize';end if;
 perform pg_temp.reject_night126(1,'refund',jsonb_build_object('id',first_raid),'changed');
 perform pg_temp.reject_night126(2,'raid',raid_opts,'changed');
 perform pg_temp.as_night126(5,'raid',raid_opts);
 perform pg_temp.as_night126(6,'raid',raid_opts);
 perform pg_temp.reject_night126(12,'raid',raid_opts,'changed');
 if pg_temp.gold126(4)<>150 or not exists(select from pg_temp.rest126 where id=token126 and hits=3 and not lost)
  then raise exception 'defence limit'; end if;
 perform pg_temp.as_night126(4,'rise',jsonb_build_object('id',token126));

 -- Fourth attack within one tick fails even against a new eligible sleeper.
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,h}','70'::jsonb) where pid=2;
 for x in 13..14 loop
  token126:=(pg_temp.as_night126(x,'sleep',field_opts)->>'sleep')::int;
  update pg_temp.rest126 set ready=now()-interval '1 hour' where id=token126;
  raid_opts:=raid_opts||jsonb_build_object('id',token126);
  if x=13 then perform pg_temp.as_night126(2,'raid',raid_opts);
  else perform pg_temp.reject_night126(2,'raid',raid_opts,'changed'); end if;
  perform pg_temp.as_night126(x,'rise',jsonb_build_object('id',token126));
 end loop;
 if (select sum((frame#>>'{state,g}')::bigint) from pg_temp.campaign)<>1400
  or exists(select from pg_temp.campaign where frame#>>'{state,b}' is distinct from '400')
  or exists(select from pg_temp.bounty126 where settled is null)
  or exists(select from pg_temp.rest126 where ended is null)
  then raise exception 'money supply, bank or wake';end if;
end $nighttest$;
do $more$
declare x jsonb;
begin
 perform pg_temp.reject_night126(3,'collect','{"amount":"broken"}');
 x:=pg_temp.as_night126(3,'panel');
 if x->>'hp' is distinct from '70' or x->>'mp' is distinct from '3' then raise exception 'saved hp and mana';end if;
 x:=pg_temp.roads_paper122('read','{}');
 if jsonb_array_length(x->'night') is distinct from 2 or x#>>'{night,0,duel}' is not null
  or x#>>'{night,0,stake}' is not null or x#>>'{night,0,raider}' is null then raise exception 'private report'; end if;
 if jsonb_array_length(pg_temp.roads_paper122('read','{"zone":1}')->'night') is distinct from 0 then raise exception 'gazette zone'; end if;
 insert into pg_temp.silence(viewer,author) values(3,2),(4,3);
 if jsonb_array_length(pg_temp.roads_paper122('read','{}')->'night') is distinct from 0 then raise exception 'gazette mute'; end if;
 if has_function_privilege('anon','pg_temp.roads_night126(text,jsonb)','execute')
   or not has_function_privilege('authenticated','pg_temp.roads_night126(text,jsonb)','execute')
   or has_table_privilege('authenticated','pg_temp.rest126','select')
   then raise exception 'permissions';end if;
end $more$;
