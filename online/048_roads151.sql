-- Draconia 1.51.0. Apply as one migration after 047. No changes to
-- previous outcomes, personal gold, battles, inventories or siege agreements.
-- IDs and names are snapshots: disbanding cannot transfer yesterday's road.
create table roads.breach151(
 treaty int primary key, day date not null, guild int not null, title text not null,
 victim int not null, victim_title text not null, zone smallint not null check(zone between 0 and 4),
 unique(guild,day),check(guild<>victim)
);
create index breach_day151 on roads.breach151(day desc);
create table roads.toll151(
 day date not null, guild int not null, zone smallint not null check(zone between 0 and 4),
 points smallint not null check(points in (2,3)), primary key(day,guild)
);
alter table roads.breach151 enable row level security;
alter table roads.toll151 enable row level security;
revoke all on roads.breach151,roads.toll151 from public,anon,authenticated;

-- Each day/hero already has a single immutable Atlas claim. A province held
-- by that clan at the beginning of the week gives its patrol one extra point.
-- No membership, title changes or current alliances can rewrite the result.
create function roads.routes151(d151 date)
returns table(zone int,guild int,title text,points int,place bigint)
language sql stable set search_path='' as $$
 with provinces as materialized (
   select s.zone,s.province,s.guild from generate_series(0,4) z
    cross join lateral roads.standings138(date_trunc('week',d151::timestamp)::date-7,z) s
    where s.place=1
 ), totals as (
   select c.zone,c.guild,min(c.seq) as first_claim,count(*)+count(p.guild) as score
   from roads.claim138 c left join provinces p using(zone,province,guild)
   where c.day=d151 group by c.zone,c.guild
 ), counted as (
   select t.zone,t.guild,c.title,t.first_claim,(t.score+case when b.guild is null then 0 else 3 end)::int as points
   from totals t join roads.claim138 c on c.seq=t.first_claim
   left join roads.breach151 b on b.day=d151 and b.guild=t.guild and b.zone=t.zone
 )
 select x.zone::int,x.guild,x.title,x.points,row_number() over(partition by x.zone order by x.points desc,x.first_claim)
 from counted x
$$;
-- Only accepted alliances, never a siege, confer shared passage. A betrayal
-- suspends the defecting clan's commercial privileges for seven Kyiv dates.
create function roads.partner151(g151 int,d151 date)
returns table(pact int,peer int,name text,until_day date)
language sql stable set search_path='' as $$
 select t.id,h.id,h.title,
   (select max(b.day)+7 from roads.breach151 b where b.guild in(t.a,t.b)
    and b.day between d151-6 and d151)
 from roads.treaty t join roads.household h on h.id=case when t.a=g151 then t.b else t.a end
 where t.week=date_trunc('week',d151::timestamp)::date and g151 in(t.a,t.b) and t.agreed and t.mode=0
 order by t.id limit 1
$$;
revoke all on function roads.routes151(date),roads.partner151(int,date) from public,anon,authenticated;

-- A verified caravan arriving on a controlled route benefits the existing
-- residence. No collection button, no client-provided amounts, at most one
-- bonus per guild and day, even when several members deliver simultaneously.
create function roads.arrival151() returns trigger language plpgsql security definer set search_path='' as $$
declare
 g int; owner151 int; ally int; bonus int;
begin
 select c.guild into g from roads.citizen c where c.pid=new.pid;
 if g is null then return new;end if;
 -- work132 takes the same lock. A betrayal locks BOTH clans by ascending id.
 perform id from roads.household where id=g for update;
 if not found or exists(select from roads.toll151 t where t.day=new.day and t.guild=g) then return new;end if;
 select r.guild into owner151 from roads.routes151(new.day-1) r where r.zone=new.place and r.place=1;
 if owner151 is null then return new;end if;
 select p.peer into ally from roads.partner151(g,new.day) p where p.until_day is null;
 if owner151<>g and owner151 is distinct from ally then return new;end if;
 bonus:=case when ally is null then 2 else 3 end;
 insert into roads.toll151(day,guild,zone,points) values(new.day,g,new.place,bonus)
 on conflict do nothing;
 if found then
  update roads.household set points132=points132+bonus where id=g;
  insert into roads.log132(guild,pid,kind,detail,points) values(g,new.pid,'toll151',
   case when owner151=g then 'Караван на власному шляху' else 'Караван на шляху союзника' end,bonus);
 end if;
 return new;
end $$;
revoke all on function roads.arrival151() from public,anon,authenticated;
create trigger trade151 after insert on roads.deed for each row
 when (new.kind='delivery') execute function roads.arrival151();

