-- A round starts at 00, 04, 08, 12, 16 or 20 UTC. No client time or campaign turn is used.
create function roads.tick122() returns integer language sql stable security invoker set search_path=''
as $tick$ select floor(extract(epoch from statement_timestamp()) / 14400)::integer $tick$;
revoke all on function roads.tick122() from public,anon,authenticated;

-- Retain the registered name and the result even if a clan disbands.
create table roads.banner122(
 season int not null, guild int not null, title text not null,
 officer int,
 primary key(season,guild)
);
create table roads.company122(
 season int not null, pid int not null references roads.player(pid) on delete cascade,
 guild int not null, active boolean not null default true,
 primary key(season,pid), foreign key(season,guild) references roads.banner122
);
create table roads.orders122(
 tick int not null, pid int not null, guild int not null,
 spot int not null check(spot between 0 and 2), pick int not null check(pick between 0 and 2),
 primary key(tick,pid)
);
create index orders_front122 on roads.orders122(tick,spot,guild);
create table roads.ring122(
 id integer generated always as identity primary key,
 tick int not null, host int not null, stance int not null check(stance between 0 and 2),
 guest int, answer int check(answer between 0 and 2), result int,
 check((guest is null and answer is null and result is null) or
       (guest is not null and guest<>host and answer is not null and result is not null and result in(0,guest,host)))
);
create unique index open_ring122 on roads.ring122(tick,host) where guest is null;
create unique index paired122 on roads.ring122(tick,least(host,guest),greatest(host,guest)) where guest is not null;
create index hosts122 on roads.ring122(tick,host);
create index guests122 on roads.ring122(tick,guest);
alter table roads.banner122 enable row level security;
alter table roads.company122 enable row level security;
alter table roads.orders122 enable row level security;
alter table roads.ring122 enable row level security;
revoke all on table roads.banner122,roads.company122,roads.orders122,roads.ring122 from public,anon,authenticated;
revoke all on sequence roads.ring122_id_seq from public,anon,authenticated;

-- A flag scores once per contested post, not per member. Save it by day so old scores never change.
create table roads.flags122(
 tick int not null, guild int not null, spot int not null check(spot between 0 and 2),
 primary key(tick,guild)
);
alter table roads.flags122 enable row level security;
revoke all on table roads.flags122 from public,anon,authenticated;

-- Hide the current orders. Each volunteer adds 1 and gets +1 when more enemies
-- play the stance they beat than the stance that beats them. A tied lead shares the post.
create view roads.front122 as
 with formations as (
  select tick,spot,guild,count(*) filter(where pick=0) a,count(*) filter(where pick=1) b,
    count(*) filter(where pick=2) c
  from roads.orders122 where tick<roads.tick122() group by tick,spot,guild
 ), rivals as (
  select *,sum(a) over front-a x,sum(b) over front-b y,sum(c) over front-c z
   from formations window front as (partition by tick,spot)
 ), force122 as (
  select r.tick,r.spot,r.guild,
   (a+b+c+case when z>y then a else 0 end+case when x>z then b else 0 end+
    case when y>x then c else 0 end+case when f.spot=r.spot then 1 else 0 end)::int power122
   from rivals r left join roads.flags122 f using(tick,guild)
 ), ranked as (
  select *,max(power122) over (partition by tick,spot) best,
   count(*) over(partition by tick,spot,power122) tied from force122
 )
 select tick,guild,spot,power122,
  case when power122<best then 0 when tied=1 then 3 else 1 end points from ranked;
create view roads.scores122 as
 with totals as (
  select tick/28 season,guild,sum(points)::int score,count(*) filter(where points=3)::int holds
  from roads.front122 group by tick/28,guild
 ) select t.*,b.title,dense_rank() over(partition by t.season order by score desc,holds desc) place
  from totals t join roads.banner122 b using(season,guild);
revoke all on table roads.front122,roads.scores122 from public,anon,authenticated;

