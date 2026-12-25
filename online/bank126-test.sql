create function pg_temp.teller126(actor int,op text,opts jsonb default '{}') returns jsonb language plpgsql as $test$
declare u uuid; revision bigint;
begin
 select uid into strict u from pg_temp.player where pid=actor;
 perform set_config('request.jwt.claim.sub',u::text,true);
 select rev into revision from pg_temp.campaign where pid=actor;
 return pg_temp.roads_bank126(op,jsonb_build_object('day',(statement_timestamp() at time zone 'Europe/Kyiv')::date,'rev',revision)||opts);
end $test$;
create function pg_temp.reject126(actor int,op text,opts jsonb,reason text default 'requirements')
 returns void language plpgsql as $expect$
begin
 perform pg_temp.teller126(actor,op,opts);
 raise exception 'Unexpected success for % % %',actor,op,opts using errcode='P0002';
exception when raise_exception then
 if sqlerrm<>reason then raise;end if;
end $expect$;
do $tests$
declare p jsonb; q jsonb; before jsonb; x int; n int; key_id int;
begin
 insert into pg_temp.player(pid,uid,name,guise)
 select i,gen_random_uuid(),'Герой '||i,'{"weapon":0,"armor":0,"wins":1}'::jsonb from generate_series(1,7) i;
 insert into pg_temp.campaign(pid,rev,frame)
 select pid,1,'{"look":{"armor":0,"weapon":0},"state":{"g":111,"b":200,"k":1,"l":1,"place":"banking","w":0,"a":0,"dead":false,"e":null}}'::jsonb from pg_temp.player;
 insert into pg_temp.account_hero(pid,source) select pid,case when pid=6 then 'device' else 'campaign' end from pg_temp.player;
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,k}','0') where pid=7;
 insert into pg_temp.bond(lo,hi,sender,accepted) values(1,2,1,true),(1,3,1,true),(1,4,1,false),(1,5,5,true),(1,6,1,true),(1,7,1,true),(2,3,3,true);
 insert into pg_temp.silence(viewer,author) values(5,1);
 perform pg_temp.reject126(6,'read','{}','profile');
 perform pg_temp.reject126(7,'read','{}','profile');
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,night126}','7') where pid=1;
 perform pg_temp.reject126(1,'finance','{"kind":"a"}','profile');
 update pg_temp.campaign set frame=frame#-'{state,night126}' where pid=1;
 perform pg_temp.reject126(1,'write','{}');
 perform pg_temp.reject126(1,'finance','{"kind":"w"}');
 perform pg_temp.reject126(1,'finance','{"kind":"a","day":"1980-01-01"}','changed');
 perform pg_temp.reject126(1,'repay','{}');
 p:=pg_temp.teller126(1,'read');
 if p#>>'{offers,0,price}' is distinct from '20' or p->>'limit'<>'20' or p->>'rev'<>'1'
  or jsonb_array_length(p->'friends')<>2 then raise exception 'opening %',p;end if;
 p:=pg_temp.teller126(1,'finance','{"kind":"a","price":0,"tier":7,"pid":5}');
 select frame into before from pg_temp.campaign where pid=1;
 if p->>'debt' is distinct from '20' or p->>'gold'<>'111' or before#>>'{state,b}'<>'200' or before#>>'{state,a}'<>'1'
  or before#>>'{look,armor}'<>'1' or (select guise->>'armor' from pg_temp.player where pid=1)<>'1'
  or p->'offers'<>'[]'::jsonb or p->>'rev'<>'2' then raise exception 'equipment %',p;end if;
 perform pg_temp.reject126(1,'finance','{"kind":"a","rev":1}','changed');
 perform pg_temp.reject126(1,'finance','{"kind":"w"}');
 perform pg_temp.reject126(1,'send','{"to":2,"amount":5,"name":"Герой 2"}');
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,g}','19') where pid=1;
 perform pg_temp.reject126(1,'repay','{}');
 update pg_temp.campaign set frame=jsonb_set(jsonb_set(frame,'{state,k}','0'),'{state,a}','0') where pid=1;
 perform pg_temp.reject126(1,'read','{}','profile');
 update pg_temp.campaign set frame=jsonb_set(before,'{state,l}','15') where pid=1;
 if pg_temp.teller126(1,'read')->>'debt' is distinct from '20' then raise exception 'debt lost on reset';end if;
 p:=pg_temp.teller126(1,'repay');
 if p->>'gold' is distinct from '91' or p->>'debt'<>'0' then raise exception 'repay %',p;end if;
 perform pg_temp.reject126(1,'repay','{}');
 perform pg_temp.reject126(1,'finance','{"kind":"a"}');
 -- Exercise each rank threshold as calculated in market().
 for n in 2..7 loop
  x:=(array[0,5,8,20,50,100,200])[n];
  update pg_temp.campaign set frame=jsonb_set(jsonb_set(frame,'{state,k}',to_jsonb(x-1)),'{state,w}',to_jsonb(n-1)) where pid=1;
  perform pg_temp.reject126(1,'finance','{"kind":"w"}');
  update pg_temp.campaign set frame=jsonb_set(frame,'{state,k}',to_jsonb(x)) where pid=1;
  if not exists(select 1 from jsonb_array_elements(pg_temp.teller126(1,'read')->'offers') v
    where v->>'kind'='w' and (v->>'tier')::int=n and (v->>'price')::int=n*25)
   then raise exception 'gear gate %',n;end if;
 end loop;
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,place}','"wild"') where pid=1;
 perform pg_temp.reject126(1,'finance','{"kind":"w"}','profile');
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,place}','"banking"') where pid=1;
 perform pg_temp.reject126(1,'send','{"to":1,"amount":10}');
 perform pg_temp.reject126(1,'send','{"to":4,"amount":10}');
 perform pg_temp.reject126(1,'send','{"to":5,"amount":10}');
 perform pg_temp.reject126(1,'send','{"to":6,"amount":10}','changed');
 perform pg_temp.reject126(1,'send','{"to":7,"amount":10}','changed');
 perform pg_temp.reject126(1,'send','{"to":2,"amount":-7}');
 perform pg_temp.reject126(1,'send','{"to":2,"amount":92}');
 perform pg_temp.reject126(1,'send','{"to":2,"amount":2,"name":"Someone"}','changed');
 select frame into before from pg_temp.campaign where pid=2;
 p:=pg_temp.teller126(1,'send','{"to":2,"amount":76,"name":"Герой 2"}');
 if p->>'left' is distinct from '24' or p->>'gold'<>'15' or p#>>'{history,0,claimed}'<>'false'
   or (select frame from pg_temp.campaign where pid=2)<>before or (select rev from pg_temp.campaign where pid=2)<>1
   then raise exception 'transfer %',p;end if;
 perform pg_temp.reject126(1,'send','{"to":2,"amount":1,"name":"Герой 2"}','changed');
 perform pg_temp.reject126(3,'send','{"to":2,"amount":25,"name":"Герой 2"}','limit126');
 perform pg_temp.teller126(3,'send','{"to":2,"amount":24,"name":"Герой 2"}');
 q:=pg_temp.teller126(2,'read');
 if jsonb_array_length(q->'pending')<>2 then raise exception 'pending %',q;end if;
 key_id:=(q#>>'{pending,0,id}')::int;
 perform pg_temp.reject126(3,'collect',jsonb_build_object('id',key_id),'changed');
 q:=pg_temp.teller126(2,'collect',jsonb_build_object('id',key_id));
 if q->>'gold' is distinct from '187' or jsonb_array_length(q->'pending')<>1 then raise exception 'claim %',q;end if;
 perform pg_temp.reject126(2,'collect',jsonb_build_object('id',key_id),'changed');
 perform pg_temp.reject126(2,'send','{"to":1,"amount":101}');
 perform pg_temp.teller126(2,'send','{"to":1,"amount":100,"name":"Герой 1"}');
 perform pg_temp.reject126(2,'send','{"to":3,"amount":1,"name":"Герой 3"}');
 if (select sum((frame#>>'{state,g}')::int) from pg_temp.campaign)
    +(select sum(amount) from pg_temp.remit126 where collected is null)<>7*111-20
   then raise exception 'gold not conserved';end if;
 if has_function_privilege('anon','pg_temp.roads_bank126(text,jsonb)','execute')
   or not has_function_privilege('authenticated','pg_temp.roads_bank126(text,jsonb)','execute')
   or has_table_privilege('authenticated','pg_temp.credit126','select')
   or has_table_privilege('authenticated','pg_temp.remit126','select') then raise exception 'privileges'; end if;
end $tests$;
