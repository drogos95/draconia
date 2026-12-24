begin;
create function pg_temp.go120(tab text,what text,who int,choice int,step int default 0) returns jsonb language sql as $$
 select public.roads_age(tab,jsonb_build_object('rev',public.roads_age(tab)->'rev','date',public.roads_age(tab)->'date','do',what,'id',who,'pick',choice,'stage',step))
$$;
do $$
declare u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); p int; q int; val jsonb; tab text; d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
begin
 insert into auth.users(id) values(u),(v);
 insert into roads.player(uid,name,guise) values(u,'A'||left(u::text,8),'{"wins":0}') returning pid into p;
 insert into roads.player(uid,name,guise) values(v,'B'||left(v::text,8),'{"wins":5}') returning pid into q;
 insert into roads.campaign(pid,rev,frame) select id,1,'{"state":{"zone":0}}' from unnest(array[p,q])id;
 insert into roads.age_vote values(wk-7,p,1);
 insert into roads.saga(pid,city,day,kind,val,target) values(p,0,wk-7,'march',0,2),(p,0,d-1,'land',0,0),(p,0,d-2,'land',1,0);
 insert into roads.purse(pid,coins) values(q,10),(p,0);
 insert into roads.saga(pid,city,day,kind,val) values(q,0,d,'march',0);
 update roads.citizen set stock='{1,1,1}' where pid=p;
 insert into roads.venue(pid,kind,zone,title) values(q,'inn',0,'Inn');
 insert into roads.deed(pid,kind) values(p,'escort'),(p,'craft');
 insert into roads.lot(seller,good,price) values(p,0,3);
 if roads.epoch120(wk)<>1 or not roads.banner120(0,wk) then raise exception 'epoch';end if;
 if exists(select from generate_series(0,4) z,generate_series(0,2) g where roads.quote(z,g) not between 2 and 7 or roads.quote(z,g)-roads.base_quote120(z,g) not between 0 and 1) then raise exception 'prices';end if;
 insert into roads.deed(pid,kind,n,place) select p,'delivery',2,4 from generate_series(1,3);
 if roads.demand120(4,2)<>0 then raise exception 'uncapped demand';end if;
 perform set_config('request.jwt.claim.sub',u::text,true);
 set local role authenticated;
 if has_table_privilege('authenticated','roads.arms','update') or has_function_privilege('anon','public.roads_age(text,jsonb)','execute') then raise exception 'roles';end if;
 foreach tab in array array['ages','lands','folk','life'] loop perform public.roads_age(tab);end loop;
 val:=public.roads_world('market',jsonb_build_object('do','aid','commission','smith','pick',2,'date',d,'rev',public.roads_world('market')->'rev'));
 if val#>>'{stock,2}' is distinct from '0' then raise exception 'commission';end if;
 begin
  perform public.roads_world('market',jsonb_build_object('do','aid','pick',val->'need','date',d,'rev',val->'rev'));
  raise exception 'paid twice';
 exception when unique_violation then null;when others then if sqlerrm<>'requirements' then raise;end if;end;
 val:=pg_temp.go120('ages','vote',null,0);
 if val#>>'{extra,tally,0}'<>'1' then raise exception 'tally';end if;
 begin perform pg_temp.go120('ages','vote',null,1);raise exception 'duplicate';exception when unique_violation then null;end;
 begin perform pg_temp.go120('lands','explore',1,0);raise exception 'rank';exception when others then if sqlerrm<>'requirements' then raise;end if;end;
 begin perform pg_temp.go120('lands','explore',0,1);raise exception 'stale';exception when others then if sqlerrm<>'changed' then raise;end if;end;
 perform pg_temp.go120('lands','explore',0,1,2);
 perform pg_temp.go120('folk','talk',0,1);
 perform pg_temp.go120('folk','service',0,1);
 val:=pg_temp.go120('life','arms',1,2);
 if val#>>'{extra,lands,0}' is distinct from '0' or val#>>'{extra,arms,tint}' is distinct from '1' then raise exception 'life';end if;
 reset role;
 update roads.saga set day=d-1 where pid=p and kind='talk';
 set local role authenticated;
 val:=pg_temp.go120('folk','talk',0,3);
 if val#>>'{rows,0,trust}' is distinct from '0' then raise exception 'peace';end if;
 perform set_config('request.jwt.claim.sub',v::text,true);
 if public.roads_world('market')#>>'{extra,bakery}' is distinct from 'true' then raise exception 'access';end if;
 val:=public.roads_age('pantry');
 perform public.roads_world('market',jsonb_build_object('do','buy','rev',val->'rev','date',d,'id',val#>'{rows,0,id}'));
 perform public.roads_realm('routes',jsonb_build_object('do','supply','rev',public.roads_age('pantry')->'rev','date',d));
 if public.roads_age('pantry')#>>'{extra,wait}' is distinct from '3' then raise exception 'bakery';end if;
 perform public.roads_realm('routes');
 perform public.roads_saga('raid');
end $$;
select 'PASS ages';
rollback;
