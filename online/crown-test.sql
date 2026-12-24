begin;
create function pg_temp.cmd13(tab text,what text,who int default null,pick int default null) returns jsonb language sql as $$
 select public.roads_crown(tab,jsonb_build_object('rev',public.roads_crown(tab)->'rev','date',public.roads_crown(tab)->'date','do',what,'id',who,'pick',pick,'text','Рута'))
$$;
do $$
declare u uuid; us uuid[]:='{}'; ids int[]:='{}'; p int; q int; b int; v jsonb; tab text; d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date; n int;
begin
 for g in 1..8 loop
  u:=gen_random_uuid();us:=array_append(us,u);insert into auth.users(id) values(u);
  insert into roads.player(uid,name,guise) values(u,'T'||left(u::text,10),jsonb_build_object('wins',case when g=1 then 200 when g=2 then 1 else 0 end,'job',1)) returning pid into n;
  ids:=array_append(ids,n);
  insert into roads.campaign(pid,rev,frame,changed) values(n,1,jsonb_build_object('state',jsonb_build_object('zone',0,'k',case when g=1 then 200 else 0 end)),now()-interval '1 day');
  insert into roads.purse(pid,coins) values(n,10);
 end loop;
 p:=ids[1];q:=ids[2];b:=ids[3];
 insert into roads.venue(pid,kind,zone,title) values(p,'keep',0,'Fort');
 insert into roads.cult(patron,title,sphere,law,rite) values(p,'God'||p,4,1,0);
 update roads.citizen set stock='{3,3,3}',home=2,mate=case when pid=p then q else p end,born=d-10 where pid in(p,q);
 insert into roads.deed(pid,kind,peer,day,place) values(q,'vote',p,wk-1,0),(q,'rogue',null,d,0);
 insert into roads.warrant values(q,d,false);
 insert into roads.speech(channel,author,body) values(0,p,'Test') returning id into n;
 perform set_config('request.jwt.claim.sub',us[1]::text,true);set local role authenticated;
 foreach tab in array array['fort','court','heirs','drakes','shadow','jobs','altar','inbox'] loop perform public.roads_crown(tab);end loop;
 perform pg_temp.cmd13('fort','build',null,2);
 perform pg_temp.cmd13('fort','arena',null,1);
 perform pg_temp.cmd13('court','law',null,1);
 perform pg_temp.cmd13('court','appoint',q,1);
 perform pg_temp.cmd13('court','due');
 v:=pg_temp.cmd13('heirs','birth',null,1);
 b:=(v#>>'{rows,0,id}')::int;
 perform pg_temp.cmd13('heirs','teach',b,0);
 perform pg_temp.cmd13('jobs','make',null,0);
 v:=pg_temp.cmd13('altar','open',null,1);
 if v#>>'{extra,mySphere}' is distinct from '4' or not exists(select from jsonb_array_elements(v->'rows') el where (el->>'pid')::int=p and el->>'sphere'='4') then raise exception 'sphere';end if;
 perform pg_temp.cmd13('altar','miracle',null,0);
 perform pg_temp.cmd13('drakes','search');
 perform set_config('request.jwt.claim.sub',us[2]::text,true);
 perform public.roads_chat('report',jsonb_build_object('room','world','id',n));
 perform pg_temp.cmd13('fort','pledge',p);
 perform pg_temp.cmd13('fort','siege',p,1);
 perform pg_temp.cmd13('court','due');
 perform pg_temp.cmd13('court','spend',null,0);
 perform pg_temp.cmd13('shadow','join');
 perform pg_temp.cmd13('shadow','run',null,(d-date '2020-01-01')%3);
 perform pg_temp.cmd13('shadow','escape',null,(d-date '2020-01-01'+1)%3);
 for g in 2..8 loop
  perform set_config('request.jwt.claim.sub',us[g]::text,true);
  begin perform pg_temp.cmd13('fort','build',null,0);raise exception 'early';exception when others then if sqlerrm<>'requirements' then raise;end if;end;
  perform pg_temp.cmd13('altar','trial',null,(d-date '2020-01-01')%3);
  perform pg_temp.cmd13('altar','strike',p,g%3);
  begin perform pg_temp.cmd13('altar','strike',p,g%3);raise exception 'duplicate';exception when others then if sqlerrm<>'requirements' then raise;end if;end;
 end loop;
 perform set_config('request.jwt.claim.sub',us[1]::text,true);
 perform pg_temp.cmd13('fort','accept',q);
 perform pg_temp.cmd13('inbox','read');
 if jsonb_array_length(public.roads_crown('altar')#>'{extra,myParty}') is distinct from 7 then raise exception 'seals';end if;
 if public.roads_crown('altar')#>>'{extra,active}' is distinct from 'false' then raise exception 'fall';end if;
 reset role;
 if not exists(select from roads.flag13 where msg=n) or not exists(select from roads.copy13 where pid=p) then raise exception 'flag or copy';end if;
 update roads.child13 set skills='{1,1,1}' where id=b;
 set local role authenticated;
 perform pg_temp.cmd13('heirs','choose',b);
 reset role;
 perform public.roads_frame(us[1],1,jsonb_build_object('reborn',true,'heir13',b,'state','{"zone":0,"k":0,"l":1,"r":0,"sex70":0,"g":300,"turns":25}'::jsonb,'look','{"wins":0,"level":1,"race":0,"sex":0}'::jsonb,'law',2));
 if (select frame#>>'{state,name70}' from roads.campaign where pid=p) is distinct from 'Рута' then raise exception 'name';end if;
end $$;
select 'PASS crown';
rollback;
