-- Run in a disposable test database with 001..039 installed. All data rolls back.
begin;
create function pg_temp.play132(actor uuid,opts jsonb default '{}') returns jsonb language plpgsql as $$
declare s jsonb;
begin
 perform set_config('request.jwt.claim.sub',actor::text,true);
 s:=public.roads_clan132();
 return public.roads_clan132(jsonb_build_object('rev',s->'rev','date',s->'date','guild',s->'guild')||opts);
end $$;
create function pg_temp.deny132(actor uuid,opts jsonb,why text) returns void language plpgsql as $$
begin
 perform pg_temp.play132(actor,opts);
 raise exception 'Accepted invalid action %',opts using errcode='P0002';
exception when raise_exception then
 if sqlerrm<>why then raise;end if;
end $$;

do $tests$
declare
 uu uuid[]:=array[gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid()];
 ids int[]:='{}'; who uuid; i int; j int; g int; x jsonb; y jsonb; z jsonb; totals int;
 title text:='Camelot '||left(uu[1]::text,8);
 edit jsonb:='{"do":"edit","fort":"Авалон","motto":"Честь вічна","description":"Наш замок","emblem":15,"policy":"apply"}';
 frame132 jsonb:='{"state":{"zone":0,"l":1,"k":14,"g":300,"clanName":"Форт героя","vault":100,"fort":3,"turns":12},"look":{"wins":14}}';
