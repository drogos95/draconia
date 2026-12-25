-- Public profiles keep their old family ID. Only allow compatible, unlocked lineages.
create or replace function roads.card118(subject_id integer)
returns jsonb language sql stable strict set search_path='' as $card$
 with chosen as (
  select case when a.source='device' then a.portrait else p.guise end as face,
         case when a.source='device' then a.state else coalesce(c.frame->'state','{}') end as hero
  from roads.player p left join roads.account_hero a on a.pid=p.pid
  left join roads.campaign c on c.pid=p.pid where p.pid=subject_id
 )
 select roads.portrait118(face-'lineage121',hero) ||
        coalesce((select jsonb_build_object('lineage121',id) from
          (values(6,4,3),(7,3,4),(8,0,6),(9,1,7),(10,2,8),(11,0,10),
                 (12,1,12),(13,4,14),(14,5,16),(15,5,20),(16,3,26),(17,3,35)) v(id,family,gate)
         where hero->'lineage121'=to_jsonb(id) and face->'race'=to_jsonb(family)
           and case when face->>'wins' ~ '^[0-9]{1,9}$' then (face->>'wins')::int>=gate else false end),'{}')
 from chosen
$card$;
revoke all on function roads.card118(integer) from public,anon,authenticated;

-- Fixed editorial categories only. No free text from saves or account fields.
create table roads.edition122(
 id bigint generated always as identity primary key,
 pid integer not null references roads.player(pid) on delete cascade,
 issue date not null default roads.today(),
 posted timestamptz not null default now(),
 zone smallint not null check(zone between 0 and 4),
 story text not null check(story in('wake','lost','teacher','returned','beast','journey','vault','dragon','land')),
 n integer not null default 0, personal boolean not null default false,
 unique(pid,issue,story)
);
create index issues122 on roads.edition122(issue desc,id desc);
alter table roads.edition122 enable row level security;
revoke all on roads.edition122 from public,anon,authenticated;
revoke all on sequence roads.edition122_id_seq from public,anon,authenticated;

create function roads.report122() returns trigger language plpgsql security invoker set search_path='' as $report$
declare
 before122 jsonb; after122 jsonb; local122 boolean:=tg_table_name='account_hero';
 event122 text; val122 int:=0; city122 int;
