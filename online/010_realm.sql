-- 0.91: quoted deliveries. A caravan consumes one real item and settles only once.
create table roads.freight(
 pid int primary key references roads.citizen on delete cascade,
 dest int not null check(dest between 0 and 4), good int not null check(good between 0 and 2),
 price int not null check(price between 2 and 7), arrival timestamptz not null);
create index freight_supply on roads.freight(dest,good);
create index deed_flow on roads.deed(place,day,n) where kind in ('delivery','supply','aid');
create function roads.decision(z int) returns int language sql stable set search_path='' as $$
 select n from roads.deed where place=z and day=roads.today()-1 and kind='rescue' group by n order by count(*) desc,n limit 1
$$;
revoke all on function roads.decision(int) from public,anon,authenticated;
create function roads.quote(z int,g int) returns int language sql stable set search_path='' as $$
 select least(7,greatest(2,5+case when roads.decision(z)=0 then 1 else 0 end
 -case when g=(array[0,1,0,2,1])[z+1] then 2 else 0 end
 +case when g=(roads.today()-date '2020-01-01'+z)%3 then 1 else 0 end
 +least(2,(select count(*)::int from roads.deed where day=roads.today() and place=z and kind in ('aid','supply') and n=g))
 -least(3,(select count(*)::int from roads.freight where dest=z and good=g)
 +(select count(*)::int from roads.deed where day=roads.today() and place=z and kind='delivery' and n=g))))
$$;
-- 0.92: consent of both chiefs, no asset destruction.
create table roads.treaty(
 id int generated always as identity primary key, a int not null references roads.household on delete cascade,
 b int not null references roads.household on delete cascade, week date not null, mode int not null check(mode in(0,1)),
 zone int not null check(zone between 0 and 4), agreed boolean not null default false, check(a<>b));
create unique index treaty_pair on roads.treaty(week,least(a,b),greatest(a,b));
create table roads.sortie(
 treaty int references roads.treaty on delete cascade, pid int references roads.citizen on delete cascade,
 side int not null, day date not null, primary key(pid,day));
create index sortie_scores on roads.sortie(treaty,side);
-- 0.93: outlaw play is voluntary. No player balance is taken.
create table roads.warrant(pid int primary key references roads.citizen on delete cascade, day date not null, caught boolean not null default false);
-- 0.94
create table roads.artifact(
 id int generated always as identity primary key, maker int references roads.citizen on delete set null,
 holder int references roads.citizen on delete cascade, title text not null check(length(title) between 2 and 24 and title ~ '^[a-zA-Z0-9А-Яа-яІіЇїЄєҐґ _-]+$'),
 part int not null check(part between 0 and 2), rarity int not null check(rarity between 1 and 3), price int check(price between 3 and 30));
create index artisan_stock on roads.artifact(holder,id);
create index artisan_bazaar on roads.artifact(id) where price is not null;
create table roads.provenance(item int references roads.artifact on delete cascade, pid int references roads.citizen on delete set null,
 seq bigint generated always as identity primary key, day date not null default roads.today());
create index item_owners on roads.provenance(item,seq);
-- 0.95 and pantheon
create table roads.cult(
 patron int primary key references roads.citizen on delete cascade, title text not null check(length(title) between 2 and 22 and title ~ '^[a-zA-Z0-9А-Яа-яІіЇїЄєҐґ _-]+$'),
 stones int not null default 0, blessing date);
create unique index cult_name on roads.cult(lower(title));
create table roads.faith(
 pid int primary key references roads.citizen on delete cascade, patron int not null references roads.cult on delete cascade,
 since_day date not null default roads.today(), check(pid<>patron));
create index followers on roads.faith(patron);
create unique index realm_daily on roads.deed(pid,day,kind) where kind in
 ('dispatch','supply','rogue','arrest','escort','forge','rescue','shrine','bless','vow','explore','expedition','treaty','token');
