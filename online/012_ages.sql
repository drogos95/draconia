-- One weekly ballot per person, no currency or equipment rewards.
create table roads.age_vote(
 week date not null, pid int references roads.citizen on delete cascade,
 side int not null check(side between 0 and 2), primary key(week,pid));
create table roads.confidant(
 pid int references roads.citizen on delete cascade, npc int check(npc between 0 and 2),
 trust int not null default 0 check(trust between -3 and 3), last_choice int, visits int default 0,
 primary key(pid,npc));
create table roads.arms(
 pid int primary key references roads.citizen on delete cascade, tint int check(tint between 0 and 4), sigil int check(sigil between 0 and 4));
alter table roads.age_vote enable row level security;
alter table roads.confidant enable row level security;
alter table roads.arms enable row level security;
revoke all on roads.age_vote,roads.confidant,roads.arms from public,anon,authenticated;
create index saga_week120 on roads.saga(kind,day,target,city);
create index saga_life120 on roads.saga(pid,kind,day desc);
create function roads.epoch120(startday date) returns int language sql stable set search_path='' as $$
 with scores as (select side,count(*) n from roads.age_vote where week=startday-7 group by side)
 select case when count(*)=1 then min(side) else 3 end from scores where n=(select max(n) from scores)
$$;
create function roads.demand120(z int,g int) returns int language sql stable set search_path='' as $$
 select case when
 (select count(*) from roads.freight where dest=z and good=g)
 +(select count(*) from roads.deed where day=roads.today() and place=z and kind='delivery' and n=g)>=3 then 0
 when (g=0 and get_byte(decode(md5(roads.today()::text||'/'||z::text),'hex'),0)%4=0)
 or (g=2 and exists(select from roads.saga where day=roads.today() and kind='march' and val=0 and city=z))
 or g=(array[0,2,1,-1])[1+roads.epoch120(date_trunc('week',roads.today()::timestamp)::date)]
 then 1 else 0 end
$$;
revoke all on function roads.epoch120(date),roads.demand120(int,int) from public,anon,authenticated;
-- Keep existing caps and deductions. A shipment still pays only 1 or 2.
alter function roads.quote(int,int) rename to base_quote120;
create function roads.quote(z int,g int) returns int language sql stable set search_path='' as $$
 select least(7,roads.base_quote120(z,g)+roads.demand120(z,g))
$$;
revoke all on function roads.quote(int,int),roads.base_quote120(int,int) from public,anon,authenticated;
-- A victorious city's stores protect a party led by a resident. They never affect PvP.
create function roads.banner120(z int,wk date) returns boolean language sql stable set search_path='' as $$
 select count(*)=1 and min(city)=z from
 (select city from roads.fronts(wk-7) where score>0 order by score desc fetch first 1 row with ties) v
$$;
revoke all on function roads.banner120(int,date) from public,anon,authenticated;
do $patch$
declare f text:=pg_get_functiondef('public.roads_saga(text,jsonb)'::regprocedure);
begin
 f:=replace(f,'or crowd>=goal and t>0','or (crowd>=goal or roads.banner120((select city from roads.saga where target=i and kind=''party'' and pid=raid.captain),wk)) and t>0');
 f:=replace(f,'select b.id,p.name,b.boss,b.outcome,','select b.id,p.name,b.boss,b.outcome,roads.banner120((select city from roads.saga where kind=''party'' and target=b.id and pid=b.captain),wk) as protected,');
 if strpos(f,'as protected')=0 or strpos(f,'pid=raid.captain')=0 then raise exception 'party';end if;
 execute f;
 f:=pg_get_functiondef('public.roads_realm(text,jsonb)'::regprocedure);
 f:=replace(f,'''city'',c,''goods''','''city'',c,''demand'',array[roads.demand120(c,0),roads.demand120(c,1),roads.demand120(c,2)],''goods''');
 if strpos(f,'demand120')=0 then raise exception 'routes';end if;
 execute f;