begin
 if local122 then
  if new.source is distinct from 'device' or old.source is distinct from 'device' then return new;end if;
  before122:=old.state;after122:=new.state;
 else
  before122:=old.frame->'state';after122:=new.frame->'state';
 end if;
 if before122->>'zone' is null or after122->>'zone' is null then return new;end if;
 city122:=(before122->>'zone')::int;
 if after122->'k' is distinct from before122->'k' then
  val122:=(after122->>'k')::int;
  if val122 is distinct from (before122->>'k')::int+1 or after122->>'l'<>'1'
      or before122->>'l'<>'15' then return new;end if;
  event122:='dragon';
  if val122 in (250,300,400,500,600,680,750,850,1000) then
   insert into roads.noted120(pid,feat) values(new.pid,'ascend:'||val122) on conflict do nothing;
   if found then
    insert into roads.speech(channel,author,body,event120)
    select 0,new.pid,(case when local122 then 'Особиста пригода · ' else '' end)||p.name||' · '||val122||
      ' перемог над драконами! Нове звання — «'||(case val122
       when 250 then case when after122->>'sex70'='1' then 'Вартова світанку' else 'Вартовий світанку' end when 300 then case when after122->>'sex70'='1' then 'Зоряна зодча' else 'Зоряний зодчий' end when 400 then case when after122->>'sex70'='1' then 'Хранителька часу' else 'Хранитель часу' end
       when 500 then case when after122->>'sex70'='1' then 'Владичиця небес' else 'Владика небес' end when 600 then case when after122->>'sex70'='1' then 'Ткаля доль' else 'Ткач доль' end when 680 then case when after122->>'sex70'='1' then 'Прародителька богів' else 'Прародитель богів' end
       when 750 then case when after122->>'sex70'='1' then 'Володарка сузір’їв' else 'Володар сузір’їв' end when 850 then case when after122->>'sex70'='1' then 'Творчиня епох' else 'Творець епох' end else 'Душа Драконії' end)||'».','dragon'
    from roads.player p where p.pid=new.pid;
    delete from roads.speech where channel=0 and id in
     (select id from roads.speech where channel=0 order by id desc offset 100 limit 20);
   end if;
  end if;
 elsif before122#>>'{e,mentor}'='true' and after122->>'e' is null and after122->>'msg'='lost' then
  event122:='teacher';
 elsif after122->>'dead'='true' and before122->>'dead' is distinct from 'true' then
  event122:='lost';
 elsif before122->>'dead'='true' and after122->>'dead'='false' then
  event122:=case when after122->>'reprieve'='true' then 'wake' else 'returned' end;
 elsif after122->>'rareCount' ~ '^[0-9]{1,9}$' and (after122->>'rareCount')::int=coalesce((before122->>'rareCount')::int,0)+1 then
  event122:='beast';
 elsif after122->>'beacons' in ('1','2','3','4','5') and (after122->>'beacons')::int>coalesce((before122->>'beacons')::int,0) then
  event122:='vault';val122:=(after122->>'beacons')::int;
 elsif after122->>'journalCount122' ~ '^[0-9]{1,9}$' and
    (after122->>'journalCount122')::int=coalesce((before122->>'journalCount122')::int,0)+1 then
  event122:='journey';
  if before122#>>'{story121,id}' ~ '^([0-9]|1[0-4])$' then city122:=(before122#>>'{story121,id}')::int/3;end if;
 end if;
 if event122 is null then return new;end if;
 insert into roads.edition122(pid,zone,story,n,personal) values(new.pid,city122,event122,val122,local122)
 on conflict(pid,issue,story) do update set n=excluded.n,posted=now(),zone=excluded.zone,personal=excluded.personal
 where excluded.story='dragon' and excluded.n>roads.edition122.n;
 delete from roads.edition122 where id in(select id from roads.edition122 where issue<roads.today()-28 order by issue limit 16);
 return new;
exception when others then raise warning 'Optional news unavailable (%)',sqlstate;return new;
end
$report$;
revoke all on function roads.report122() from public,anon,authenticated;
create trigger report122 after update of frame on roads.campaign for each row execute function roads.report122();
create trigger report122 after update of state on roads.account_hero for each row execute function roads.report122();

-- Each town controls the three adjoining plots in its own realm.
create table roads.province122(
 realm integer not null,slot smallint not null, plot smallint not null check(plot between 0 and 2),
 primary key(realm,slot,plot),foreign key(realm,slot) references roads.towns121(realm,slot) on delete cascade
);
create table roads.trail122(
 pid integer references roads.player(pid) on delete cascade, realm integer,slot smallint,plot smallint,
 stamp date not null,primary key(pid,realm),
 foreign key(realm,slot,plot) references roads.province122(realm,slot,plot) on delete cascade
);
alter table roads.province122 enable row level security;
alter table roads.trail122 enable row level security;
revoke all on roads.province122, roads.trail122 from public,anon,authenticated;