create index cult_week on roads.deed(day,peer) where kind='shrine';
create index reputation_log on roads.deed(pid,kind,day);
-- 0.97: prior-day checkpoints, never imported from the browser.
create table roads.checkpoint(pid int references roads.campaign on delete cascade, day date not null, rev bigint not null,
 frame jsonb not null, primary key(pid,day));
create function roads.archive_day() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (old.changed at time zone 'Europe/Kyiv')::date<roads.today() then
  insert into roads.checkpoint values(old.pid,(old.changed at time zone 'Europe/Kyiv')::date,old.rev,old.frame) on conflict do nothing;
  delete from roads.checkpoint where pid=old.pid and day not in (select day from roads.checkpoint where pid=old.pid order by day desc limit 7);
 end if;
 return new;
end $$;
create trigger prior_day after update on roads.campaign for each row execute function roads.archive_day();
do $$
declare tab text;
begin
 foreach tab in array array['freight','treaty','sortie','warrant','artifact','provenance','cult','faith','checkpoint'] loop
  execute format('alter table roads.%I enable row level security',tab);
  execute format('revoke all on roads.%I from public,anon,authenticated',tab);
 end loop;
end $$;
revoke all on function roads.quote(int,int),roads.archive_day() from public,anon,authenticated;
-- Owner dashboard. No raw saves, identifiers or credentials are sent to clients.
create view roads.dashboard with (security_invoker=true) as select roads.today() as day,
 (select count(*) from roads.citizen) as heroes,(select count(*) from roads.citizen where born>roads.today()-7) as rookies,
 (select count(distinct pid) from roads.deed where day=roads.today()) as active,
 (select sum(coins) from roads.purse) as silver,(select count(*) from roads.lot) as goods,
 (select count(*) from roads.checkpoint) as backups,(select count(*) from roads.cult) as temples,
 (select count(*) from roads.freight where arrival<now()) as waiting;
