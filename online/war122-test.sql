-- Emulate time only on a transient copy. The tests use the public entry point.
create or replace function pg_temp.tick122() returns integer language sql stable security invoker set search_path=''
as $fake$ select current_setting('war122.round')::integer $fake$;
create function pg_temp.as122(actor int, m text, options jsonb default '{}') returns jsonb
language plpgsql as $act$
declare p uuid; req jsonb;
begin
 select uid into strict p from pg_temp.player where pid=actor;
 perform set_config('request.jwt.claim.sub',p::text,true);
 select jsonb_build_object('day',pg_temp.tick122(),'rev',c.rev,'guild',c.guild) into req
  from pg_temp.citizen c where pid=actor;
 return pg_temp.roads_war122(m,req||options);
end $act$;
create function pg_temp.deny122(actor int,m text,opts jsonb,why text default 'requirements') returns void
language plpgsql as $deny$
begin
 perform pg_temp.as122(actor,m,opts);
 raise exception 'Unexpected success for % % %',actor,m,opts using errcode='P0002';
exception when raise_exception then
 if sqlerrm<>why then raise;end if;
end $deny$;

do $check$
declare a jsonb; b jsonb; id1 int; init int; i int;
begin
 perform set_config('war122.round','2799',true);
 insert into pg_temp.player(pid,uid,name) select x,gen_random_uuid(),'Герой '||x from generate_series(1,9)x;
 insert into pg_temp.account_hero(pid,source,state) select pid,
   case when pid=6 then 'device' else 'campaign' end,'{"k":1000}'::jsonb from pg_temp.player;
 insert into pg_temp.campaign(pid,frame) select pid,'{"state":{"k":5,"l":12}}'::jsonb from pg_temp.player where pid<>8;
 insert into pg_temp.citizen(pid,rev,guild) select pid,0,case when pid in(1,2,6) then 11 when pid in(3,4) then 12 end
  from pg_temp.player;
 insert into pg_temp.household(id,title,chief) values(11,'Сови',1),(12,'Дракони',3);
 perform pg_temp.deny122(6,'war','{"do":"enlist","pid":1}','profile');
 perform pg_temp.deny122(6,'risk','{"do":"offer","pick":0}','profile');
 perform pg_temp.deny122(8,'war','{}','profile');
 perform pg_temp.deny122(1,'forge','{}');
 perform pg_temp.deny122(5,'war','{"do":"enlist"}','changed');
 perform pg_temp.deny122(2,'war','{"do":"enlist"}');
 perform pg_temp.deny122(1,'war','{"do":"enlist","day":1}','changed');
 a:=pg_temp.as122(1,'war','{"do":"enlist"}');
 if a->>'round'<>'28' or a->>'season'<>'99' or a->>'enlisted'<>'true'
    or a->>'active'<>'false' or jsonb_array_length(a->'members')<>1 then raise exception 'opt-in %',a;end if;
 perform pg_temp.deny122(1,'war','{"do":"join","rev":0}','changed');
 perform pg_temp.deny122(1,'war','{"do":"officer","id":6}');
 perform pg_temp.deny122(1,'war','{"do":"officer","id":3}');
 perform pg_temp.deny122(2,'war','{"do":"flag","spot":1}');
 perform pg_temp.deny122(2,'war','{"do":"order","spot":0,"pick":0}');
 perform pg_temp.as122(1,'war','{"do":"officer","id":2}');
 perform pg_temp.as122(2,'war','{"do":"flag","spot":0}');
 perform pg_temp.deny122(1,'war','{"do":"flag","spot":2}','changed');
 perform pg_temp.as122(2,'war','{"do":"join"}');
 perform pg_temp.deny122(2,'war','{"do":"order","pick":1,"spot":3}');
 perform pg_temp.as122(2,'war','{"do":"order","pick":1,"spot":0}');
 perform pg_temp.deny122(2,'war','{"do":"order","pick":0,"spot":1}','changed');
 perform pg_temp.as122(2,'war','{"do":"leave"}');
 perform pg_temp.as122(3,'war','{"do":"enlist"}');
 update pg_temp.citizen set guild=12 where pid=2;
 perform pg_temp.deny122(2,'war','{"do":"join"}');
 perform pg_temp.deny122(2,'war','{"do":"flag","spot":2}');
 perform pg_temp.as122(3,'war','{"do":"join"}');
 a:=pg_temp.as122(3,'war','{"do":"order","spot":0,"pick":0}');
 if a->'leaders'<>'[]'::jsonb or a->'history'<>'[]'::jsonb or a->'flag'<>'null'::jsonb
   then raise exception 'current orders leaked %',a;end if;
 -- A tie on the other front. A clan can no longer be a proxy for a second order.
 perform pg_temp.as122(1,'war','{"do":"join"}');
 perform pg_temp.as122(1,'war','{"do":"order","spot":1,"pick":2}');
 perform pg_temp.as122(4,'war','{"do":"join"}');
 perform pg_temp.as122(4,'war','{"do":"order","spot":1,"pick":2}');
 perform set_config('war122.round','2800',true);
 a:=pg_temp.as122(1,'war');
 if a->>'enlisted'<>'false' or a->>'active'<>'false' or a->>'round'<>'1'
   or a#>>'{history,0,title}' is distinct from 'Сови' or a#>>'{history,0,score}' is distinct from '4'
   or a#>>'{history,0,holds}' is distinct from '1' or a#>>'{last,0,power}' is distinct from '3' then
    raise exception 'historical scores %',a;end if;
 delete from pg_temp.household where id=11;
 if pg_temp.as122(3,'war')#>>'{history,0,title}' is distinct from 'Сови' then raise exception 'history lost';end if;
 perform pg_temp.as122(3,'war','{"do":"enlist"}');
 perform pg_temp.as122(3,'war','{"do":"join"}');
 perform pg_temp.as122(3,'war','{"do":"order","spot":2,"pick":1}');
 perform set_config('war122.round','2801',true);
 if pg_temp.as122(3,'war')#>>'{leaders,0,score}' is distinct from '3' then raise exception 'new season';end if;

 -- Consent, concealment, asymmetric silencing, stale requests and single settlement.
 perform pg_temp.deny122(1,'risk','{"do":"offer","pick":3}');
 a:=pg_temp.as122(1,'risk','{"do":"offer","pick":0,"gold":100000}');
 id1:=(a#>>'{pending,id}')::int;
 if id1 is null or a->>'glory'<>'3' or a->>'played'<>'0' then raise exception 'charged early';end if;
 perform pg_temp.deny122(1,'risk',jsonb_build_object('do','accept','id',id1,'pick',1),'changed');
 perform pg_temp.deny122(2,'risk',jsonb_build_object('do','cancel','id',id1),'changed');
 b:=pg_temp.as122(2,'risk');
 if b#>>'{offers,0,id}' is distinct from id1::text or (b#>'{offers,0}') ?| array['pick','stance','answer']
  then raise exception 'private choice leaked %',b;end if;
 perform pg_temp.as122(1,'risk',jsonb_build_object('do','cancel','id',id1));
 perform pg_temp.deny122(2,'risk',jsonb_build_object('do','accept','id',id1,'pick',2),'changed');
 a:=pg_temp.as122(1,'risk','{"do":"offer","pick":0}');
 id1:=(a#>>'{pending,id}')::int;
 for i in 1..2 loop
  insert into pg_temp.silence(viewer,author) values(i,3-i);
  if pg_temp.as122(2,'risk')->'offers'<>'[]'::jsonb then raise exception 'muted';end if;
  perform pg_temp.deny122(2,'risk',jsonb_build_object('do','accept','id',id1,'pick',1),'changed');
  delete from pg_temp.silence;
 end loop;
 perform pg_temp.deny122(6,'risk',jsonb_build_object('do','accept','id',id1,'pick',1),'profile');
 b:=pg_temp.as122(2,'risk',jsonb_build_object('do','accept','id',id1,'pick',1));
 a:=pg_temp.as122(1,'risk');
 if a->>'glory'<>'2' or b->>'glory'<>'4' or a->>'played'<>'1' or b#>>'{matches,0,delta}'<>'1' then
  raise exception 'wrong verdict % %',a,b;end if;
 perform pg_temp.deny122(3,'risk',jsonb_build_object('do','accept','id',id1,'pick',1),'changed');
 a:=pg_temp.as122(2,'risk','{"do":"offer","pick":0}');
 id1:=(a#>>'{pending,id}')::int;
 perform pg_temp.deny122(1,'risk',jsonb_build_object('do','accept','id',id1,'pick',1),'changed');
 b:=pg_temp.as122(3,'risk',jsonb_build_object('do','accept','id',id1,'pick',0));
 if b->>'glory'<>'3' or b#>>'{matches,0,delta}'<>'0' then raise exception 'draw';end if;
 for i in 4..5 loop
  b:=pg_temp.as122(i,'risk','{"do":"offer","pick":2}');
  a:=pg_temp.as122(1,'risk',jsonb_build_object('do','accept','id',b#>'{pending,id}','pick',1));
 end loop;
 if a->>'glory'<>'0' or a->>'played'<>'3' then raise exception 'limit %',a;end if;
 perform pg_temp.deny122(1,'risk','{"do":"offer","pick":2}');
 a:=pg_temp.as122(7,'risk','{"do":"offer","pick":0}');
 id1:=(a#>>'{pending,id}')::int;
 perform pg_temp.deny122(1,'risk',jsonb_build_object('do','accept','id',id1,'pick',1));
 perform set_config('war122.round','2802',true);
 perform pg_temp.deny122(1,'risk',jsonb_build_object('do','accept','id',id1,'pick',1),'changed');
 a:=pg_temp.as122(1,'risk');
 if a->>'glory'<>'3' or a->>'played'<>'0' or a->'offers'<>'[]'::jsonb then raise exception 'rollover';end if;
 if exists(select from pg_temp.campaign where frame<>'{"state":{"k":5,"l":12}}'::jsonb)
   then raise exception 'campaign changed';end if;
end
$check$;
select 'war122 OK' as result;