create function roads.war122(op text,arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $war$
declare
 d int:=roads.tick122(); s int:=d/28; me int; peer int; who int; g int; myrev bigint;
 act text:=coalesce(arg->>'do',''); param text; token int; p int; z int;
 cap int; tag text; banner roads.banner122; company roads.company122; offer roads.ring122;
 chosen int; won int; qty int; goldless int; msg text:=''; base jsonb; focus122 int;
begin
 if op is null or op not in ('war','risk') or jsonb_typeof(arg) is distinct from 'object'
    or octet_length(arg::text)>1024 then raise exception 'requirements';end if;
 select pid into me from roads.player where uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 foreach param in array array['id','spot','pick'] loop
  if arg?param and coalesce(arg->>param,'')!~'^(0|[1-9][0-9]{0,8})$' then raise exception 'requirements';end if;
 end loop;
 token:=(arg->>'id')::int; p:=(arg->>'pick')::int; z:=(arg->>'spot')::int;
 if act<>'' then
  if op='risk' and act='accept' then
   select host into peer from roads.ring122 where id=token and tick=d and guest is null;
   if peer is null or peer=me then raise exception 'changed';end if;
  elsif op='war' and act='officer' and token>0 then peer:=token;end if;
  -- world() also locks citizen rows first, in ascending pid order.
  perform pid from roads.citizen where pid in(me,peer) order by pid for update;
 end if;
 select c.guild,c.rev into g,myrev from roads.citizen c where c.pid=me;
 if myrev is null or not exists(
  select from roads.account_hero a join roads.campaign h using(pid)
   where a.pid=me and a.source='campaign' and h.frame#>>'{state,k}' is not null
 ) then raise exception 'profile';end if;
 if act<>'' and (arg->>'day' is distinct from d::text or arg->>'rev' is distinct from myrev::text)
  then raise exception 'changed';end if;
 if op='war' then
  if act<>'' then
   perform id from roads.household where id=g for update;
   if not found or arg->>'guild' is distinct from g::text then raise exception 'changed';end if;
  end if;
  select chief,title into cap,tag from roads.household where id=g;
  select * into banner from roads.banner122 where season=s and guild=g;
  select * into company from roads.company122 where season=s and pid=me;
  if act='enlist' then
   if cap is distinct from me or banner.guild is not null then raise exception 'requirements';end if;
   insert into roads.banner122(season,guild,title) values(s,g,tag);
   msg:='Клан у сезоні. Кожен воїн вирішує сам, чи долучатися.';
  elsif act<>'' then
   if banner.guild is null then raise exception 'requirements';end if;
   if act='officer' then
    if cap is distinct from me or token is null or token=me or (token>0 and (
     not exists(select from roads.citizen c join roads.account_hero a using(pid) join roads.campaign h using(pid)
      where c.pid=token and c.guild=g and a.source='campaign' and h.frame#>>'{state,k}' is not null)
     or exists(select from roads.silence where (viewer=me and author=token) or (viewer=token and author=me))))
     then raise exception 'requirements';end if;
    update roads.banner122 set officer=nullif(token,0) where season=s and guild=g;
   elsif act='flag' then
    if (cap is distinct from me and banner.officer is distinct from me)
       or z is null or z not between 0 and 2 then raise exception 'requirements';end if;
    insert into roads.flags122(tick,guild,spot) values(d,g,z) on conflict do nothing;
    if not found then raise exception 'changed';end if;
    msg:='Прапор встановлено до кінця раунду.';
   elsif act='join' then
    if company.pid is not null and (company.active or company.guild<>g) then raise exception 'requirements';end if;
    insert into roads.company122(season,pid,guild) values(s,me,g)
     on conflict(season,pid) do update set active=true;
    msg:='Ти у загоні. Обери рубіж і прийом.';
   elsif act='leave' then
    update roads.company122 set active=false where season=s and pid=me and guild=g and active;
    if not found then raise exception 'changed';end if;
    msg:='Ти вийшов із загону. Вже відданий наказ залишається чинним.';
   elsif act='order' then
    if not coalesce(company.guild=g and company.active,false) or p is null or p not between 0 and 2
      or z is null or z not between 0 and 2 then raise exception 'requirements';end if;
    insert into roads.orders122(tick,pid,guild,spot,pick) values(d,me,g,z,p) on conflict do nothing;
    if not found then raise exception 'changed';end if;
    msg:='Наказ прийнято. Результати відкриються наприкінці раунду.';
   else raise exception 'requirements';end if;
  end if;
 else
  if act in ('offer','accept') then
   if p is null or p not between 0 and 2 or exists(select from roads.ring122 where tick=d and host=me and guest is null)
      then raise exception 'requirements';end if;
   if act='accept' then
    select * into offer from roads.ring122 where id=token and tick=d and host=peer and guest is null for update;
    if not found or exists(select from roads.silence where (viewer=me and author=peer) or (viewer=peer and author=me))
     or exists(select from roads.ring122 where tick=d and ((host=peer and guest=me) or (guest=peer and host=me)))
     then raise exception 'changed';end if;
   end if;
   foreach who in array array[me,peer] loop
    continue when who is null;
    if not exists(select from roads.citizen c join roads.account_hero a using(pid) join roads.campaign h using(pid)
         where c.pid=who and a.source='campaign' and h.frame#>>'{state,k}' is not null)
     or (select count(*) from roads.ring122 where tick=d and guest is not null and who in(host,guest))>=3
     then raise exception 'requirements';end if;
   end loop;
   if act='offer' then
    insert into roads.ring122(tick,host,stance) values(d,me,p);
    msg:='Виклик відкрито. Його можна зняти до відповіді.';
   else
    won:=case (p-offer.stance+3)%3 when 0 then 0 when 1 then me else peer end;
    update roads.ring122 set guest=me,answer=p,result=won where id=token;
    update roads.citizen set rev=rev+1 where pid=peer;
    msg:=case when won=0 then 'Нічия. Слава залишається в обох.'
      when won=me then 'Перемога! +1 слави.' else 'Поразка. −1 слави.' end;
   end if;
  elsif act='cancel' then
   delete from roads.ring122 where id=token and tick=d and host=me and guest is null;
   if not found then raise exception 'changed';end if;
   msg:='Виклик знято. Слава залишилася в тебе.';
  elsif act<>'' then raise exception 'requirements';end if;
 end if;
 if act<>'' then update roads.citizen set rev=rev+1 where pid=me returning rev into myrev;end if;
 base:=jsonb_build_object('day',d,'season',s,'round',d%28+1,'closes',to_timestamp((d+1)::bigint*14400),
   'rev',myrev,'note',msg,'me',me);
 if op='risk' then
  -- Paid only on acceptance. Three plays at most and three starting points make a negative balance impossible.
  select count(*),3+coalesce(sum(case when result=me then 1 when result=0 then 0 else -1 end),0)
    into qty,goldless from roads.ring122 where tick=d and guest is not null and me in(host,guest);
  return base||jsonb_build_object('played',qty,'glory',goldless,
   'pending',(select jsonb_build_object('id',id,'pick',stance) from roads.ring122 where tick=d and host=me and guest is null),
   'offers',coalesce((select jsonb_agg(v) from (
    select r.id,p1.name from roads.ring122 r join roads.player p1 on p1.pid=r.host
      join roads.account_hero a on a.pid=r.host join roads.campaign h on h.pid=r.host join roads.citizen c on c.pid=r.host
    where qty<3 and r.tick=d and r.guest is null and r.host<>me and a.source='campaign' and h.frame#>>'{state,k}' is not null
     and not exists(select from roads.silence where (viewer=me and author=r.host) or (viewer=r.host and author=me))
     and not exists(select from roads.ring122 q where q.tick=d and ((q.host=r.host and q.guest=me) or (q.guest=r.host and q.host=me)))
     order by r.id limit 10)v),'[]'),
   'matches',coalesce((select jsonb_agg(v) from (
    select coalesce(p1.name,'Мандрівник') as name,
      case when r.host=me then r.stance else r.answer end as mine,
      case when r.host=me then r.answer else r.stance end as theirs,
      case when r.result=0 then 0 when r.result=me then 1 else -1 end as delta
    from roads.ring122 r left join roads.player p1 on p1.pid=case when r.host=me then r.guest else r.host end
    where r.tick=d and r.guest is not null and me in(r.host,r.guest)
      and not exists(select from roads.silence where (viewer=me and author=p1.pid) or (viewer=p1.pid and author=me))
    order by r.id desc)v),'[]'));
 end if;
 select * into banner from roads.banner122 where season=s and guild=g;
 select * into company from roads.company122 where season=s and pid=me;
 select spot into focus122 from roads.flags122 where tick=d and guild=g;
 select spot,pick into chosen,p from roads.orders122 where tick=d and pid=me and guild=g;
 return base||jsonb_build_object('guild',g,'title',tag,'chief',coalesce(me=cap,false),
   'officer',coalesce(me=banner.officer,false),'enlisted',banner.guild is not null,
   'active',coalesce(company.active and company.guild=g,false),'locked',coalesce(company.guild<>g,false),
   'flag',focus122,'spot',chosen,'pick',p,
   'volunteers',(select count(*) from roads.company122 v join roads.citizen c using(pid)
     where v.season=s and v.active and v.guild=g and c.guild=g),
   'members',coalesce((select jsonb_agg(jsonb_build_object('id',c.pid,'name',p1.name,
      'officer',coalesce(c.pid=banner.officer,false)) order by p1.name)
     from roads.citizen c join roads.player p1 using(pid) join roads.account_hero a using(pid) join roads.campaign h using(pid)
     where cap=me and banner.guild is not null and c.guild=g and c.pid<>me and a.source='campaign'
      and h.frame#>>'{state,k}' is not null and
      not exists(select from roads.silence where (viewer=me and author=c.pid) or (viewer=c.pid and author=me))),'[]'),
   'leaders',coalesce((select jsonb_agg(v) from (select guild,title,score,holds from roads.scores122
      where season=s order by place,guild limit 10)v),'[]'),
   'history',coalesce((select jsonb_agg(v) from (select season,guild,title,score,holds from roads.scores122
      where season<s and place=1 order by season desc,guild limit 20)v),'[]'),
   'last',coalesce((select jsonb_agg(v) from (
      select f.spot,f.points,f.power122 as power,b.title from roads.front122 f
       join roads.banner122 b on b.guild=f.guild and b.season=f.tick/28
       where f.tick=d-1 and (f.points>0 or f.guild=g) order by f.spot,f.points desc,f.guild limit 30)v),'[]'));
end
$war$;
revoke all on function roads.war122(text,jsonb) from public,anon,authenticated;
create function public.roads_war122(op text,arg jsonb default '{}'::jsonb) returns jsonb
language sql security definer set search_path='' as $api$ select roads.war122(op,arg) $api$;
revoke all on function public.roads_war122(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_war122(text,jsonb) to authenticated;
