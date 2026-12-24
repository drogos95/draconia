-- One server ledger. Credits, coins and campaign gear cannot be minted by these actions.
create table roads.act13(
 id bigint generated always as identity primary key, pid int not null references roads.citizen on delete cascade,
 day date not null default roads.today(), town int not null, kind text not null, who int, choice int, note text,
 unique(pid,day,kind));
create index act13_recent on roads.act13(kind,day,town);
create index act13_target on roads.act13(who,kind,day);
create index act13_person on roads.act13(pid,kind,day);
create table roads.fief13(pid int primary key references roads.citizen on delete cascade,
 lord int references roads.citizen on delete set null, accepted boolean default false,open boolean default false,
 parts int[] not null default '{0,0,0,0,0,0}',check(pid<>lord));
create table roads.child13(id int generated always as identity primary key, pid int not null references roads.citizen on delete cascade,
 parent int references roads.citizen on delete set null, title text not null check(title ~ '^[a-zA-ZА-Яа-яІіЇїЄєҐґ]{2,16}$'),
 sex int not null, talent int not null, skills int[] not null default '{0,0,0}', selected boolean default false, succeeded date);
create index child13_parent on roads.child13(pid);
create table roads.drake13(pid int primary key references roads.citizen on delete cascade,
 element int not null, nature int not null, bond int not null default 0);
create table roads.throne13(pid int primary key references roads.cult(patron) on delete cascade,
 arena boolean not null default false, fallen date, active date not null default roads.today());
create table roads.flag13(msg bigint references roads.speech on delete cascade, reporter int references roads.player(pid) on delete cascade,
 primary key(msg,reporter), stamp date default roads.today());
create table roads.copy13(pid int references roads.citizen on delete cascade, day date not null default roads.today(),
 data jsonb not null,primary key(pid,day));
do $$ declare t text;begin
 foreach t in array array['act13','fief13','child13','drake13','throne13','flag13','copy13'] loop
 execute format('alter table roads.%I enable row level security',t);
 execute format('revoke all on roads.%I from public,anon,authenticated',t);
 end loop;
end $$;
create function roads.crown13(z int,wk date) returns int language sql stable set search_path='' as $$
 select peer from roads.deed where kind='vote' and place=z and day>=wk-7 and day<wk and peer is not null
 group by peer order by count(*) desc,min(id) limit 1
$$;
create function roads.alive13(p int) returns boolean language sql stable set search_path='' as $$
 select not exists(select from roads.throne13 where pid=p and (fallen is not null or active<roads.today()-27))
$$;
revoke all on function roads.crown13(int,date),roads.alive13(int) from public,anon,authenticated;
insert into roads.throne13(pid) select patron from roads.cult;
create function roads.seat13() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into roads.throne13(pid) values(new.patron);return new;end $$;
create trigger seat13 after insert on roads.cult for each row execute function roads.seat13();
-- Day-start recovery points for the new persistent state. The ledger remains append-only.
create function roads.save13(p int) returns void language plpgsql security definer set search_path='' as $$
begin
 if exists(select from roads.copy13 where pid=p and day=roads.today()) then return;end if;
 insert into roads.copy13(pid,data) select p,jsonb_build_object(
 'citizen',to_jsonb(c),'purse',(select to_jsonb(v) from roads.purse v where pid=p),
 'keep',(select to_jsonb(v) from roads.fief13 v where pid=p),
 'children',(select jsonb_agg(v) from roads.child13 v where pid=p),
 'drake',(select to_jsonb(v) from roads.drake13 v where pid=p),
 'throne',(select to_jsonb(v) from roads.throne13 v where pid=p),
 'last',(select max(id) from roads.act13 where pid=p)) from roads.citizen c where c.pid=p on conflict do nothing;
 delete from roads.copy13 where pid=p and day<roads.today()-13;
end $$;
revoke all on function roads.save13(int) from public,anon,authenticated;