revoke all on roads.dashboard from public,anon,authenticated;
create function public.roads_realm(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me int; w roads.citizen; d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 a text:=coalesce(arg->>'do',''); i int:=(arg->>'id')::int; j int:=(arg->>'pick')::int; txt text:=trim(arg->>'text');
 sk int:=greatest(0,least(100000,coalesce((arg->>'skip')::int,0))); k int; z int; n int; m int; q int; other int;
 deal roads.treaty; relic roads.artifact; cargo roads.freight; patron_id int; is_chief boolean; elder boolean;
 result jsonb:='{}'; items jsonb:='[]'; msg text:=''; tasks text[]; event int; badge int;
begin
 select p.pid,(p.guise->>'wins')::int into me,k from roads.player p where p.uid=auth.uid();
 if me is null or op is null or op not in ('routes','pact','honor','smith','event','gods','admin') then raise exception 'profile';end if;
 if op='admin' then
  if coalesce(auth.jwt()->'app_metadata'->>'draconia_admin','')<>'true' then raise exception 'profile';end if;
  return (select to_jsonb(s) from roads.dashboard s);
 end if;
 if a<>'' then
  if a='purchase' then select holder into other from roads.artifact where id=i;end if;
  perform pid from roads.citizen where pid in(me,other) order by pid for update;
 end if;
 select * into strict w from roads.citizen where pid=me;
 z:=w.residence;
 event:=get_byte(decode(md5(d::text||'/'||z::text),'hex'),0)%4;
 select exists(select from roads.household where id=w.guild and roads.household.chief=me) into is_chief;
 select exists(select from roads.cult where patron=me) into elder;
 select patron into patron_id from roads.faith where pid=me;
 if a<>'' then
  if w.rev is distinct from (arg->>'rev')::bigint or arg->>'date' is distinct from d::text then raise exception 'changed';end if;
  insert into roads.purse(pid) values(me) on conflict do nothing;
  if a='dispatch' and i between 0 and 4 and i<>z and j between 0 and 2 then
   perform pg_advisory_xact_lock(901,i*3+j);
   q:=roads.quote(i,j);
   if q is distinct from (arg->>'price')::int then raise exception 'changed';end if;
   update roads.citizen set stock[j+1]=stock[j+1]-1 where pid=me and stock[j+1]>0;
   if not found then raise exception 'requirements';end if;
   insert into roads.freight values(me,i,j,q,now()+interval '10 minutes');
   insert into roads.deed(pid,kind,n,place) values(me,a,j,i);
  elsif a='delivery' then
   delete from roads.freight where pid=me and arrival<=now() returning * into cargo;
   if not found then raise exception 'changed';end if;
   update roads.purse set coins=coins+case when cargo.price=7 then 2 else 1 end,rev=rev+1 where pid=me;
   insert into roads.deed(pid,kind,n,place) values(me,a,cargo.good,cargo.dest);
  elsif a='supply' and not exists(select from roads.deed where pid=me and kind='supply' and day>d-3) and exists(select from roads.venue where pid=me and kind='inn') then
   update roads.citizen set stock[1]=stock[1]-1 where pid=me and stock[1]>0;
   if not found then raise exception 'requirements';end if;
   update roads.venue set earned=earned+4 where pid=me and kind='inn' returning zone into n;
   insert into roads.deed(pid,kind,n,place) values(me,a,0,n);
  elsif a='treaty' and is_chief and i<>w.guild and j in(0,1) then
   perform id from roads.household where id in(w.guild,i) order by id for update;
   if not exists(select from roads.household where id=i and stones>=3)
    or not exists(select from roads.household where id=w.guild and stones>=3)
    or exists(select from roads.treaty t where week=wk and (t.a=w.guild or t.b=w.guild) and (agreed or t.a=w.guild))
    or (select count(*) from roads.treaty t where week=wk and t.b=i)>=5 then raise exception 'requirements';end if;
   insert into roads.treaty(a,b,week,mode,zone) values(w.guild,i,wk,j,z);
   insert into roads.deed(pid,kind,guild) values(me,a,w.guild);
  elsif a in ('agree','refuse') and is_chief then
   select * into deal from roads.treaty t where id=i and t.b=w.guild and week=wk and not agreed;
   if not found then raise exception 'changed';end if;
   perform id from roads.household where id in(deal.a,deal.b) order by id for update;
   if a='refuse' then delete from roads.treaty where id=i and not agreed;
   else
    if exists(select from roads.treaty t where week=wk and agreed and (t.a in(deal.a,deal.b) or t.b in(deal.a,deal.b))) then raise exception 'changed';end if;
    update roads.treaty set agreed=true where id=i and not agreed;
   end if;
  elsif a='sortie' and w.guild is not null then
   select * into deal from roads.treaty t where id=i and w.guild in(t.a,t.b) and agreed and week=wk;
   if not found then raise exception 'requirements';end if;
   insert into roads.sortie values(i,me,w.guild,d);
   insert into roads.deed(pid,kind,guild,place) values(me,'expedition',w.guild,deal.zone);
   if deal.mode=0 then
    -- Each side helps its ally. One expedition cannot be multiplied by changing clans.
    update roads.household set stones=stones+1 where id=case when w.guild=deal.a then deal.b else deal.a end;
   end if;
  elsif a='rogue' and k>=1 and not exists(select from roads.deed where pid=me and day=d and kind in ('escort','arrest')) then
   insert into roads.warrant values(me,d,false) on conflict(pid) do update set day=d,caught=false;
   insert into roads.deed(pid,kind) values(me,a);
  elsif a='arrest' and i<>me and k>=1 and not exists(select from roads.deed where pid=me and day=d and kind='rogue') then
   update roads.warrant set caught=true where pid=i and day=d and not caught;
   if not found then raise exception 'changed';end if;
   insert into roads.deed(pid,kind,peer) values(me,a,i);
   update roads.purse set coins=coins+2,rev=rev+1 where pid=me;
  elsif a='escort' and not exists(select from roads.deed where pid=me and day=d and kind='rogue') then
   insert into roads.deed(pid,kind,place) values(me,a,z);
  elsif a='forge' and j between 0 and 2 then
   update roads.citizen set stock[3]=stock[3]-1,stock[2]=stock[2]-1 where pid=me and stock[3]>0 and stock[2]>0;
   if not found then raise exception 'requirements';end if;
   q:=case when random()<case when roads.decision(z)=1 then 0.10 else 0.08 end then 3 when random()<0.3 then 2 else 1 end;
   insert into roads.artifact(maker,holder,title,part,rarity) values(me,me,txt,j,q) returning id into n;
   insert into roads.provenance(item,pid) values(n,me);
   insert into roads.deed(pid,kind,n) values(me,a,q);
  elsif a='offer' and j between 3 and 30 then
   update roads.artifact set price=j where id=i and holder=me and price is null;
   if not found then raise exception 'changed';end if;
  elsif a='withdraw' then
   update roads.artifact set price=null where id=i and holder=me;
   if not found then raise exception 'changed';end if;
  elsif a='purchase' and other<>me then
   select * into relic from roads.artifact where id=i and holder=other and price=j for update;
   if not found then raise exception 'changed';end if;
   perform pid from roads.purse where pid in(me,other) order by pid for update;
   update roads.purse set coins=coins-j,rev=rev+1 where pid=me and coins>=j;
   if not found then raise exception 'requirements';end if;
   update roads.purse set coins=coins+j-1,rev=rev+1 where pid=other;
   update roads.artifact set holder=me,price=null where id=i;
   insert into roads.provenance(item,pid) values(i,me);
  elsif a='rescue' and j in(0,1) then
   insert into roads.deed(pid,kind,n,place) values(me,a,j,z);
  elsif a='explore' and exists(select from roads.deed where day=d and kind='rescue' and pid=me) then
   insert into roads.deed(pid,kind,n,place) values(me,a,event,z);
  elsif a='found' and k>=200 then
   insert into roads.cult(patron,title) values(me,txt);
  elsif a='vow' and i<>me and exists(select from roads.cult where patron=i) then
   insert into roads.deed(pid,kind,peer) values(me,a,i);
   insert into roads.faith values(me,i,d) on conflict(pid) do update set patron=i,since_day=d;
  elsif a='leave' then delete from roads.faith where pid=me;
  elsif a='shrine' and patron_id is not null then
   insert into roads.deed(pid,kind,peer) values(me,a,patron_id);
   update roads.cult set stones=stones+1 where patron=patron_id;
  elsif a='bless' and elder and k>=200 then
   insert into roads.deed(pid,kind) values(me,a);
   update roads.cult set blessing=d where patron=me;
  elsif a='token' and exists(select from roads.cult where patron=patron_id and blessing=d) then
   insert into roads.deed(pid,kind,peer) values(me,a,patron_id);
  else raise exception 'requirements';end if;
  update roads.citizen set rev=rev+1 where pid=me returning * into w;
  select exists(select from roads.cult where patron=me) into elder;
  select patron into patron_id from roads.faith where pid=me;
 end if;
 select array_agg(kind) into tasks from roads.deed where pid=me and day=d;
 if op='routes' then
  select jsonb_build_object('wait',coalesce((select max(day)+3-d from roads.deed where pid=me and kind='supply' and day>d-3),0),'inn',exists(select from roads.venue where pid=me and kind='inn'),
   'cargo',(select jsonb_build_object('dest',dest,'good',good,'price',price,'minutes',greatest(0,ceil(extract(epoch from (arrival-now()))/60))) from roads.freight where pid=me)) into result;
  select jsonb_agg(jsonb_build_object('city',c,'goods',array[roads.quote(c,0),roads.quote(c,1),roads.quote(c,2)]) order by c)
   into items from generate_series(0,4)c where c<>z;
 elsif op='pact' and w.guild is not null then
  select jsonb_build_object('chief',is_chief,'ready',h.stones>=3,'treaties',(select jsonb_agg(v) from (
    select t.id,t.mode,t.agreed,t.zone,t.b=w.guild as incoming,h2.title,
    (select count(*) from roads.sortie where treaty=t.id and side=w.guild) as ours,
    (select count(*) from roads.sortie where treaty=t.id and side<>w.guild) as theirs
    from roads.treaty t join roads.household h2 on h2.id=case when t.a=w.guild then t.b else t.a end
    where w.guild in(t.a,t.b) and week=wk order by agreed desc,t.id) v))
   into result from roads.household h where h.id=w.guild;
  select jsonb_agg(v) into items from (select h.title,h.id from roads.household h where h.id<>w.guild and h.stones>=3 and not exists(select from roads.treaty t where week=wk and h.id in(t.a,t.b) and (agreed or w.guild in(t.a,t.b))) order by h.id offset sk limit 9)v;
 elsif op='honor' then
  select jsonb_object_agg(v.role,v.score) into result from (
   select kind as role,count(*) as score from roads.deed where pid=me and day>d-30 and kind in ('delivery','rogue','arrest','mentor','escort','donate','forge','token','explore') group by kind) v;
  select jsonb_agg(v) into items from (select p.pid,p.name from roads.warrant r join roads.player p using(pid) where day=d and not caught and r.pid<>me order by r.pid offset sk limit 9)v;
 elsif op='smith' then
  select jsonb_build_object('parts',count(distinct part)) into result from roads.artifact where holder=me;
  select jsonb_agg(v) into items from (
   select h.*,p.name as maker_name,(select jsonb_agg(u.name order by u.seq desc) from
     (select p2.name,b.seq from roads.provenance b left join roads.player p2 using(pid) where b.item=h.id order by b.seq desc limit 8) u) as history
   from roads.artifact h left join roads.player p on p.pid=h.maker
   where case when arg->>'group'='shop' then h.price is not null and h.holder<>me else h.holder=me end order by h.id desc offset sk limit 9)v;
 elsif op='event' then
  select jsonb_build_object('event',event,'banner',(
     select h.title from roads.sortie s join roads.treaty t on t.id=s.treaty join roads.household h on h.id=s.side
     where t.week=wk-7 and t.mode=1 and t.zone=z and t.agreed
     group by h.id,h.title order by count(*) desc,min(t.id),h.id limit 1),'votes0',count(*) filter(where day=d and roads.deed.n=0),'votes1',count(*) filter(where day=d and roads.deed.n=1),
   'last',case when count(*) filter(where day=d-1)=0 then null when count(*) filter(where day=d-1 and roads.deed.n=0)>=count(*) filter(where day=d-1 and roads.deed.n=1) then 0 else 1 end)
   into result from roads.deed where place=z and day>=d-1 and kind='rescue';
 elsif op='gods' then
  select jsonb_build_object('elder',elder,'patron',patron_id,'name',(select title from roads.cult where patron=patron_id),
   'blessed',exists(select from roads.cult where patron=patron_id and blessing=d),'tokens',(select count(*) from roads.deed where pid=me and kind='token')) into result;
  select jsonb_agg(v) into items from (
   select p.name,c.title,c.patron,c.stones,(select count(*) from roads.faith where patron=c.patron) as followers,
    (select count(distinct pid) from roads.deed where kind='shrine' and day>=wk and peer=c.patron) as support
   from roads.cult c join roads.player p on p.pid=c.patron order by support desc,c.patron offset sk limit 9)v;
 end if;
 return jsonb_build_object('rev',w.rev,'date',d,'stock',w.stock,'me',me,'k',k,'city',z,'guild',w.guild,'done',coalesce(tasks,'{}'),
 'coins',coalesce((select coins from roads.purse where pid=me),0),'extra',coalesce(result,'{}'),'rows',coalesce(items,'[]'),'note',msg);
end $$;
revoke all on function public.roads_realm(text,jsonb) from public,anon;
grant execute on function public.roads_realm(text,jsonb) to authenticated;
