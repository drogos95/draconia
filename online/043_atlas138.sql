-- Public holdings only. A registered keep retains its owner's permanent city.
-- Its immutable venue id determines the province, irrespective of later moves.
-- Clan seats are separate. Fix their location once, before a change of chief.
create table if not exists roads.seat138(
 guild int primary key references roads.household on delete cascade,
 zone smallint not null check(zone between 0 and 4),
 province smallint not null check(province between 0 and 2)
);
create index if not exists seat_location138 on roads.seat138(zone,province,guild);
create index if not exists keep_location138 on roads.venue(zone,((id-1)%3),id) where kind='keep';
create index if not exists oath138 on roads.fief13(lord) where accepted;
create table if not exists roads.crest138(
 venue int primary key references roads.venue on delete cascade,
 emblem smallint not null check(emblem between 0 and 15)
);
create or replace function roads.locate138() returns trigger
 language plpgsql security definer set search_path='' as $seat$
begin
 insert into roads.seat138(guild,zone,province) values(new.id,
  coalesce((select v.zone from roads.venue v where v.pid=new.chief and v.kind='keep'),
   (select c.residence from roads.citizen c where c.pid=new.chief),(new.id-1)%5),
  (new.id-1)%3) on conflict do nothing;
 return new;
end $seat$;
revoke all on function roads.locate138() from public,anon,authenticated;
drop trigger if exists seat138 on roads.household;
create trigger seat138 after insert on roads.household for each row execute function roads.locate138();
insert into roads.seat138(guild,zone,province)
 select h.id,coalesce(v.zone,c.residence,(h.id-1)%5),(h.id-1)%3
 from roads.household h left join roads.venue v on v.pid=h.chief and v.kind='keep'
 left join roads.citizen c on c.pid=h.chief on conflict do nothing;

-- The ballot ledger is private. The public result uses snapshots rather
-- than joining mutable names, wealth, membership or links on each read.
-- No cascading foreign keys into a permanently closed week's records.
create table if not exists roads.ballot138(
 week date not null, voter int not null, candidate int not null,
 primary key(week,voter)
);
create table if not exists roads.poll138(
 first_vote bigint generated always as identity,
 week date not null, zone smallint not null check(zone between 0 and 4),
 pid int not null, name text not null, title text not null,
 development int not null, economy int not null, diplomacy int not null, control int not null,
 votes int not null default 1 check(votes>0),
 score bigint generated always as (votes::bigint*5+development+economy+diplomacy+control) stored,
 primary key(week,zone,pid)
);
create index if not exists leaders138 on roads.poll138(zone,week desc,score desc,votes desc,first_vote);
create table if not exists roads.claim138(
 seq bigint generated always as identity,
 day date not null, pid int not null, guild int not null, title text not null,
 zone smallint not null check(zone between 0 and 4), province smallint not null check(province between 0 and 2),
 primary key(day,pid)
);
create index if not exists claims138 on roads.claim138(zone,day,province,guild);
alter table roads.seat138 enable row level security;
alter table roads.crest138 enable row level security;
alter table roads.ballot138 enable row level security;
alter table roads.poll138 enable row level security;
alter table roads.claim138 enable row level security;
revoke all on roads.seat138,roads.crest138,roads.ballot138,roads.poll138,roads.claim138 from public,anon,authenticated;
revoke all on sequence roads.poll138_first_vote_seq,roads.claim138_seq_seq from public,anon,authenticated;

-- One clan contribution per citizen per Kyiv day, across all lands. A tie
-- goes to the earlier contribution. Only the previous week confers control.
create or replace function roads.standings138(start138 date,zone138 int)
returns table(week date,zone int,province int,guild int,title text,points int,place bigint)
language sql stable set search_path='' as $stand$
 with counts as (
  select c.province,c.guild,min(c.seq) as first_claim,count(*)::int as points
  from roads.claim138 c where c.zone=zone138 and c.day>=start138 and c.day<start138+7
  group by c.province,c.guild
 )
 select start138,zone138,t.province::int,t.guild,c.title,t.points,
  row_number() over(partition by t.province order by t.points desc,t.first_claim)
 from counts t join roads.claim138 c on c.seq=t.first_claim