begin
 if has_function_privilege('anon','public.roads_clan132(jsonb)','EXECUTE')
    or not has_function_privilege('authenticated','public.roads_clan132(jsonb)','EXECUTE')
    or has_table_privilege('authenticated','roads.log132','SELECT') then raise exception 'permissions';end if;
 foreach who in array uu loop
  insert into auth.users(id) values(who);
  insert into roads.player(uid,name,guise) values(who,'N'||left(who::text,8),'{"wins":14,"level":1}') returning pid into i;
  ids:=array_append(ids,i);
  insert into roads.account_hero(pid,source) values(i,'campaign');
  insert into roads.campaign(pid,rev,frame) values(i,1,frame132);
  insert into roads.purse(pid,coins) values(i,60);
 end loop;
 set local role authenticated;
 x:=pg_temp.play132(uu[1],jsonb_build_object('do','found','text',title));
 g:=(x->>'guild')::int;
 if g is null or x#>>'{clan,role}' is distinct from 'chief' or x#>>'{clan,next}' is distinct from '5'
   or x#>>'{clan,costs,0}' is distinct from '4' then raise exception 'found %',x;end if;
 perform pg_temp.deny132(uu[1],edit||'{"emblem":16}','text132');
 perform pg_temp.deny132(uu[1],edit||'{"rev":-1}','changed');
 perform pg_temp.deny132(uu[1],edit||'{"guild":0}','changed');
 perform pg_temp.deny132(uu[1],'{"do":"upgrade","pick":0,"level":0}','points132');
 x:=pg_temp.play132(uu[1],edit);
 y:=pg_temp.play132(uu[2],jsonb_build_object('text',title));
 if y#>>'{rows,0,fort}' is distinct from 'Авалон' or y#>>'{rows,0,policy}' is distinct from 'apply'
    or y->>'clan' is not null then raise exception 'directory %',y;end if;
 begin
  perform public.roads_world('guild',jsonb_build_object('do','join','id',g,'date',y->'date','rev',y->'rev'));
  raise exception 'legacy accepted closed membership';
 exception when raise_exception then if sqlerrm<>'closed132' then raise;end if;end;
 perform pg_temp.deny132(uu[2],jsonb_build_object('do','join','id',g),'closed132');
 y:=pg_temp.play132(uu[2],jsonb_build_object('do','apply','id',g));
 if y#>>'{pending,id}' is distinct from g::text then raise exception 'request missing';end if;
 perform pg_temp.deny132(uu[2],jsonb_build_object('do','apply','id',g),'pending132');
 perform pg_temp.play132(uu[2],jsonb_build_object('do','cancel','id',g));
 perform pg_temp.play132(uu[2],jsonb_build_object('do','apply','id',g));
 x:=pg_temp.play132(uu[1]);
 if x#>>'{clan,requests,0,pid}' is distinct from ids[2]::text then raise exception 'unseen request';end if;
 perform pg_temp.play132(uu[1],jsonb_build_object('do','accept','id',ids[2]));
 perform pg_temp.deny132(uu[1],'{"do":"leave"}','role132');
 perform pg_temp.deny132(uu[2],edit,'role132');
 perform pg_temp.deny132(uu[2],'{"do":"upgrade","pick":0,"level":0}','role132');
 perform pg_temp.play132(uu[1],jsonb_build_object('do','role','role','officer','id',ids[2]));
 perform pg_temp.deny132(uu[2],jsonb_build_object('do','kick','id',ids[1]),'role132');
 perform pg_temp.deny132(uu[2],jsonb_build_object('do','transfer','id',ids[1]),'role132');
 perform pg_temp.play132(uu[3],jsonb_build_object('do','apply','id',g));
 perform pg_temp.play132(uu[2],jsonb_build_object('do','accept','id',ids[3]));
 perform pg_temp.play132(uu[4],jsonb_build_object('do','apply','id',g));
 z:=pg_temp.play132(uu[3]);
 if z#>'{clan,requests}' is distinct from '[]'::jsonb then raise exception 'member saw requests';end if;
 perform pg_temp.play132(uu[2],jsonb_build_object('do','reject','id',ids[4]));
 perform pg_temp.play132(uu[2],'{"do":"chat","text":"Вітаю"}');
 perform pg_temp.deny132(uu[2],'{"do":"chat","text":"Вітаю"}','slow');
 x:=pg_temp.play132(uu[1],'{"do":"note","text":"Дошка"}');
 if x#>>'{clan,chat,0,body}' is distinct from 'Вітаю' or x#>>'{rows,0,body}' is distinct from 'Дошка'
    then raise exception 'messages';end if;
 for i in 1..3 loop
  perform pg_temp.play132(uu[i],'{"do":"build"}');
  x:=pg_temp.play132(uu[i],'{"do":"donate"}');
 end loop;
 if x#>>'{clan,points}' is distinct from '11' or x#>>'{clan,tasks,0,done}' is distinct from 'true'
    or x#>>'{extra,stones}' is distinct from '3' or x#>>'{extra,fund}' is distinct from '9'
    or x->>'coins' is distinct from '57' then raise exception 'task/treasury %',x;end if;
 x:=pg_temp.play132(uu[2],'{"do":"upgrade","pick":4,"level":0}');
 if x#>>'{clan,points}' is distinct from '7' or x#>>'{clan,costs,0}' is distinct from '3'
    then raise exception 'warehouse %',x;end if;
 perform pg_temp.deny132(uu[1],'{"do":"upgrade","pick":4,"level":0}','changed');
 reset role;
 update roads.household set points132=1000,stones=180 where id=g;
 set local role authenticated;
 for i in 0..7 loop
  for j in (case when i=4 then 1 else 0 end)..2 loop
   x:=pg_temp.play132(uu[1],jsonb_build_object('do','upgrade','pick',i,'level',j));
  end loop;
 end loop;
 if x#>>'{clan,tier}' is distinct from '8' or x#>'{clan,levels}' is distinct from '[3,3,3,3,3,3,3,3]'::jsonb
   or x#>>'{clan,tasks,0,reward}' is distinct from '5' or x#>>'{clan,next}' is not null or x#>>'{clan,costs,7}' is not null then raise exception 'max tier';end if;
 perform pg_temp.deny132(uu[1],'{"do":"upgrade","pick":0,"level":3}','requirements');
 reset role;
 select points132 into totals from roads.household where id=g;
 insert into roads.deed(pid,kind,guild) values(ids[1],'strike',g),(ids[1],'strike',g),(ids[3],'aid',g),
  (ids[2],'delivery',null),(ids[2],'delivery',null),(ids[2],'expedition',g);
 if (select points132 from roads.household where id=g)<>totals+16 then raise exception 'bonus/cap';end if;
 if (select frame from roads.campaign where pid=ids[1]) is distinct from frame132 then raise exception 'personal fort changed';end if;
 for i in 1..8 loop
  if roads.tier132((array[0,5,12,25,45,75,120,180])[i])<>i then raise exception 'tier %',i;end if;
 end loop;
 set local role authenticated;
 perform pg_temp.play132(uu[1],jsonb_build_object('do','kick','id',ids[3]));
 z:=pg_temp.play132(uu[3]);
 if z->>'guild' is not null or z->>'clan' is not null then raise exception 'ex-member data';end if;
 perform pg_temp.play132(uu[1],jsonb_build_object('do','transfer','id',ids[2]));
 perform pg_temp.deny132(uu[1],edit,'role132');
 y:=pg_temp.play132(uu[2],edit||'{"policy":"closed"}');
 if y#>>'{clan,role}' is distinct from 'chief' then raise exception 'succession';end if;
 perform pg_temp.deny132(uu[4],jsonb_build_object('do','apply','id',g),'closed132');
 perform pg_temp.play132(uu[1],'{"do":"leave"}');
 perform pg_temp.play132(uu[2],'{"do":"leave"}');
 reset role;
 if exists(select from roads.household where id=g) or exists(select from roads.log132 where guild=g)
  or exists(select from roads.chat132 where guild=g) then raise exception 'disband';end if;
end $tests$;
select 'PASS clans132' as test;
rollback;