create view roads.econ13 with(security_invoker=true) as
 select p.pid,p.coins,p.jobs from roads.purse p left join roads.copy13 c on c.pid=p.pid and c.day=roads.today()
 where p.coins>100000 or p.coins-coalesce((c.data#>>'{purse,coins}')::int,p.coins)>500
 or p.jobs-coalesce((c.data#>>'{purse,jobs}')::int,p.jobs)>3;
revoke all on roads.econ13 from public,anon,authenticated;
create function public.roads_crown(op text,arg jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me int; k int; z int; w roads.citizen; d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 a text:=coalesce(arg->>'do',''); i int:=(arg->>'id')::int; j int:=(arg->>'pick')::int; title text:=trim(arg->>'text');
 sk int:=least(100000,greatest(0,(arg->>'skip')::int)); king int; chief boolean; n int; r int; b int; target int; tax int; funds int;
 keep boolean; castle roads.fief13; pet roads.drake13; throne roads.throne13; child roads.child13; god boolean;
 captive boolean; rogue boolean; qualified boolean; oath int; season int; active boolean;
 x jsonb:='{}'; items jsonb; msg text:=''; done text[]; official boolean:=coalesce(auth.jwt()->'app_metadata'->>'draconia_admin','')='true';
begin
 if op is null or op not in ('fort','court','heirs','drakes','shadow','jobs','altar','inbox') then raise exception 'profile';end if;
 select pid into strict me from roads.player where uid=auth.uid();
 if a<>'' then
  if op='heirs' and a='estate' then select mate into i from roads.citizen where pid=me;end if;
  perform pid from roads.citizen where pid in(me,i) order by pid for update;
 end if;
 select * into strict w from roads.citizen where pid=me;
 select (guise->>'wins')::int into strict k from roads.player where pid=me;
 if k is null then raise exception 'profile';end if;
 z:=w.residence;
 if a<>'' then
  if w.rev is distinct from (arg->>'rev')::bigint or arg->>'date' is distinct from d::text then raise exception 'changed';end if;
  perform roads.save13(me);
 end if;
 if op='fort' then
  keep:=k>=10 and exists(select from roads.venue where pid=me and kind='keep');
  if a<>'' then insert into roads.fief13(pid) values(me) on conflict do nothing;end if;
  select * into castle from roads.fief13 where pid=me;
  if a='build' and keep and j between 0 and 5 and castle.parts[j+1]<3 and (j<>5 or castle.parts[3]>castle.parts[6]) then
   update roads.fief13 set parts[j+1]=parts[j+1]+1 where pid=me;
  elsif a='arena' and keep and j in(0,1) then
   update roads.fief13 set open=(j=1) where pid=me;
  elsif a='pledge' and i<>me and castle.lord is null and exists(select from roads.fief13 f join roads.player p using(pid) where f.pid=i and f.open and f.lord is null and (p.guise->>'wins')::int>=10) and not exists(select from roads.fief13 where lord=me) then
   update roads.fief13 set lord=i,accepted=false where pid=me;
  elsif a in('accept','release') and keep then
   perform roads.save13(i);
   update roads.fief13 set accepted=(a='accept'),lord=case when a='accept' then me end where pid=i and lord=me;
   if not found then raise exception 'changed';end if;
  elsif a='leave' then update roads.fief13 set lord=null,accepted=false where pid=me;
  elsif a='siege' and i<>me and j in(0,1) and exists(select from roads.fief13 f join roads.player p using(pid) where f.pid=i and f.open and (p.guise->>'wins')::int>=10) and (i is distinct from castle.lord or j=1) then
   msg:='Твій голос зараховано. Замок та майно залишаються власнику.';
  elsif a<>'' then raise exception 'requirements';end if;
  select jsonb_build_object('keep',keep,'open',f.open,'parts',f.parts,'lord',(select name from roads.player where pid=f.lord),'accepted',f.accepted,
    'vassals',(select jsonb_agg(v) from (select p.pid,p.name,t.accepted from roads.fief13 t join roads.player p using(pid) where t.lord=me order by t.accepted,t.pid limit 8)v))
   into x from roads.fief13 f where pid=me;
  if x is null then x:=jsonb_build_object('keep',keep,'parts',array[0,0,0,0,0,0]);end if;
  select jsonb_agg(v) into items from (select p.name,f.pid,u.title,
    (select case when count(*)>0 then count(*) filter(where choice=0)-count(*) filter(where choice=1)-least(2,(select count(*) from roads.act13 where kind='fort.build' and pid=f.pid and day<wk)/3) end from roads.act13 where kind='fort.siege' and who=f.pid and day>=wk-7 and day<wk) as lastmargin,
    (select count(*) from roads.act13 where kind='fort.siege' and who=f.pid and choice=0 and day>=wk) as attack,
    (select count(*) from roads.act13 where kind='fort.siege' and who=f.pid and choice=1 and day>=wk)+least(2,(select sum(y) from unnest(f.parts)y)/3) as defense
   from roads.fief13 f join roads.player p using(pid) join roads.venue u using(pid)
   where f.open and u.kind='keep' and (p.guise->>'wins')::int>=10 order by f.pid=me desc,md5(d::text||f.pid::text) offset sk limit 9)v;
 elsif op='court' then
  if a<>'' then perform pg_advisory_xact_lock(130,z);end if;
  king:=roads.crown13(z,wk);
  select count(*) into n from roads.act13 where town=z and day>=wk and kind='court.revolt';
  if n>=3 then
   select who into king from roads.act13 where town=z and day>=wk and kind='court.revolt' group by who order by count(*) desc,min(id) limit 1;
  end if;
  chief:=coalesce(me=king,false);
  select coalesce(sum(case kind when 'court.due' then 1 when 'court.spend' then -2 else 0 end),0) into funds from roads.act13 where town=z and kind in ('court.due','court.spend');
  select choice into tax from roads.act13 where town=z and day>=wk and kind='court.law' order by id desc limit 1;
  if a='appoint' and chief and j in(0,1) and i<>me and exists(select from roads.citizen where pid=i and residence=z) then null;
  elsif a='law' and chief and j in(0,1) then null;
  elsif a='ally' and (chief or exists(select from roads.act13 where pid=king and town=z and who=me and kind='court.appoint' and choice=0 and day>=wk and id=(select max(id) from roads.act13 where pid=king and town=z and kind='court.appoint' and choice=0 and day>=wk))) and i between 0 and 4 and i<>z then null;
  elsif a='due' and tax=1 and w.born<=d-7 then
   update roads.purse set coins=coins-1,rev=rev+1 where pid=me and coins>=1;
   if not found then raise exception 'requirements';end if;
  elsif a='spend' and funds>=2 and j in(0,1) and not exists(select from roads.act13 where kind='court.spend' and town=z and day=d) and (chief or exists(select from roads.act13 where town=z and day>=wk and kind='court.appoint' and who=me and pid=king and choice=1 and id=(select max(id) from roads.act13 where town=z and day>=wk and kind='court.appoint' and pid=king and choice=1))) then null;
  elsif a='revolt' and i<>king and i<>me and exists(select from roads.citizen where pid=i and residence=z)
   and not exists(select from roads.act13 where kind='court.revolt' and day>=wk and pid=me) then null;
  elsif a<>'' then raise exception 'requirements';end if;
 elsif op='heirs' then
  if a='birth' and w.mate is not null and w.home>=1 and j in(0,1) and title is not null and
   (select count(*) from roads.child13 where pid=me and succeeded is null)<2 then
   select (p.guise->>'job')::int into r from roads.player p where p.pid=case when random()<0.5 then me else w.mate end;
   insert into roads.child13(pid,parent,title,sex,talent) values(me,w.mate,title,j,coalesce(r,0)%3);
  elsif a='teach' and j between 0 and 2 then
   update roads.child13 set skills[j+1]=skills[j+1]+1 where pid=me and id=i and succeeded is null and skills[j+1]<3;
   if not found then raise exception 'requirements';end if;
  elsif a='choose' and exists(select from roads.child13 where pid=me and id=i and succeeded is null and skills[1]+skills[2]+skills[3]>=3) then
   update roads.child13 set selected=(id=i) where pid=me;
  elsif a='estate' and w.mate is not null and w.mate=i and w.home>0 and exists(select from roads.dynasty where accepted and me in(founder,spouse)) then
   perform roads.save13(w.mate);
   update roads.citizen set home=home+1,rev=rev+1 where pid in(me,w.mate) and home<10;
   if not found then raise exception 'requirements';end if;
  elsif a<>'' then raise exception 'requirements';end if;
 elsif op='drakes' then
  select * into pet from roads.drake13 where pid=me;
  if a='search' and pet.pid is null then
   if random()<0.35 or (select count(*) from roads.act13 where pid=me and kind='drakes.search')>=2 then
    insert into roads.drake13(pid,element,nature) values(me,floor(random()*4),floor(random()*3));
    msg:='У гнізді блищить яйце!';
   else msg:='Сліди ведуть до іншого гнізда. Продовж пошуки завтра.';end if;
  elsif a='raise' and j between 0 and 2 and pet.bond<12 then
   update roads.drake13 set bond=least(12,bond+1+(nature=j)::int) where pid=me;
  elsif a='race' and pet.bond>=3 and j between 0 and 2 then
   j:=1+((pet.element+j+(d-date '2020-01-01'))%3);
   msg:='Політ завершено · очок '||j;
  elsif a<>'' then raise exception 'requirements';end if;
 elsif op='shadow' then
  if k<1 then raise exception 'requirements';end if;
  select exists(select from roads.deed where kind='rogue' and pid=me and day=d) into rogue;
  select exists(select from roads.warrant where pid=me and day=d and caught) and not exists(select from roads.act13 where pid=me and day=d and kind='shadow.escape') into captive;
  if a='join' and rogue and not captive and not exists(select from roads.act13 where pid=me and kind='shadow.join') then null;
  elsif a='run' and rogue and not captive and j between 0 and 2 and exists(select from roads.act13 where kind='shadow.join' and pid=me) then
   if j=(d-date '2020-01-01')%3 then update roads.warrant set caught=true where pid=me;msg:='Варта перехопила вантаж.';else
    insert into roads.saga(pid,city,kind,val) values(me,z,'smuggler',j);
    msg:='Замовник отримав вантаж. У життєписі з’явився запис.';end if;
  elsif a='escape' and captive and j between 0 and 2 then
   if j<>(d-date '2020-01-01'+1)%3 then return jsonb_build_object('retry',true,'note','Цей хід зачинено. Спробуй інший.');end if;
  elsif a<>'' then raise exception 'requirements';end if;
 elsif op='jobs' then
  if a='make' and j between 0 and 5 then
   r:=(array[2,1,0,0,1,2])[j+1]+1;
   update roads.citizen set stock[r]=stock[r]-1 where pid=me and stock[r]>0;
   if not found then raise exception 'requirements';end if;
  elsif a='master' and j between 0 and 5 and (select count(*) from roads.act13 where pid=me and kind='jobs.make' and choice=j)>=3 and
   exists(select from roads.act13 where pid<>me and kind='jobs.make' and choice=(j+1)%6 and day>d-7) and
   not exists(select from roads.act13 where pid=me and kind='jobs.master' and choice=j) then msg:='Майстерність підтверджено. Тепер твої вироби мають клеймо.';
  elsif a<>'' then raise exception 'requirements';end if;
 elsif op='altar' then
  select * into throne from roads.throne13 where pid=me;
  god:=k>=200 and throne.pid is not null;
  active:=god and roads.alive13(me);
  select exists(select from roads.act13 where pid=me and kind='altar.trial' and day>=wk) into qualified;
  if a='open' and active and j in(0,1) and (j=1 or not exists(select from roads.act13 where kind='altar.strike' and who=me and day>=wk)) then update roads.throne13 set arena=(j=1),active=d where pid=me;
  elsif a='miracle' and active and j between 0 and 2 and not exists(select from roads.act13 where kind='altar.miracle' and pid=me and day>=wk) then
   update roads.throne13 set active=d where pid=me;
   update roads.cult set stones=stones+1 where patron=me;
  elsif a='trial' and k<200 and j between 0 and 2 and j=(d-date '2020-01-01')%3 then
   msg:='Здобуто священну реліквію на цей тиждень.';
  elsif a='trial' and k<200 and j between 0 and 2 then
   return jsonb_build_object('retry',true,'note','Не той знак. Спробуй ще.');
  elsif a='strike' and k<200 and qualified and i<>me and j between 0 and 2 and not exists(select from roads.act13 where pid=me and day>=wk and kind='altar.strike') then
   perform roads.save13(i);
   perform pid from roads.throne13 where pid=i and arena and roads.alive13(i) for update;
   if not found then raise exception 'changed';end if;
   select count(distinct pid),count(distinct choice) into n,r from roads.act13 where kind='altar.strike' and who=i and day>=wk;
   if n>=6 and (r=3 or r=2 and not exists(select from roads.act13 where kind='altar.strike' and who=i and day>=wk and choice=j)) then
    update roads.throne13 set fallen=d,arena=false where pid=i;
    insert into roads.saga(pid,city,kind,target,label) select me,z,'fall',i,p.name from roads.player p where p.pid=i;
    msg:='Бога повалено! Його ім’я залишилося в літописі.';
   end if;
  elsif a='return' and god and not active and (throne.fallen is null or throne.fallen<=d-7) then
   update roads.throne13 set fallen=null,active=d,arena=false where pid=me;
  elsif a<>'' then raise exception 'requirements';end if;
 elsif op='inbox' then
  if a='read' then null;
  elsif a in('remove','dismiss') and official then
   perform 1 from roads.flag13 f where f.msg=i;
   if not found then raise exception 'changed';end if;
   if a='remove' then delete from roads.speech where id=i;else delete from roads.flag13 where roads.flag13.msg=i;end if;
  elsif a<>'' then raise exception 'requirements';end if;
 end if;
 if a<>'' then
  if a not in('read','remove','dismiss','release','leave','accept') then
   insert into roads.act13(pid,town,kind,who,choice,note) values(me,z,op||'.'||a,i,j,case when a='birth' then title end);
  end if;
  update roads.citizen set rev=rev+1 where pid=me returning * into w;
 end if;
 select array_agg(kind) into done from roads.act13 where pid=me and day=d;
 if op='court' then
  if a in ('due','spend') then funds:=funds+case when a='due' then 1 else -2 end;end if;
  if a='law' then tax:=j;end if;
  if a='revolt' then
   n:=n+1;
   if n>=3 then select who into king from roads.act13 where town=z and day>=wk and kind='court.revolt' group by who order by count(*) desc,min(id) limit 1;chief:=me=king;end if;
  end if;
  select jsonb_build_object('spent',exists(select from roads.act13 where town=z and day=d and kind='court.spend'),'king',(select name from roads.player where pid=king),'chief',chief,'tax',coalesce(tax,0),'funds',funds,
   'rebels',n,'voted',exists(select from roads.act13 where pid=me and day>=wk and kind='court.revolt'),
   'pay',w.born<=d-7 and exists(select from roads.purse where pid=me and coins>0),
   'posts',(select jsonb_agg(v) from (select distinct on(e.choice) e.choice,p.name,p.pid from roads.act13 e join roads.player p on p.pid=e.who where e.kind='court.appoint' and e.pid=king and e.day>=wk and town=z order by e.choice,e.id desc)v),
   'allies',array(select distinct u.who from roads.act13 u join roads.act13 h on h.town=u.who and h.who=z where u.town=z and u.kind='court.ally' and h.kind=u.kind and h.day>=wk and u.day>=wk),
   'ledger',(select jsonb_agg(v) from (select day,kind,choice,count(*) as total from roads.act13 where town=z and kind in('court.due','court.spend') group by day,kind,choice order by day desc limit 10)v)) into x;
  select jsonb_agg(v) into items from (select p.name,p.pid from roads.citizen c join roads.player p using(pid) where residence=z and p.pid<>me and p.pid is distinct from king order by md5(d::text||p.pid::text) offset sk limit 9)v;
 elsif op='heirs' then
  select jsonb_build_object('mate',w.mate,'home',w.home,'family',(select jsonb_build_object('title',h.title,'gen',h.generation,'crest',(select to_jsonb(bx) from roads.arms bx where pid=h.founder)) from roads.dynasty h where accepted and me in(founder,spouse))) into x;
  select jsonb_agg(v) into items from (select * from roads.child13 where pid=me and succeeded is null order by id)v;
 elsif op='drakes' then
  x:=jsonb_build_object('pet',(select to_jsonb(v) from roads.drake13 v where pid=me),'tries',(select count(*) from roads.act13 where pid=me and kind='drakes.search'));
  select jsonb_agg(v) into items from (select p.name,sum(e.choice) as score from roads.act13 e join roads.player p using(pid) where e.kind='drakes.race' and day>=wk group by p.pid,p.name order by score desc,p.pid offset sk limit 9)v;
 elsif op='shadow' then
  x:=jsonb_build_object('member',exists(select from roads.act13 where pid=me and kind='shadow.join'),'rogue',rogue,
   'caught',exists(select from roads.warrant where pid=me and day=d and caught) and not exists(select from roads.act13 where pid=me and day=d and kind='shadow.escape'),
   'road',(d-date '2020-01-01')%3);
 elsif op='jobs' then
  x:=jsonb_build_object('stamp',(select choice from roads.act13 where pid=me and day=d and kind='jobs.make'));
  select jsonb_agg(jsonb_build_object('job',g,'xp',(select count(*) from roads.act13 where kind='jobs.make' and pid=me and choice=g),
    'master',exists(select from roads.act13 where kind='jobs.master' and pid=me and choice=g),
    'partner',exists(select from roads.act13 where pid<>me and kind='jobs.make' and choice=(g+1)%6 and day>d-7)) order by g) into items from generate_series(0,5)g;
 elsif op='altar' then
  select * into throne from roads.throne13 where pid=me;
  x:=jsonb_build_object('foretold',exists(select from roads.act13 where kind='altar.miracle' and pid=me and day>=wk),'god',god,'active',god and roads.alive13(me),'arena',throne.arena,
    'return',god and (throne.fallen is null or throne.fallen<=d-7),'qualified',exists(select from roads.act13 where pid=me and kind='altar.trial' and day>=wk),
    'fought',exists(select from roads.act13 where pid=me and kind='altar.strike' and day>=wk),'sign',(d-date '2020-01-01')%3,
    'prophecy',(select case when count(*)=1 then max(choice) end from (select choice from roads.act13 where kind='altar.miracle' and day>=wk group by choice order by count(*) desc fetch first 1 row with ties) leaders));
  select jsonb_agg(v) into items from (select p.pid,p.name,c.title,
    array(select choice from roads.act13 where kind='altar.strike' and who=p.pid and day>=wk) as party
   from roads.throne13 th join roads.player p using(pid) join roads.cult c on c.patron=th.pid where th.arena and roads.alive13(th.pid) order by th.pid offset sk limit 9)v;
 elsif op='inbox' then
  if a='read' then
   insert into roads.act13(pid,town,kind,who) values(me,z,'inbox.read',(select coalesce(max(id),0) from roads.act13))
   on conflict(pid,day,kind) do update set who=excluded.who;
  end if;
  x:=jsonb_build_object('backups',(select count(*) from roads.copy13 where pid=me),
   'alert',case when official then (select count(*) from roads.econ13) end,
   'flags',case when official then (select jsonb_agg(v) from (select b.id,b.body,count(*) as reports from roads.flag13 f join roads.speech b on b.id=f.msg group by b.id,b.body order by reports desc limit 8)v) end);
  select jsonb_agg(v) into items from (select e.kind,e.choice,e.day,p.name,e.id>coalesce((select max(who) from roads.act13 where pid=me and kind='inbox.read'),0) as fresh
   from roads.act13 e join roads.player p using(pid) where e.day>d-14 and ((e.who=me and e.kind in('fort.pledge','fort.siege','court.appoint','altar.strike')) or e.town=z and e.kind in('court.law','court.spend','court.ally')) order by e.id desc offset sk limit 9)v;
 end if;
 return jsonb_build_object('rev',w.rev,'date',d,'me',me,'k',k,'city',z,'stock',w.stock,'extra',x,'rows',coalesce(items,'[]'),'done',coalesce(done,'{}'),'note',msg);
end $$;
revoke all on function public.roads_crown(text,jsonb) from public,anon;
grant execute on function public.roads_crown(text,jsonb) to authenticated;

-- Reports refer to visible public messages only. Reports never automatically ban another player.
do $patch$
declare f text:=pg_get_functiondef('roads.discuss(text,jsonb)'::regprocedure);
begin
 f:=replace(f,$q$if op='post' then$q$,$q$if op='report' then
   insert into roads.flag13(msg,reporter) select id,me from roads.speech where id=(arg->>'id')::bigint and channel=ch and author<>me on conflict do nothing;
   return '[]'::jsonb;
  elsif op='post' then$q$);
 if strpos(f,'flag13')=0 then raise exception 'chat';end if;
 execute f;
 f:=pg_get_functiondef('public.roads_realm(text,jsonb)'::regprocedure);
 f:=replace(f,$q$elsif a='bless' and elder and k>=200 then$q$,$q$elsif a='bless' and elder and k>=200 and roads.alive13(me) then
   update roads.throne13 set active=d where pid=me;$q$);
 f:=replace(f,$q$'elder',elder,$q$,$q$'elder',elder,'fallen',not roads.alive13(me),$q$);
 if strpos(f,'active=d')=0 then raise exception 'bless';end if;execute f;
 f:=pg_get_functiondef('public.roads_saga(text,jsonb)'::regprocedure);
 f:=replace(f,$q$kind in('union','project'$q$,$q$kind in('fall','union','project'$q$);
 f:=replace(f,$q$a='domain' and k>=200$q$,$q$a='domain' and k>=200 and roads.alive13(me)$q$);
 if strpos(f,'''fall''')=0 then raise exception 'history';end if;execute f;
end $patch$;

-- The service creates a fresh frame. An heir gets identity only and no campaign assets.
do $patch$
declare f text:=pg_get_functiondef('public.roads_frame(uuid,bigint,jsonb)'::regprocedure);
begin
 f:=replace(f,'hero:=next_frame->''state'';', $q$
 if next_frame ? 'heir13' then
  if current_frame.frame is not null or not exists(select from roads.memory where pid=p and last_life=roads.today()) then raise exception 'invalid frame';end if;
  update roads.child13 set succeeded=roads.today(),selected=false where pid=p and selected and succeeded is null and id=(next_frame->>'heir13')::int;
  if not found then raise exception 'stale';end if;
  select jsonb_set(jsonb_set(next_frame-'heir13','{state}',(next_frame->'state')||jsonb_build_object('name70',title,'sex70',sex,'c',talent)),
   '{look}',(next_frame->'look')||jsonb_build_object('sex',sex,'job',talent)) into next_frame from roads.child13 where pid=p and id=(next_frame->>'heir13')::int;
 end if;
 hero:=next_frame->'state';$q$);
 if strpos(f,'heir13')=0 then raise exception 'heir';end if;execute f;
end $patch$;

-- Civic works last one day. Neither award stacks with other protections.
alter function roads.banner120(int,date) rename to banner_before13;
create function roads.banner120(z int,wk date) returns boolean language sql stable set search_path='' as $$
 select roads.banner_before13(z,wk) or exists(
  select from roads.act13 e where e.kind='court.spend' and e.day=roads.today() and e.choice=0 and
   (e.town=z or exists(select from roads.act13 t join roads.act13 u on t.town=u.who and u.town=t.who
    where t.kind='court.ally' and u.kind=t.kind and t.day>=wk and u.day>=wk and t.town=z and t.who=e.town)))
$$;
revoke all on function roads.banner120(int,date),roads.banner_before13(int,date) from public,anon,authenticated;
-- Prophecies are advisory. A temple cannot add votes. One shared miracle on the first draw.
create or replace function roads.epoch120(startday date) returns int language sql stable set search_path='' as $$
 with scores as (select side,count(*) n from roads.age_vote where week=startday-7 group by side),
 top as (select side from scores where n=(select max(n) from scores)),
 visions as (select choice,count(distinct pid) n from roads.act13 where kind='altar.miracle' and day>=startday-7 and day<startday and choice in(select side from top) group by choice),
 best as (select choice from visions where n=(select max(n) from visions))
 select case when count(*)=1 then min(side) when (select count(*) from best)=1 then (select min(choice) from best) else 3 end from top
$$;
-- Only use the tie rule on epochs following this release.
do $patch$
declare f text:=pg_get_functiondef('public.roads_realm(text,jsonb)'::regprocedure);
begin
 f:=replace(f,'when roads.decision(z)=1 then 0.10','when roads.decision(z)=1 or exists(select from roads.act13 where town=z and day=d and kind=''court.spend'' and choice=1) then 0.10');
 if strpos(f,'court.spend')=0 then raise exception 'craft';end if;execute f;
 f:=pg_get_functiondef('public.roads_age(text,jsonb)'::regprocedure);
 f:=replace(f,'kind in(''horseshoes'',''inherit''','kind in(''smuggler'',''horseshoes'',''inherit''');
 f:=replace(f,'''services'',array(','''masters'',array(select choice from roads.act13 where pid=person and kind=''jobs.master'' order by choice),''services'',array(');
 if strpos(f,'masters')=0 then raise exception 'life';end if;execute f;
end $patch$;
