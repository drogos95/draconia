// Emit a single transaction containing only isolated, fictional heroes.
// Reuse the historical test schemas and full night-watch implementation.
const fs=require('node:fs'),read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const temp=q=>q.replaceAll('roads.','pg_temp.').replaceAll('public.roads_','pg_temp.roads_')
let setup=require('node:child_process').execFileSync(process.execPath,[__dirname+'/united127-test.cjs'],{encoding:'utf8'}).split('do $test$')[0]
setup=setup.replace(/^create temp table (income126|rest126) .*$/gm,'')
const extra=['household','silence','act13','promise'].map(t=>'create temp table '+t+' as select * from roads.'+t+' with no data;').join('\n')
setup=setup.replace('alter table pg_temp.income126 add primary key(pid);',()=>extra+`
create function pg_temp.tick122() returns int language sql stable as $$ select 20001 $$;
create function pg_temp.paper122(text,jsonb) returns jsonb language sql as $$ select '{"rows":[]}'::jsonb $$;
`+temp(read('033_night126.sql')))
console.log(setup)
console.log(temp(read('036_society127.sql')))
console.log(`alter table pg_temp.account_hero alter rev set default 1;
update pg_temp.account_hero set state=null where source='campaign';
insert into pg_temp.player(pid,uid,name) values(7,gen_random_uuid(),'Fresh');
update pg_temp.account_hero set rev=rev+8,state=state||jsonb_build_object('house','Вогонь і м’ята','g',171,'turns',53,'day',120,
 'branches','[null,{"house":"Вежа","tav":3,"cash":9,"renown":256},null,null,null]'::jsonb)
 where source='device';`)
console.log(temp(read('037_server128.sql')))
console.log(`do $assert128$
declare v jsonb; x jsonb; z int; bed int;
begin
 if exists(select from pg_temp.account_hero where source<>'campaign' or state is not null)
  or (select count(*) from pg_temp.cutover128)<>3 or
  has_table_privilege('authenticated','pg_temp.cutover128','select') or
  has_function_privilege('authenticated','pg_temp.publish_inns128(integer)','execute') then raise exception 'scope';end if;
 select frame->'state' into v from pg_temp.campaign where pid=1;
 if (v->>'g'='475' and v->>'b'='543' and v->>'tav'='2' and v->>'cash'='8' and v#>>'{branches,1,renown}'='256'
  and v#>>'{innPublic127,0}'='Вогонь і м’ята' and v#>>'{innPublic127,1}'='Вежа' and pg_temp.till127(v)=17
  and (select count(*) from pg_temp.queue114 where pid=1)=2
  and (select original#>>'{state,g}' from pg_temp.cutover128 where pid=1)='171') is not true then raise exception 'inventory';end if;
 perform pg_temp.publish_inns128(1);perform pg_temp.merge127(1);
 if (select count(*) from pg_temp.venue where pid=1)<>2 then raise exception 'duplicate inn';end if;
 perform set_config('request.jwt.claim.sub',(select uid::text from pg_temp.player where pid=1),true);
 if pg_temp.roads_hero176('sync','{"state":{"g":300000}}')->>'conflict'<>'true'
 or pg_temp.roads_hero176('choose','{"source":"device"}')->>'conflict'<>'true'
 or pg_temp.roads_hero176('open')->>'source'<>'campaign' then raise exception 'guest';end if;
 select id into z from pg_temp.venue where pid=1 and zone=0 and kind='inn';
 for actor in 1..2 loop
  perform set_config('request.jwt.claim.sub',(select uid::text from pg_temp.player where pid=actor),true);
  x:=pg_temp.roads_night126('panel');
  if not exists(select from jsonb_array_elements(x->'inns') row128 where (row128->>'id')::int=z) then raise exception 'inn list';end if;
  x:=pg_temp.roads_night126('sleep',jsonb_build_object('rev',x->'rev','tick',x->'tick','spot','inn','pick',1,'stake',10,'inn',z,'fee',case when actor=1 then 0 else 5 end));
  bed:=(x->>'sleep')::int;
  if bed is null then raise exception 'no rest';end if;
  perform pg_temp.roads_night126('rise',jsonb_build_object('id',bed));
 end loop;
 if (select coins from pg_temp.income126 where pid=1) is distinct from 5 or
  (select coins*5+change114 from pg_temp.purse where pid=1)<>475 then raise exception 'room payment';end if;
 perform set_config('request.jwt.claim.sub',(select uid::text from pg_temp.player where pid=7),true);
 if pg_temp.roads_hero176('open')->>'source'<>'campaign' then raise exception 'new hero';end if;
end $assert128$;
select 'PASS' as server128;
rollback;`)