$stand$;
create unique index if not exists claim_seq138 on roads.claim138(seq);
revoke all on function roads.standings138(date,int) from public,anon,authenticated;

-- No world save, treasury balance, personal name from a local save, or
-- individual citizen's vote enters a public card. Use the same active
-- dwelling rank, capacity and four-hour fiscal day as settlementView118.
create or replace function roads.castle138(person138 int)
returns jsonb language sql stable set search_path='' as $card$
 with owner138 as materialized (
  select v.pid,v.title,v.zone,(v.id-1)%3 as province,coalesce(e.emblem,0) as emblem,
   p.name,c.guild,h.title as clan,f.frame->'state' as hero
  from roads.venue v join roads.player p using(pid) join roads.citizen c using(pid)
   join roads.campaign f using(pid) join roads.account_hero a using(pid)
   left join roads.household h on h.id=c.guild left join roads.crest138 e on e.venue=v.id
  where v.pid=person138 and v.kind='keep' and a.source='campaign'
   and jsonb_typeof(f.frame#>'{state,k}')='number'
 ), stats as (
  select t.*,
   (roads.portrait118(jsonb_build_object('wins',t.hero->'k','race',t.hero->'r'),t.hero)->>'tier118')::int as tier,
   case when t.hero#>>'{road15,village118,people}' ~ '^[0-9]{1,9}$'
    then (t.hero#>>'{road15,village118,people}')::int else 0 end as people,
   case when t.hero#>'{fiscal132,day}'=to_jsonb(roads.tick122())
    and t.hero->'day'=to_jsonb(roads.tick122()) then t.hero->'fiscal132' end as ledger
  from owner138 t
 )
 select jsonb_build_object(
   'pid',s.pid,'name',s.name,'title',s.title,'zone',s.zone,'province',s.province,'emblem',s.emblem,
   'candidate',s.hero->'k'>='10'::jsonb,'guild',s.guild,'clan',s.clan,'tier',s.tier,
   'people',least(s.people,limits.cap),'cap',limits.cap,
   'income',case when s.ledger->>'income' ~ '^[0-9]{1,15}$' then (s.ledger->>'income')::bigint else 0 end,
   'expense',case when s.ledger->>'expense' ~ '^[0-9]{1,15}$' then (s.ledger->>'expense')::bigint else 0 end,
   'vassals',(select count(*) from roads.fief13 o where o.lord=s.pid and o.accepted),
   'allies',(select count(*) from roads.ties121 a where a.status='accepted' and a.kind='alliance' and k.id in (a.sender,a.recipient)),
   'kingdom',k.name,'kingdomId',k.id,'empire',emp.name,'empireId',emp.id)
 from stats s
 cross join lateral (select (array[0,1,2,3,4,6,8,12,16,24,40,65,90,140,220,
  350,500,750,1200,1800,2600,3700,5000,7500,10000,16000,25000,40000,65000,100000])[1+s.tier] as cap) limits
 left join roads.domains121 k on k.founder=s.pid and k.kind='kingdom'
 left join lateral (
  select d.id,d.name from roads.ties121 t join roads.domains121 d on d.id=t.sender
  where t.status='accepted' and t.kind='empire' and k.id in(t.sender,t.recipient) limit 1
 ) emp on true
$card$;
create or replace function roads.clan138(guild138 int)
returns jsonb language sql stable set search_path='' as $clan$
 with members as (
  select coalesce(v.zone,c.residence) as zone,count(*) as n
   from roads.citizen c left join roads.venue v on v.pid=c.pid and v.kind='keep'
   where c.guild=guild138 group by 1
 )
 select jsonb_build_object('id',h.id,'title',h.title,'fort',h.fort132,
   'zone',l.zone,'province',l.province,'emblem',h.emblem132,'tier',roads.tier132(h.stones),
   'members',coalesce((select sum(n) from members),0),
   'lands',(select jsonb_agg(coalesce(m.n,0) order by z) from generate_series(0,4) z
    left join members m on m.zone=z))
 from roads.household h join roads.seat138 l on l.guild=h.id where h.id=guild138
$clan$;
revoke all on function roads.castle138(int),roads.clan138(int) from public,anon,authenticated;
-- Map, public paginated rosters, weekly regional elections and province
-- claims. No writes to the hero, gold, assets, clan treasury or kingdom.
create or replace function public.roads_atlas138(op text,arg jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $atlas$
declare
 me int; g int; home138 int; wins138 int; zone138 int; province138 int; mark138 int; target138 int;
 key138 text; skip138 int; day138 date:=roads.today(); monday138 date:=date_trunc('week',day138::timestamp)::date;
 myvote int; myclaim jsonb; candidate138 jsonb; support138 int;
 lands138 jsonb; rows138 jsonb; choice138 jsonb;
begin
 if op is null or op not in ('map','emblem','vote','contest')
  or jsonb_typeof(arg) is distinct from 'object' or octet_length(arg::text)>1024 then raise exception 'requirements';end if;
 select p.pid into me from roads.player p where p.uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 if op<>'map' then
  perform 1 from roads.player p where p.pid=me for update;
  perform 1 from roads.citizen c where c.pid=me for update;
 end if;
 select c.guild,coalesce(v.zone,c.residence),(f.frame#>>'{state,k}')::int into g,home138,wins138
 from roads.citizen c join roads.account_hero a using(pid) join roads.campaign f using(pid)
 left join roads.venue v on v.pid=c.pid and v.kind='keep'
 where c.pid=me and a.source='campaign' and jsonb_typeof(f.frame#>'{state,k}')='number'
   and f.frame#>>'{state,k}' ~ '^[0-9]{1,9}$';
 if not found then raise exception 'profile';end if;
 key138:=coalesce(arg->>'kind','players');
 zone138:=coalesce((arg->>'zone')::int,home138);
 province138:=coalesce((arg->>'province')::int,-1);
 skip138:=coalesce((arg->>'offset')::int,0);
 if zone138 not between 0 and 4 or province138 not between -1 and 2 or skip138 not between 0 and 100000
   or key138 not in ('players','clans','kingdoms','election','history','contest') then raise exception 'requirements';end if;
 if op='emblem' then
  mark138:=(arg->>'emblem')::int;
  if mark138 is null or mark138 not between 0 and 15 then raise exception 'requirements';end if;
  insert into roads.crest138(venue,emblem)
   select v.id,mark138 from roads.venue v where v.pid=me and v.kind='keep'
   on conflict(venue) do update set emblem=excluded.emblem;
  if not found then raise exception 'requirements';end if;
 elsif op='contest' then
  if arg->>'day' is distinct from day138::text or g is distinct from (arg->>'guild')::int then raise exception 'changed';end if;
  if g is null or province138<0 or arg->>'zone' is null then raise exception 'requirements';end if;
  insert into roads.claim138(day,pid,guild,title,zone,province)
   select day138,me,h.id,h.title,zone138,province138 from roads.household h where h.id=g;
  if not found then raise exception 'changed';end if;
 elsif op='vote' then
  if arg->>'week' is distinct from monday138::text then raise exception 'changed';end if;
  target138:=(arg->>'id')::int;
  if wins138<1 or zone138<>home138 or target138 is null then raise exception 'requirements';end if;
  candidate138:=roads.castle138(target138);
  if (candidate138->'candidate'='true'::jsonb and (candidate138->>'zone')::int=zone138) is not true
    then raise exception 'requirements';end if;
  select count(*) into support138 from roads.standings138(monday138-7,zone138) b
   where b.place=1 and b.guild=(candidate138->>'guild')::int;
  insert into roads.ballot138(week,voter,candidate) values(monday138,me,target138);
  insert into roads.poll138(week,zone,pid,name,title,development,economy,diplomacy,control)
   values(monday138,zone138,target138,candidate138->>'name',candidate138->>'title',
    (candidate138->>'tier')::int/6,least(3,(candidate138->>'income')::bigint/100),
    least(3,(candidate138->>'vassals')::int+(candidate138->>'allies')::int),support138)
   on conflict(week,zone,pid) do update set votes=roads.poll138.votes+1;
 end if;
 select b.candidate into myvote from roads.ballot138 b where b.voter=me and b.week=monday138;
 select jsonb_build_object('zone',c.zone,'province',c.province,'guild',c.guild) into myclaim
  from roads.claim138 c where c.pid=me and c.day=day138;

 -- Group counts use only the public venue/seat directories. Read campaign
 -- data for the chosen page of owners, never all heroes at once.
 with totals as (
  select v.zone,(v.id-1)%3 as province,count(*) as n from roads.venue v
   join roads.account_hero a using(pid) join roads.citizen c using(pid)
   where v.kind='keep' and a.source='campaign' group by 1,2
 ), counts as (
  select z.zone,sum(coalesce(t.n,0)) as n,jsonb_agg(coalesce(t.n,0) order by p.i) as provinces
   from generate_series(0,4) z(zone) cross join generate_series(0,2) p(i)
   left join totals t on t.zone=z.zone and t.province=p.i group by z.zone
 )
 select jsonb_agg(jsonb_build_object('zone',z.zone,'players',z.n,'provinces',z.provinces,
    'clans',(select count(*) from roads.seat138 c where c.zone=z.zone),
    'control',(select jsonb_agg(b.title order by p.i) from generate_series(0,2) p(i)
      left join roads.standings138(monday138-7,z.zone) b on b.province=p.i and b.place=1),
    'ruler',(select to_jsonb(q)-'first_vote' from roads.poll138 q where q.week=monday138-7 and q.zone=z.zone
     order by q.score desc,q.votes desc,q.first_vote limit 1)) order by z.zone)
 into lands138 from counts z;
 if key138='players' then
  select jsonb_agg(roads.castle138(t.pid) order by t.id) into rows138 from (
   select v.pid,v.id from roads.venue v join roads.account_hero a using(pid) join roads.citizen c using(pid)
    where v.kind='keep' and a.source='campaign' and v.zone=zone138
     and (province138<0 or (v.id-1)%3=province138)
    order by v.id offset skip138 limit 9) t;
 elsif key138='kingdoms' then
  -- The road chosen at founding fixes the region, even without a public keep.
  -- Never move an established realm if its founder later registers a castle.
  select jsonb_agg(roads.card121(t.id,me,day138)||jsonb_build_object('province',(t.id-1)%3) order by t.id)
   into rows138 from (
    select d.id from roads.domains121 d where d.kind='kingdom' and d.home=zone138
     and (province138<0 or (d.id-1)%3=province138)
     order by d.id offset skip138 limit 9
   ) t;
 elsif key138='clans' then
  select jsonb_agg(roads.clan138(t.guild) order by t.guild) into rows138 from (
   select l.guild from roads.seat138 l where l.zone=zone138 and (province138<0 or l.province=province138)
    order by l.guild offset skip138 limit 9) t;
 elsif key138='contest' then
  select jsonb_agg(to_jsonb(t) order by t.province,t.place) into rows138 from (
   select * from roads.standings138(monday138,zone138) b where province138<0 or b.province=province138
    order by b.province,b.place offset skip138 limit 9) t;
 elsif key138='election' then
  select jsonb_agg(to_jsonb(t)-'first_vote' order by t.score desc,t.votes desc,t.first_vote) into rows138 from (
   select * from roads.poll138 q where q.week=monday138 and q.zone=zone138
    order by q.score desc,q.votes desc,q.first_vote offset skip138 limit 9) t;
 else
  select jsonb_agg(to_jsonb(t)-'first_vote' order by t.week desc) into rows138 from (
   select distinct on (q.week) q.* from roads.poll138 q where q.week<monday138 and q.zone=zone138
    order by q.week desc,q.score desc,q.votes desc,q.first_vote offset skip138 limit 9) t;
 end if;
 rows138:=coalesce(rows138,'[]'::jsonb);
 return jsonb_build_object('me',me,'day',day138,'week',monday138,'home',home138,'mine',roads.castle138(me),
   'guild',g,'canVote',home138=zone138 and wins138>=1 and myvote is null,'voted',myvote,
   'canContest',g is not null and myclaim is null,'contested',myclaim,'zone',zone138,'province',province138,
   'zones',lands138,'kind',key138,'offset',skip138,'more',jsonb_array_length(rows138)>8,'rows',rows138-8);
exception
 when unique_violation then raise exception 'changed';
 when invalid_text_representation or numeric_value_out_of_range then raise exception 'requirements';
end $atlas$;
revoke all on function public.roads_atlas138(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_atlas138(text,jsonb) to authenticated;