create function roads.atlas122(op text,arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $atlas$
declare
 who int; day122 date:=roads.today(); dest int; num int; pick int; result jsonb; target roads.domains121;
begin
 if op in ('claim122','explore122') then
  if jsonb_typeof(arg) is distinct from 'object' or octet_length(arg::text)>2048 or
   coalesce(arg->>'id','')!~'^[1-9][0-9]{0,8}$' or coalesce(arg->>'slot','')!~'^[1-5]$'
   or coalesce(arg->>'plot','')!~'^[0-2]$' then raise exception 'invalid121';end if;
  select pid into strict who from roads.player where uid=auth.uid() for update;
  dest:=(arg->>'id')::int;num:=(arg->>'slot')::int;pick:=(arg->>'plot')::int;
  select * into strict target from roads.domains121 where id=dest for update;
  if arg->>'day' is distinct from day122::text or arg->>'rev' is distinct from target.rev::text then raise exception 'changed121';end if;
  if not exists(select from roads.towns121 t where t.realm=dest and t.slot=num) or coalesce(pick,-1) not between 0 and 2 then raise exception 'town121';end if;
  if op='claim122' then
   if who<>target.founder then raise exception 'owner121';end if;
   if target.stock<5 then raise exception 'stock121';end if;
   insert into roads.province122 values(dest,num,pick) on conflict do nothing;
   if not found then raise exception 'changed121';end if;
   update roads.domains121 set stock=stock-5,rev=rev+1 where id=dest;
   update roads.towns121 set pop=least(100000000,pop+5) where realm=dest and slot=num;
   insert into roads.edition122(pid,zone,story,personal) values(who,target.home,'land',target.personal) on conflict do nothing;
  else
   if who=target.founder then raise exception 'guest121';end if;
   if not exists(select from roads.province122 p where p.realm=dest and p.slot=num and p.plot=pick) then raise exception 'town121';end if;
   insert into roads.trail122 values(who,dest,num,pick,day122) on conflict(pid,realm) do update
    set slot=num,plot=pick,stamp=day122 where roads.trail122.stamp<day122;
   if not found then raise exception 'day121';end if;
   update roads.towns121 set pop=least(100000000,pop+(array[4,0,2])[1+pick]) where realm=dest and slot=num;
   update roads.domains121 set stock=least(100000000,stock+(array[0,2,1])[1+pick]),rev=rev+1 where id=dest;
  end if;
  result:=roads.lands121('view',jsonb_build_object('id',dest));
 else
  result:=roads.lands121(op,arg);
 end if;
 if not result?'realm' then return result;end if;
 dest:=(result#>>'{realm,id}')::int;
 return result||jsonb_build_object('plots',coalesce((select jsonb_agg(p.slot*10+p.plot order by p.slot,p.plot) from roads.province122 p where p.realm=dest),'[]'),
  'path',(select t.slot*10+t.plot from roads.trail122 t where t.realm=dest and t.pid=(result->>'me')::int and stamp=day122));
end
$atlas$;
revoke all on function roads.atlas122(text,jsonb) from public,anon,authenticated;
grant execute on function roads.atlas122(text,jsonb) to authenticated;
create or replace function public.roads_realms121(op text,arg jsonb default '{}'::jsonb) returns jsonb
language sql security invoker set search_path='' as $api$ select roads.atlas122(op,arg) $api$;
revoke all on function public.roads_realms121(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_realms121(text,jsonb) to authenticated;

create function roads.paper122(op text,arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $paper$
declare
 who int; d date:=roads.today(); z int:=(arg->>'zone')::int; rows122 jsonb;
begin
 select pid into strict who from roads.player where uid=auth.uid();
 if op is distinct from 'read' or z not between 0 and 4 then raise exception 'invalid';end if;
 select coalesce(jsonb_agg(v),'[]') into rows122 from (
  select u.name,u.issue,u.story,u.zone,u.n,u.personal from (
   select distinct on (x.pid) x.pid,p.name,x.issue,x.posted,x.story,x.zone,x.n,x.personal
    from roads.edition122 x join roads.player p on p.pid=x.pid
    where x.issue between d-6 and d and (z is null or x.zone=z)
    and not exists(select from roads.silence s where s.viewer=who and s.author=x.pid)
    order by x.pid,x.posted desc,x.id desc
  ) u order by posted desc limit 12
 ) v;
 return jsonb_build_object('day',d,'rows',rows122,'legends',coalesce((select jsonb_agg(t) from (
  select (s.posted at time zone 'Europe/Kyiv')::date as issue,s.body from roads.speech s where s.channel=0 and s.event120 is not null
  and s.posted>=now()-interval '7 days'
  and not exists(select from roads.silence e where e.author=s.author and e.viewer=who)
  order by s.id desc limit 5) t),'[]'));
end
$paper$;
revoke all on function roads.paper122(text,jsonb) from public,anon,authenticated;
grant execute on function roads.paper122(text,jsonb) to authenticated;
create function public.roads_paper122(op text,arg jsonb default '{}'::jsonb) returns jsonb
language sql security invoker set search_path='' as $api$ select roads.paper122(op,arg) $api$;
revoke all on function public.roads_paper122(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_paper122(text,jsonb) to authenticated;