end $patch$;
create function public.roads_age(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me int; k int; z int; w roads.citizen; d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 a text:=coalesce(arg->>'do',''); i int:=(arg->>'id')::int; j int:=(arg->>'pick')::int;
 person int; stage int; mood int; wanted boolean; trusted boolean; era int; done text[];
 x jsonb:='{}'; items jsonb; note text:=''; old int;
begin
 if op is null or op not in('ages','lands','folk','life','pantry') then raise exception 'profile';end if;
 select pid into strict me from roads.player where uid=auth.uid();
 if a<>'' then perform pid from roads.citizen where pid=me for update;end if;
 select * into strict w from roads.citizen where pid=me;
 select (guise->>'wins')::int into strict k from roads.player where pid=me;
 if k is null then raise exception 'profile';end if;
 z:=w.residence; era:=roads.epoch120(wk);
 select exists(select from roads.warrant where pid=me and day=d and not caught) into wanted;
 select exists(select from roads.deed where pid=me and day>d-7 and kind in('aid','mentor','escort','arrest','repair','strike')) into trusted;
 if a<>'' then
  if w.rev is distinct from (arg->>'rev')::bigint or arg->>'date' is distinct from d::text then raise exception 'changed';end if;
  if op='ages' and a='vote' and j between 0 and 2 then
   insert into roads.age_vote values(wk,me,j);
   note:='Твій вибір записано до понеділка.';
  elsif op='folk' and a='talk' and i between 0 and 2 and j between 0 and 3 then
   select trust into old from roads.confidant where pid=me and npc=i;
   if j=3 and coalesce(old,0)>=0 then raise exception 'requirements';end if;
   mood:=case when j=3 then -old when j=i then 1 when j=(i+1)%3 then -1 else 0 end;
   insert into roads.saga(pid,city,kind,val,target) values(me,z,'talk',j,i);
   insert into roads.confidant(pid,npc,trust,last_choice,visits) values(me,i,mood,j,1)
    on conflict(pid,npc) do update set trust=greatest(-3,least(3,roads.confidant.trust+mood)),last_choice=j,visits=roads.confidant.visits+1;
   note:=case when j=3 then 'Образу залагоджено.' when mood>0 then 'Тепер тобі більше довіряють.' when mood<0 then 'Твою відповідь запам’ятають.' else 'Залишилися при своєму.' end;
  elsif op='folk' and a='service' and i between 0 and 2 and not wanted and
    (trusted or exists(select from roads.confidant where pid=me and npc=i and trust>=2)) and
    exists(select from roads.deed where pid=me and day=d and kind=(array['craft','strike','riddle'])[i+1]) then
   insert into roads.saga(pid,city,kind,val) values(me,z,'service',i);
   note:='У твоєму життєписі з’явилася відзнака служби.';
  elsif op='life' and a='arms' and i between 0 and 4 and j between 0 and 4 then
   insert into roads.arms values(me,i,j) on conflict(pid) do update set tint=i,sigil=j;
  elsif op='lands' and a='explore' and i between 0 and 3 and j in(0,1) and k>=(array[0,3,14,200])[i+1] then
   select count(*) into stage from roads.saga where pid=me and kind='land' and target=i;
   if stage>=3 or stage is distinct from (arg->>'stage')::int then raise exception 'changed';end if;
   insert into roads.saga(pid,city,kind,val,target) values(me,z,'land',j,i);
   note:=case when stage=2 then 'Подорож завершено. Відзнаку додано до герба.' else 'Далі рушиш завтра. Вибір збережено.' end;
  else raise exception 'requirements';end if;
  update roads.citizen set rev=rev+1 where pid=me returning * into w;
 end if;
 select array_agg(kind) into done from roads.saga where pid=me and day=d;
 if op='ages' then
  select jsonb_build_object('vote',(select side from roads.age_vote where week=wk and pid=me),
    'tally',array(select count(t.pid) from generate_series(0,2) v left join roads.age_vote t on t.week=wk and t.side=v group by v order by v)
   ) into x;
  select jsonb_agg(v order by startday desc) into items from (
   select t.week+7 as startday,roads.epoch120(t.week+7) as result,count(*) as voters
   from roads.age_vote t where t.week<wk group by t.week order by t.week desc limit 8)v;
 elsif op='folk' then
  select jsonb_build_object('wanted',wanted,'trusted',trusted,'tasks',(select array_agg(kind) from roads.deed where pid=me and day=d),
   'last',(select target from roads.saga where pid=me and day=d and kind='talk')) into x;
  select jsonb_agg(jsonb_build_object('npc',b,'trust',coalesce(c.trust,0),'visits',coalesce(c.visits,0),'answer',c.last_choice) order by b)
   into items from generate_series(0,2)b left join roads.confidant c on c.pid=me and c.npc=b;
 elsif op='lands' then
  select jsonb_agg(jsonb_build_object('zone',b,'steps',array(select val from roads.saga where pid=me and kind='land' and target=b order by day)) order by b)
   into items from generate_series(0,3)b where k>=(array[0,3,14,200])[b+1];
 elsif op='pantry' then
  if k<5 or not exists(select from roads.venue where pid=me and kind='inn') then raise exception 'requirements';end if;
  select jsonb_build_object('wait',coalesce((select max(day)+3-d from roads.deed where pid=me and kind='supply' and day>d-3),0),
   'coins',coalesce((select coins from roads.purse where pid=me),0)) into x;
  select jsonb_agg(v) into items from (select l.id,p.name,l.price from roads.lot l join roads.player p on p.pid=l.seller join roads.citizen c on c.pid=l.seller
   where l.good=0 and l.seller<>me order by (c.born>d-7) desc,l.price,l.id limit 8)v;
 elsif op='life' then
  person:=coalesce((arg->>'who')::int,me);
  select jsonb_build_object('name',p.name,'self',p.pid=me,'born',c.born,'wins',(p.guise->>'wins')::int,
    'arms',(select to_jsonb(b) from roads.arms b where b.pid=person),
    'house',(select jsonb_build_object('name',h.title,'generation',h.generation,'partner',u.name) from roads.dynasty h join roads.player u on u.pid=c.mate where person in(h.founder,h.spouse) and h.accepted),
    'first',(select min(day) from roads.deed where pid=person and kind='dragon'),
    'lives',coalesce((select lives from roads.memory where pid=person),0),
    'lands',array(select target from roads.saga where pid=person and kind='land' group by target having count(*)=3 order by target),
    'services',array(select distinct val from roads.saga where pid=person and kind='service' order by val),
    'friend',array(select npc from roads.confidant where pid=person and trust>=2 order by npc),
    'deeds',(select jsonb_object_agg(kind,n) from (select kind,count(*) as n from roads.deed where pid=person and kind in('dragon','mentor','craft','strike','arrest','delivery','aid','rogue') group by kind)v)
    ) into strict x from roads.player p join roads.citizen c using(pid) where p.pid=person;
  select jsonb_agg(v) into items from (select day,kind,val,target,label from roads.saga where pid=person and kind in('horseshoes','inherit','union','rebirth','service','relic','domain','feast') order by id desc limit 8)v;
 end if;
 return jsonb_build_object('me',me,'k',k,'rev',w.rev,'date',d,'city',z,'stock',w.stock,'era',era,'done',coalesce(done,'{}'),'rows',coalesce(items,'[]'),'extra',x,'note',note);
end $$;
revoke all on function public.roads_age(text,jsonb) from public,anon;
grant execute on function public.roads_age(text,jsonb) to authenticated;
do $patch$
declare f text:=pg_get_functiondef('public.roads_world(text,jsonb)'::regprocedure);
begin
 f:=replace(f,$q$elsif op='market' then$q$,$q$elsif op='market' then
  extra:=jsonb_build_object('smithOrder',exists(select from roads.saga where kind='march' and val=0 and day=d and city=z),
    'bakery',k>=5 and exists(select from roads.venue where pid=me and kind='inn'),
    'demand',array[roads.demand120(z,0),roads.demand120(z,1),roads.demand120(z,2)]);$q$);
 f:=replace(f,$q$if choice is null or choice<>(d-date '2020-01-01'+z)%3 then raise exception 'changed';end if;$q$,
 $q$if choice=2 and arg->>'commission'='smith' and exists(select from roads.saga where kind='march' and val=0 and day=d and city=z) then
    insert into roads.saga(pid,city,kind) values(me,z,'horseshoes');
   elsif choice is null or choice<>(d-date '2020-01-01'+z)%3 then raise exception 'changed';end if;$q$);
 if strpos(f,'horseshoes')=0 or strpos(f,'bakery')=0 then raise exception 'market';end if;
 execute f;
end $patch$;
