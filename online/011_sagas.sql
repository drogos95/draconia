-- Trusted rank checks also apply to older clients.
do $patch$
declare f text;
begin
 f:=pg_get_functiondef('roads.market(text,jsonb)'::regprocedure);
 f:=replace(f,'if op<>''wallet'' then',$q$
 if (op='build' and k='inn' or op='collect' or op='fund' or op='build' and k='keep')
 and not exists(select from roads.player where pid=me and (guise->>'wins')::int>=case when op='fund' or op='build' and k='keep' then 10 else 5 end) then raise exception 'requirements';end if;
 if op<>'wallet' then$q$);
 f:=replace(f,'''contract'',exists',$q$'wins',(select coalesce((guise->>'wins')::int,0) from roads.player where pid=me),'contract',exists$q$);
 if strpos(f,'guise')=0 then raise exception 'market';end if;execute f;
 f:=pg_get_functiondef('public.roads_world(text,jsonb)'::regprocedure);
 if strpos(f,'or k<3 then')=0 then raise exception 'guild';end if;
 execute replace(f,'or k<3 then','or k<14 then');
 f:=pg_get_functiondef('public.roads_realm(text,jsonb)'::regprocedure);
 f:=replace(f,'if a=''purchase'' then',$q$
 if coalesce(k,0)<(case when a in('dispatch','delivery') then 8 when a='supply' then 5 when a in ('forge','purchase','offer','withdraw') then 1 when a in('treaty','agree','refuse') then 14 else 0 end) then raise exception 'requirements';end if;
 if a='purchase' then$q$);
 f:=replace(f,'select p.name,c.title,c.patron,c.stones','select p.name,c.title,c.patron,c.stones,c.sphere,c.rite,c.law');
 f:=replace(f,'select h.*,p.name as maker_name',$q$select h.*,exists(select from roads.saga where kind='relic' and target=h.id) as bound,p.name as maker_name$q$);
 if strpos(f,'then 8 when a')=0 then raise exception 'realm';end if;execute f;
end $patch$;

create table roads.saga(
 id bigint generated always as identity primary key, pid int references roads.citizen on delete cascade not null,
 day date default roads.today() not null, kind text not null, city int not null, val int default 0 not null,
 target int, label text, unique(pid,day,kind));
create index saga_calendar on roads.saga(kind,day,city);
create index saga_target on roads.saga(target,kind,day);
create table roads.expedition(
 id int generated always as identity primary key, day date default roads.today() not null,
 captain int references roads.citizen on delete cascade not null, boss int not null, outcome int, unique(day,captain));
create index expedition_visible on roads.expedition(day,id) where outcome is null;
alter table roads.cult add column sphere int,add column rite int,add column law int;
create table roads.memory(
 pid int references roads.citizen on delete cascade primary key, lives int not null, title text, last_life date not null, previous_frame jsonb not null);
create table roads.dynasty(
 founder int references roads.citizen on delete cascade primary key,
 spouse int references roads.citizen on delete cascade not null,
 title text not null check(length(title) between 2 and 22 and title ~ '^[a-zA-Z0-9А-Яа-яІіЇїЄєҐґ _-]+$'),
 accepted boolean not null default false, generation int not null default 1,check(founder<>spouse));
create table roads.request(
 sender int references roads.citizen on delete cascade primary key,recipient int references roads.citizen on delete cascade not null,
 want int not null,give int not null,day date default roads.today() not null,check(sender<>recipient));
create index request_inbox on roads.request(recipient,day);
do $$ declare t text;begin
 foreach t in array array['saga','expedition','memory','request','dynasty'] loop
 execute format('alter table roads.%I enable row level security',t);
 execute format('revoke all on roads.%I from public,anon,authenticated',t);
 end loop;
end $$;
-- Only the edge engine can commit a fresh character. Archive the previous life atomically.
do $patch$
declare f text:=pg_get_functiondef('public.roads_frame(uuid,bigint,jsonb)'::regprocedure);
begin
 f:=replace(f,'hero:=next_frame->''state'';', $q$
 if next_frame->'reborn'='true'::jsonb then
  if ((current_frame.frame#>>'{state,k}')::int>=200 and (next_frame#>>'{state,k}')::int=0
      and (next_frame#>>'{state,l}')::int=1) is not true then raise exception 'invalid frame';end if;
  perform pid from roads.citizen where pid=p for update;
  insert into roads.memory values(p,1,(select title from roads.cult where patron=p),roads.today(),current_frame.frame)
   on conflict(pid) do update set lives=roads.memory.lives+1,title=excluded.title,last_life=excluded.last_life,previous_frame=excluded.previous_frame;
  insert into roads.saga(pid,city,kind,label) select p,residence,'rebirth',(select title from roads.cult where patron=p) from roads.citizen where pid=p;
  update roads.dynasty set generation=generation+1 where p in(founder,spouse) and accepted;
  delete from roads.cult where patron=p;
  update roads.citizen set rev=rev+1 where pid=p;
  current_frame.frame:=null;
  next_frame:=next_frame-'reborn';
 end if;
 hero:=next_frame->'state';$q$);
 if strpos(f,'reborn')=0 then raise exception 'frame';end if;execute f;
end $patch$;

create function roads.dynasty_end() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from roads.dynasty where old.pid in(founder,spouse);
 return new;
end $$;
create trigger dynasty_end after update of mate on roads.citizen for each row when(old.mate is not null and new.mate is distinct from old.mate) execute function roads.dynasty_end();

create function public.roads_saga(op text,arg jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me int; k int; z int; w roads.citizen; d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 a text:=coalesce(arg->>'do',''); i int:=(arg->>'id')::int; j int:=(arg->>'pick')::int; h int:=(arg->>'give')::int;
 sk int:=least(100000,greatest(0,(arg->>'skip')::int)); n int; m int; t int; r int; goal int; leader int;
 border int; danger int; crowd int; league int; path int; raid roads.expedition; req roads.request;
 x jsonb:='{}'; data jsonb; msg text:=''; subject text; used text[]; flag int;
begin
 if op is null or op not in ('front','history','raid','path','divine','kin','school','league','orders') then raise exception 'profile';end if;
 select pid into strict me from roads.player where uid=auth.uid();
 if a<>'' then
  perform pid from roads.citizen where pid in(me,i) order by pid for update;
 end if;
 select * into strict w from roads.citizen where pid=me;
 select (guise->>'wins')::int into strict k from roads.player where pid=me;
 if k is null then raise exception 'profile';end if;
 z:=w.residence;
 border:=(wk-date '2020-01-01')%5;
 danger:=(d-date '2020-01-01')%3;
 league:=case when k=0 then 0 when k<5 then 1 when k<14 then 2 when k<50 then 3 when k<200 then 4 else 5 end;
 league:=coalesce((select target from roads.saga where pid=me and kind='cup' and day>=wk order by day limit 1),league);
 select peer into leader from roads.deed where kind='vote' and place=z and day>=wk-7 and day<wk and peer is not null group by peer order by count(*) desc,min(id) limit 1;
 select greatest(2,least(50,count(distinct pid)::int/3)) into goal from roads.saga where kind='relief' and day>=wk-7 and day<wk;
 select count(*) into crowd from roads.saga where day=d and kind='relief' and val=danger;
 select val into path from roads.saga where pid=me and kind='choice' order by id desc limit 1;
 if a<>'' then
  if w.rev is distinct from (arg->>'rev')::bigint or arg->>'date' is distinct from d::text then raise exception 'changed';end if;
  -- 1–4. One equal vote per citizen. No resource destruction.
  if a='march' and j in(0,1,2) then
   insert into roads.saga(pid,city,kind,val,target) values(me,z,a,j,border);
  elsif a='project' and me=leader and j in(0,1) and not exists(select from roads.saga where kind=a and city=z and day>=wk) then
   insert into roads.saga(pid,city,kind,val) values(me,z,a,j);
  elsif a='relief' and j between 0 and 2 then
   insert into roads.saga(pid,city,kind,val) values(me,z,a,j);
   if j=danger then crowd:=crowd+1;msg:='Лихо відступає. Твій внесок зараховано.';else msg:='Це не спрацювало. Завтра буде інше лихо.';end if;
  -- 5–9. Each hero joins one party per day, captain or guest can resolve.
  elsif a in('gather','enter') and j between 0 and 2 then
   if a='gather' then
    insert into roads.expedition(captain,boss) values(me,(d-date '2020-01-01'+z)%3) returning id into i;
   end if;
   select * into strict raid from roads.expedition where id=i and day=d and outcome is null for update;
   if (select count(*) from roads.saga where target=i and kind='party')>=5 then raise exception 'changed';end if;
   insert into roads.saga(pid,city,kind,val,target) values(me,z,'party',j,i);
  elsif a='finish' then
   select * into strict raid from roads.expedition where id=i and day=d and outcome is null for update;
   if not exists(select from roads.saga where pid=me and target=i and kind='party') then raise exception 'requirements';end if;
   select count(*),count(distinct val),count(*) filter(where val=raid.boss) into n,m,t from roads.saga where target=i and kind='party';
   if n<2 then raise exception 'requirements';end if;
   r:=case when m>=2 and t>0 or crowd>=goal and t>0 then 1 else 0 end;
   update roads.expedition set outcome=r where id=i;
   insert into roads.saga(pid,city,kind,val,target) select pid,city,'result',r,i from roads.saga where target=i and kind='party';
   msg:=case when r=1 then 'Перемога! Відкрито потаємний хід.' else 'Поразка. Змініть склад загону завтра.' end;
  elsif a='choice' and j between 0 and 2 and exists(select from roads.saga where pid=me and kind='result' and val=1 and day=d) then
   path:=j;
   insert into roads.saga(pid,city,kind,val) values(me,z,a,j);
  elsif a='relic' and exists(select from roads.saga where pid=me and kind='choice' and day=d)
   and not exists(select from roads.saga where pid=me and kind='relic' and day>=wk) then
   subject:=(array['Дзвін варти','Монета тіней','Корона попелу'])[path+1];
   insert into roads.artifact(maker,holder,title,part,rarity) values(me,me,subject,path,3) returning id into n;
   insert into roads.provenance(item,pid) values(n,me);
   insert into roads.saga(pid,city,kind,val,target,label) values(me,z,a,path,n,subject);
  -- 10–14. A domain grows through rites, never through purchases.
  elsif a='domain' and k>=200 and j between 0 and 4 and h between 0 and 2 and i between 0 and 2 then
   update roads.cult set sphere=j,rite=h,law=i where patron=me and sphere is null;
   if not found then raise exception 'requirements';end if;
   insert into roads.saga(pid,city,kind,val) values(me,z,a,j);
  elsif a='ritual' and exists(select from roads.faith f join roads.cult c using(patron) where f.pid=me and c.patron=i and c.rite=j) then
   insert into roads.saga(pid,city,kind,val,target) values(me,z,a,j,i);
   update roads.cult set stones=stones+1 where patron=i;
  -- 15–19. No minted currency. Named gifts require an existing spouse.
  elsif a='feast' and w.mate is not null and not exists(select from roads.saga where pid in(me,w.mate) and day>=wk and kind=a) then
   perform pg_advisory_xact_lock(110,least(me,w.mate));
   if exists(select from roads.saga where pid in(me,w.mate) and day>=wk and kind=a) then raise exception 'changed';end if;
   insert into roads.saga(pid,city,kind,target) values(me,z,a,w.mate);
  elsif a='guest' and exists(select from roads.saga e join roads.citizen c using(pid) where e.kind='feast' and e.day=d and e.pid=i and e.target=c.mate and me not in(e.pid,e.target)) then
   insert into roads.saga(pid,city,kind,target) values(me,z,a,i);
  elsif a in('house','sign','dissolve') and w.mate is not null and w.home>0 then
   perform pg_advisory_xact_lock(110,least(me,w.mate));
   if a='house' and not exists(select from roads.dynasty where me in(founder,spouse) and w.mate in(founder,spouse)) then
    insert into roads.dynasty(founder,spouse,title) values(me,w.mate,trim(arg->>'text'));
   elsif a='sign' then
    update roads.dynasty set accepted=true where founder=w.mate and spouse=me and not accepted;
    if not found then raise exception 'requirements';end if;
    insert into roads.saga(pid,city,kind,target,label) select me,z,'union',w.mate,title from roads.dynasty where founder=w.mate;
   elsif a='dissolve' then delete from roads.dynasty where me in(founder,spouse) and w.mate in(founder,spouse) and not accepted;
   else raise exception 'requirements';end if;
  elsif a='inherit' and w.mate is not null and w.home>0 and not exists(select from roads.saga where pid=me and day>=wk and kind=a) then
   update roads.artifact set holder=w.mate where holder=me and id=i and price is null returning title into subject;
   if not found then raise exception 'changed';end if;
   insert into roads.provenance(item,pid) values(i,w.mate);
   insert into roads.saga(pid,city,kind,val,target,label) values(me,z,a,i,w.mate,subject);
  elsif a='teach' and k>=1 and j between 0 and 2 and i<>me and exists(select from roads.citizen where pid=i and born>d-7) and not exists(select from roads.saga where day=d and target=i and kind=a) then
   insert into roads.saga(pid,city,kind,val,target) values(me,z,a,j,i);
  elsif a='lesson' and exists(select from roads.saga where kind='teach' and day=d and target=me and pid=i and val=j)
    and exists(select from roads.deed where pid=me and day=d and kind=(array['craft','strike','riddle'])[j+1]) then
   insert into roads.saga(pid,city,kind,val,target) values(me,z,a,j,i);
  elsif a='cup' and j between 0 and 2 then
   r:=(d-date '2020-01-01'+league)%3;
   insert into roads.saga(pid,city,kind,val,target) values(me,z,a,case when j=r then 3 when j=(r+2)%3 then 1 else 0 end,league);
  elsif a='order' and i<>me and j between 0 and 2 and h between 0 and 2 and j<>h and exists(select from roads.citizen where pid=i) then
   if w.stock[h+1]<1 then raise exception 'requirements';end if;
   delete from roads.request where sender=me and day<d;
   insert into roads.request(sender,recipient,want,give) values(me,i,j,h);
   insert into roads.saga(pid,city,kind,val,target) values(me,z,a,j,i);
  elsif a='cancel' then delete from roads.request where sender=me;
  elsif a in('accept','decline') then
   delete from roads.request where sender=i and recipient=me returning * into strict req;
   if a='accept' then
    if req.day<>d then raise exception 'changed';end if;
    update roads.citizen set stock[req.give+1]=stock[req.give+1]-1,stock[req.want+1]=stock[req.want+1]+1,rev=rev+1 where pid=i and stock[req.give+1]>0;
    if not found then raise exception 'requirements';end if;
    update roads.citizen set stock[req.want+1]=stock[req.want+1]-1,stock[req.give+1]=stock[req.give+1]+1 where pid=me and stock[req.want+1]>0;
    if not found then raise exception 'requirements';end if;
   end if;
  else raise exception 'requirements';end if;
  update roads.citizen set rev=rev+1 where pid=me returning * into w;
 end if;
 select array_agg(kind) into used from roads.saga where pid=me and day=d;
 if op='front' then
  select jsonb_build_object('leader',leader=me,'border',border,'danger',danger,'crowd',crowd,'goal',goal,
   'works',(select val from roads.saga where city=z and day>=wk and kind='project' limit 1),
   'lands',(select jsonb_agg(v) from (select (startdate-date '2020-01-01')%5 as region,
    (select case when count(*)=1 then max(city) end from (select city from roads.fronts(startdate) where score>0 order by score desc fetch first 1 row with ties) topcity) as owner
    from (select wk-7*i0 as startdate from generate_series(1,5)i0) dates)v)) into x;
  select jsonb_agg(v order by score desc,city) into data from roads.fronts(wk) v;
 elsif op='history' then
  select jsonb_agg(v) into data from (select p.name,e.kind,e.val,e.day,e.city,e.label,e.target from roads.saga e join roads.player p using(pid)
   where e.kind in('union','project','feast','rebirth','domain','relic','inherit','lesson') or e.kind='result' and e.val=1 and exists(select from roads.expedition b where b.id=e.target and b.captain=e.pid)
   order by e.id desc offset sk limit 9)v;
 elsif op='raid' then
  select target into t from roads.saga where pid=me and day=d and kind='party';
  x:=jsonb_build_object('team',t,'boss',(d-date '2020-01-01'+z)%3,'safe',crowd>=goal);
  select jsonb_agg(v) into data from (select b.id,p.name,b.boss,b.outcome,
   (select jsonb_agg(jsonb_build_object('role',e.val,'name',u.name) order by e.id) from roads.saga e join roads.player u using(pid) where e.kind='party' and e.target=b.id) as members
   from roads.expedition b join roads.player p on p.pid=b.captain where b.day=d and (b.id=t or t is null and b.outcome is null and
   (select count(*) from roads.saga where kind='party' and target=b.id)<5) order by b.id offset case when t is null then sk else 0 end limit 9)v;
 elsif op='path' then
  x:=jsonb_build_object('path',path,'previous',(select val from roads.saga where pid=me and kind='choice' and day<d order by id desc limit 1),'boss',(select b.boss from roads.expedition b join roads.saga e on e.target=b.id where e.kind='result' and e.val=1 and e.pid=me and e.day=d),
   'claimed',exists(select from roads.saga where pid=me and kind='relic' and day>=wk));
  select jsonb_agg(v) into data from (select b.id,b.title,e.day,
   (select string_agg(u.name,' → ' order by seq) from roads.provenance f join roads.player u using(pid) where f.item=b.id) as owners
   from roads.artifact b join roads.saga e on e.target=b.id and e.kind='relic' where b.holder=me order by b.id desc offset sk limit 9)v;
 elsif op='divine' then
  select jsonb_build_object('lives',(select lives from roads.memory where pid=me),
  'temple',(select to_jsonb(c) from roads.cult c where patron=me),
  'faith',(select to_jsonb(c) from roads.cult c join roads.faith f using(patron) where f.pid=me)) into x;
  select jsonb_agg(v) into data from (select c.title,c.sphere,count(distinct e.pid) as active from roads.cult c left join roads.saga e on e.target=c.patron and e.kind='ritual' and e.day>=wk
   where c.sphere is not null group by c.patron order by active desc,c.patron offset sk limit 9)v;
 elsif op='kin' then
  x:=jsonb_build_object('home',w.home,'mate',(select name from roads.player where pid=w.mate),
   'held',exists(select from roads.saga where pid in(me,w.mate) and kind='feast' and day>=wk),
   'sent',exists(select from roads.saga where pid=me and kind='inherit' and day>=wk),
   'house',(select to_jsonb(hh) from roads.dynasty hh where me in(founder,spouse) and w.mate in(founder,spouse)),
   'heirs',(select jsonb_agg(v) from (select e.label,e.day,p.name,u.name as heir from roads.saga e join roads.player p using(pid) join roads.player u on u.pid=e.target where e.kind='inherit' and me in(e.pid,e.target) order by e.id desc limit 5)v),
   'items',(select jsonb_agg(v) from (select id,title from roads.artifact where holder=me and price is null order by id desc limit 8)v));
  select jsonb_agg(v) into data from (select e.pid,e.target,p.name,u.name as mate,
   (select count(*) from roads.saga where kind='guest' and day=d and target=e.pid) as guests,
   (select string_agg(y.name,', ') from (select b.name from roads.saga g join roads.player b using(pid) where g.kind='guest' and g.day=d and g.target=e.pid order by g.id desc limit 6)y) as names
   from roads.saga e join roads.player p using(pid) join roads.citizen c using(pid) join roads.player u on u.pid=e.target where e.kind='feast' and e.day=d and c.mate=e.target order by e.id desc offset sk limit 9)v;
 elsif op='school' then
  select jsonb_build_object('task',(select jsonb_build_object('pid',pid,'name',p.name,'lesson',e.val) from roads.saga e join roads.player p using(pid) where e.target=me and e.kind='teach' and day=d limit 1),
   'pupil',(select p.name from roads.saga e join roads.player p using(pid) where e.target=me and e.kind='lesson' and day=d limit 1),
   'deeds',(select array_agg(kind) from roads.deed where pid=me and day=d)) into x;
  if k>0 then
   select jsonb_agg(v) into data from (select p.pid,p.name from roads.citizen c join roads.player p using(pid) where c.born>d-7 and p.pid<>me and not exists(select from roads.saga where target=p.pid and kind='teach' and day=d) order by c.born desc,c.pid offset sk limit 9)v;
  end if;
 elsif op='league' then
  x:=jsonb_build_object('league',league,'weak',(d-date '2020-01-01'+league)%3,'points',(select val from roads.saga where pid=me and kind='cup' and day=d));
  select jsonb_agg(v) into data from (select p.name,sum(e.val) as score from roads.saga e join roads.player p using(pid) where e.kind='cup' and e.day>=wk and target=league group by p.pid,p.name order by score desc,p.pid offset sk limit 9)v;
 elsif op='orders' then
  x:=jsonb_build_object('outgoing',(select p.name from roads.request o join roads.player p on p.pid=o.recipient where sender=me and day=d),
   'to',(select name from roads.player where pid=(arg->>'to')::int and pid<>me));
  select jsonb_agg(v) into data from (select p.name,o.* from roads.request o join roads.player p on p.pid=o.sender where recipient=me and day=d order by sender offset sk limit 9)v;
 end if;
 return jsonb_build_object('me',me,'city',z,'rev',w.rev,'date',d,'k',k,'stock',w.stock,'done',coalesce(used,'{}'),'rows',coalesce(data,'[]'),'extra',x,'note',msg);
end $$;
revoke all on function public.roads_saga(text,jsonb) from public,anon;
grant execute on function public.roads_saga(text,jsonb) to authenticated;
-- Siege points are capped per city per day. A truce majority neutralizes incoming losses.
create function roads.fronts(startday date) returns table(city int,score int,truce bool) language sql stable set search_path='' as $$
 with totals as (
 select s.city,s.day,count(*) filter(where val=0) as siege,count(*) filter(where val=1) as guard,count(*) filter(where val=2) as peace
 from roads.saga s where kind='march' and day>=startday and day<startday+7 group by s.city,s.day),
 lines as (select t.*,peace>siege+guard as calm,
 exists(select from roads.saga where kind='project' and city=t.city and day between startday and t.day and val=0) as wall,
 exists(select from roads.saga where kind='project' and city=t.city and day between startday and t.day and val=1) as camp from totals t)
 select l.city,sum(least(5,siege+guard+peace+case when wall and guard>0 or camp and siege>0 then 1 else 0 end)
 -case when not calm and guard=0 and exists(select from lines b where b.day=l.day and b.city<>l.city and b.siege>0 and not b.calm) then 1 else 0 end)::int,bool_or(calm and day=roads.today())
 from lines l group by l.city
$$;
revoke all on function roads.fronts(date) from public,anon,authenticated;
-- Quest heirlooms do not enter the silver market.
create function roads.bound_item() returns trigger language plpgsql set search_path='' as $$
begin
 if new.price is not null and exists(select from roads.saga where kind='relic' and target=new.id) then raise exception 'requirements';end if;
 return new;
end $$;
create trigger heirloom before update of price on roads.artifact for each row execute function roads.bound_item();