create function public.roads_politics151(op text,arg jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 me int; g int; wins int; home int; target int; z int; province151 int;
 clan roads.household; pact151 record; ports jsonb; history151 jsonb; note151 text:='';
begin
 if op is null or op not in ('read','patrol','betray') or jsonb_typeof(arg) is distinct from 'object'
   or octet_length(arg::text)>1024 then raise exception 'requirements';end if;
 select p.pid into me from roads.player p where p.uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 if op<>'read' then
  perform 1 from roads.player p where p.pid=me for update;
  perform 1 from roads.citizen c where c.pid=me for update;
 end if;
 select c.guild,c.residence,(f.frame#>>'{state,k}')::int into g,home,wins from roads.citizen c
  join roads.account_hero a using(pid) join roads.campaign f using(pid)
  where c.pid=me and a.source='campaign' and jsonb_typeof(f.frame#>'{state,k}')='number'
   and f.frame#>>'{state,k}' ~ '^[0-9]{1,9}$';
 if g is null then raise exception 'profile';end if;
 if op<>'read' then
  if arg->>'day' is distinct from d::text or arg->>'guild' is distinct from g::text then raise exception 'changed';end if;
  if coalesce(arg->>'zone','')!~'^[0-4]$' then raise exception 'requirements';end if;
  z:=(arg->>'zone')::int;
 end if;
 if op='betray' then
  select peer into target from roads.partner151(g,d) where until_day is null;
  if target is null then raise exception 'changed';end if;
  perform id from roads.household where id in(g,target) order by id for update;
 end if;
 select * into strict clan from roads.household where id=g;
 if op='patrol' then
  if coalesce(arg->>'province','')!~'^[0-2]$' then raise exception 'requirements';end if;
  province151:=(arg->>'province')::int;
  -- Use the same authorization and day/hero budget as the Atlas itself.
  perform public.roads_atlas138('contest',jsonb_build_object(
   'day',d,'guild',g,'zone',z,'province',province151,'kind','contest'));
  note151:='Патруль зараховано на шляху та в Атласі.';
 elsif op='betray' then
  select * into pact151 from roads.partner151(g,d);
  if not found or pact151.peer<>target or pact151.until_day is not null
      or arg->>'pact' is distinct from pact151.pact::text then raise exception 'changed';end if;
  if clan.chief is distinct from me or wins<14 or clan.points132<2
      or not exists(select from roads.claim138 c where c.day=d and c.guild=g and c.zone=z)
      or not exists(select from roads.claim138 c where c.day=d and c.guild=target and c.zone=z)
   then raise exception 'requirements';end if;
  insert into roads.breach151(treaty,day,guild,title,victim,victim_title,zone)
   values(pact151.pact,d,g,clan.title,target,pact151.name,z);
  update roads.household set points132=points132-2 where id=g returning * into clan;
  insert into roads.log132(guild,pid,kind,detail,points) values
   (g,me,'breach151','Зрада торгового союзу з кланом «'||pact151.name||'»',-2),
   (target,null,'breach151','Клан «'||clan.title||'» зрадив торговий союз',0);
  note151:='Зраду розголошено. Шлях отримав +3 бали. Торгову довіру втрачено на сім днів.';
 end if;
 select * into pact151 from roads.partner151(g,d);
 with ranks as materialized (select * from roads.routes151(d)),
 borders as (
   select s.zone,jsonb_agg(s.province order by s.province) as held
    from generate_series(0,4) i cross join lateral roads.standings138(wk-7,i) s
    where s.place=1 and s.guild=g group by s.zone
 )
 select jsonb_agg(jsonb_build_object('zone',i,'owner',prev.title,'leader',lead151.title,
   'score',coalesce(lead151.points,0),'ours',coalesce(mine.points,0),'theirs',coalesce(partner.points,0),
   'held',coalesce(b.held,'[]'::jsonb),'access',coalesce(prev.guild=g or
     (prev.guild=pact151.peer and pact151.until_day is null),false)) order by i) into ports
 from generate_series(0,4) i left join roads.routes151(d-1) prev on prev.zone=i and prev.place=1
 left join ranks lead151 on lead151.zone=i and lead151.place=1
 left join ranks mine on mine.zone=i and mine.guild=g
 left join ranks partner on partner.zone=i and partner.guild=pact151.peer
 left join borders b on b.zone=i;
 select jsonb_agg(h) into history151 from (
  select b.day,b.title,b.victim_title as victim,b.zone from roads.breach151 b
   where b.day between d-6 and d order by b.day desc,b.treaty desc limit 8
 ) h;
 return jsonb_build_object('me',me,'day',d,'guild',g,'chief',clan.chief=me,'wins',wins,'home',home,
   'points',clan.points132,'note',note151,'routes',ports,'history',coalesce(history151,'[]'::jsonb),
   'claim',(select jsonb_build_object('zone',c.zone,'province',c.province) from roads.claim138 c where c.pid=me and c.day=d),
   'reward',(select jsonb_build_object('zone',t.zone,'points',t.points) from roads.toll151 t where t.guild=g and t.day=d),
   'ban',(select max(b.day)+7 from roads.breach151 b where b.guild=g and b.day between d-6 and d),
   'ally',case when pact151.pact is not null then jsonb_build_object(
      'id',pact151.pact,'name',pact151.name,'blocked',pact151.until_day) end);
exception when unique_violation or no_data_found then raise exception 'changed';
end $$;
revoke all on function public.roads_politics151(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_politics151(text,jsonb) to authenticated;
