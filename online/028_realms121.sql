-- Shared, persistent atlas. No normal city IDs, campaign turns or exchange balances
-- belong to this economy. Authentication and the selected hero are resolved here.
create function roads.title121(raw text) returns text
language sql immutable strict security invoker set search_path='' as $title$
 select btrim(regexp_replace(translate(raw,$a$'ʼ$a$,'’’'),' +',' ','g'))
$title$;
revoke all on function roads.title121(text) from public,anon,authenticated;

create table roads.domains121(
 id integer generated always as identity primary key,
 founder integer not null references roads.player(pid) on delete cascade,
 kind text not null check(kind in ('kingdom','world')),
 name text not null check(char_length(name) between 3 and 28),
 personal boolean not null,
 home smallint not null check(home between 0 and 4),
 sigil smallint not null check(sigil between 0 and 5),
 law smallint not null check(law between 0 and 2),
 nature smallint not null check(nature between 0 and 2),
 stock integer not null default 5 check(stock between 0 and 100000000),
 collected date, changed date, caravan date,
 rev integer not null default 1,
 unique(founder,kind)
);
create unique index realm_name121 on roads.domains121(lower(name));
create index atlas121 on roads.domains121(kind,id desc);

create table roads.towns121(
 realm integer not null references roads.domains121(id) on delete cascade,
 slot smallint not null check(slot between 1 and 5),
 name text not null check(char_length(name) between 3 and 28),
 race smallint not null check(race between 0 and 5),
 pop integer not null check(pop between 0 and 100000000),
 primary key(realm,slot)
);
create unique index town_name121 on roads.towns121(realm,lower(name));

create table roads.guests121(
 pid integer not null references roads.player(pid) on delete cascade,
 realm integer not null,
 slot smallint,
 worked date,
 primary key(pid,realm),
 foreign key(realm) references roads.domains121(id) on delete cascade,
 foreign key(realm,slot) references roads.towns121(realm,slot) on delete cascade
);
create unique index home121 on roads.guests121(pid) where slot is not null;
create index residents121 on roads.guests121(realm,slot);

create table roads.ties121(
 id integer generated always as identity primary key,
 sender integer not null references roads.domains121(id) on delete cascade,
 recipient integer not null references roads.domains121(id) on delete cascade,
 kind text not null check(kind in ('alliance','empire')),
 status text not null default 'pending' check(status in ('pending','accepted','ended')),
 stamp date not null,
 check(sender<>recipient)
);
create unique index pair121 on roads.ties121(least(sender,recipient),greatest(sender,recipient));
create unique index emperor121 on roads.ties121(recipient) where kind='empire' and status='accepted';
create index outgoing121 on roads.ties121(sender,status);
create index incoming121 on roads.ties121(recipient,status);

alter table roads.domains121 enable row level security;
alter table roads.towns121 enable row level security;
alter table roads.guests121 enable row level security;
alter table roads.ties121 enable row level security;
revoke all on table roads.domains121,roads.towns121,roads.guests121,roads.ties121 from public,anon,authenticated;
revoke all on sequence roads.domains121_id_seq,roads.ties121_id_seq from public,anon,authenticated;

-- Expose only display fields. City and player IDs use different namespaces.
create function roads.card121(subject integer, viewer integer, today121 date) returns jsonb
language sql stable security invoker set search_path='' as $card$
 select jsonb_build_object(
  'id',d.id,'name',d.name,'owner',p.name,'mine',d.founder=viewer,'kind',d.kind,
  'personal',d.personal,'home',d.home,'sigil',d.sigil,'nature',d.nature,'law',d.law,
  'cities',t.n,'residents',t.population,'capital',t.capital,'rev',d.rev,
  'caravan',coalesce(d.caravan=today121,false),
  'empire',(select head.name from roads.ties121 e join roads.domains121 head on head.id=e.sender
   where e.kind='empire' and e.status='accepted' and d.id in (e.sender,e.recipient) limit 1))
 from roads.domains121 d join roads.player p on p.pid=d.founder
 cross join lateral (select count(*) as n,sum(pop) as population,max(name) filter(where slot=1) as capital
  from roads.towns121 c where c.realm=d.id) t
 where d.id=subject
$card$;
revoke all on function roads.card121(integer,integer,date) from public,anon,authenticated;

-- Only server-issued creations can post a founding notice. Keep the 100 message limit.
create function roads.founded121() returns trigger
language plpgsql security invoker set search_path='' as $founded$
declare nick text;
begin
 select name into strict nick from roads.player where pid=new.founder;
 insert into roads.speech(channel,author,body,event120)
 values(0,new.founder,case when new.personal then 'Особиста пригода · ' else '' end||
   nick||case when new.kind='world' then ' відкриває портал у новий світ «' else ' засновує королівство «' end||
   new.name||'»!',case when new.kind='world' then 'creation' else 'kingdom' end);
 delete from roads.speech where channel=0 and id in
  (select id from roads.speech where channel=0 order by id desc offset 100 limit 20);
 return new;
exception when others then
 raise warning 'Founding notice failed (%)',sqlstate;
 return new;
end
$founded$;
revoke all on function roads.founded121() from public,anon,authenticated;
create trigger founded121 after insert on roads.domains121 for each row execute function roads.founded121();

create function roads.lands121(op text,arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $lands$
declare
 who integer; picked text; hero jsonb; personal121 boolean; wins integer; race121 integer;
 today121 date:=roads.today(); dest integer; src integer; slot121 int;
 d roads.domains121; origin roads.domains121; tie121 roads.ties121;
 mode121 text; realm_name text; city_name text; needle text; start121 integer;
 terrain int; rule121 int; city_count int; extra integer; result121 jsonb; entries jsonb;
 vfield text; changing boolean;
begin
 if op is null or op not in ('list','view','enter','create','develop','town','edit','help','settle','leave','trade','offer','accept','end')
    or jsonb_typeof(arg) is distinct from 'object' or octet_length(arg::text)>2048 then raise exception 'invalid121';end if;
 changing:=op not in ('list','view');
 select pid into who from roads.player where uid=auth.uid();
 if who is null then raise exception 'profile';end if;
 if changing then perform 1 from roads.player where pid=who for update;end if;
 select a.source,case a.source when 'device' then a.state when 'campaign' then c.frame->'state' end
 into picked,hero from roads.account_hero a left join roads.campaign c on c.pid=a.pid where a.pid=who;
 if picked is null or hero->>'k' is null or hero->>'r' is null then raise exception 'profile';end if;
 personal121:=picked='device'; wins:=(hero->>'k')::integer; race121:=(hero->>'r')::integer;
 foreach vfield in array array['id','from','offset','sigil','home','nature','law','race','slot','tie','rev'] loop
  if arg?vfield and coalesce(arg->>vfield,'') !~ '^(0|[1-9][0-9]{0,8})$' then raise exception 'invalid121';end if;
 end loop;
 mode121:=arg->>'kind';
 if op in ('create','list') and coalesce(mode121,'') not in ('kingdom','world') then raise exception 'invalid121';end if;
 if op in ('create','town') then
  if jsonb_typeof(arg->'name') is distinct from 'string' or coalesce((arg->>'race')::int,-1) not between 0 and 5
     or (op='create' and jsonb_typeof(arg->'capital') is distinct from 'string') then raise exception 'invalid121';end if;
  realm_name:=roads.title121(arg->>'name');
  city_name:=case when op='town' then realm_name else roads.title121(arg->>'capital') end;
  foreach vfield in array array[realm_name,city_name] loop
   if vfield!~'^[a-zA-ZА-Яа-яІіЇїЄєҐґŁłĄąĆćĘęŃńÓóŚśŹźŻżÄäÖöÜüß][a-zA-ZА-Яа-яІіЇїЄєҐґŁłĄąĆćĘęŃńÓóŚśŹźŻżÄäÖöÜüß0-9 ’-]{2,27}$'
     then raise exception 'name121';end if;
  end loop;
 end if;
 if op in ('edit','create') then
  terrain:=(arg->>'nature')::int;rule121:=(arg->>'law')::int;
  if coalesce(terrain,-1) not between 0 and 2 or coalesce(rule121,-1) not between 0 and 2 then raise exception 'invalid121';end if;
 end if;

 if op='create' then
  if wins<(case when mode121='world' then 200 else 30 end) then raise exception 'rank121';end if;
  if coalesce((arg->>'home')::int,-1) not between 0 and 4 or coalesce((arg->>'sigil')::int,-1) not between 0 and 5 then raise exception 'invalid121';end if;
  if wins<100 and terrain<>((arg->>'home')::int%3) then raise exception 'nature121';end if;
  if exists(select from roads.domains121 where founder=who and kind=mode121) then raise exception 'founded121';end if;
  insert into roads.domains121(founder,kind,name,personal,home,sigil,law,nature)
   values(who,mode121,realm_name,personal121,(arg->>'home')::int,(arg->>'sigil')::int,rule121,terrain)
   on conflict do nothing returning id into dest;
  if dest is null then raise exception 'taken121';end if;
  insert into roads.towns121(realm,slot,name,race,pop) values(dest,1,city_name,(arg->>'race')::int,25);
 elsif op='list' then
  start121:=coalesce((arg->>'offset')::int,0);
  needle:=lower(roads.title121(coalesce(arg->>'q','')));
  if length(needle)>60 then raise exception 'invalid121';end if;
  select coalesce(jsonb_agg(roads.card121(t.id,who,today121) order by t.id desc),'[]') into entries
   from (select x.id from roads.domains121 x join roads.player p on p.pid=x.founder
    where x.kind=mode121 and (needle='' or strpos(lower(x.name),needle)>0 or strpos(lower(p.name),needle)>0
       or exists(select from roads.towns121 tc where tc.realm=x.id and strpos(lower(tc.name),needle)>0))
    order by x.id desc offset start121 limit 7) t;
 else
  dest:=(arg->>'id')::integer;
  if op in ('offer','trade') then
   src:=(arg->>'from')::int;
   if src is null or src=dest then raise exception 'invalid121';end if;
  elsif op in ('accept','end') then
   select * into tie121 from roads.ties121 where id=(arg->>'tie')::int and dest in(sender,recipient) and status<>'ended';
   if not found then raise exception 'changed121';end if;
   src:=case when dest=tie121.sender then tie121.recipient else tie121.sender end;
  end if;
  -- Every operation on a pair takes domain locks in the same order.
  if changing then
   perform id from roads.domains121 where id in(dest,src) order by id for update;
  end if;
  select * into d from roads.domains121 where id=dest;
  if not found then raise exception 'missing121';end if;
  if src is not null then
   select * into origin from roads.domains121 where id=src;
   if not found or origin.founder=d.founder then raise exception 'invalid121';end if;
  end if;
  if op in ('develop','town','edit','accept','end') and d.founder<>who then raise exception 'owner121';end if;
  if op in ('settle','help','leave','trade','offer') and d.founder=who then raise exception 'guest121';end if;
  if op in ('trade','offer') and origin.founder<>who then raise exception 'owner121';end if;
  if op not in ('view','enter') and ((arg->>'rev') is distinct from d.rev::text or (arg->>'day') is distinct from today121::text) then raise exception 'changed121';end if;
  if op in ('settle','leave') and coalesce(arg->>'residence','0')<>coalesce(
     (select g.realm::text from roads.guests121 g where g.pid=who and g.slot is not null),'0') then raise exception 'changed121';end if;
  if op in ('develop','help','settle') then
   slot121:=coalesce((arg->>'slot')::int,1);
   if not exists(select from roads.towns121 where realm=dest and slot=slot121) then raise exception 'town121';end if;
  end if;
  if d.founder<>who and op in ('enter','settle','help') then
   insert into roads.guests121(pid,realm) values(who,dest) on conflict do nothing;
  end if;
  if op='develop' then
   if d.collected=today121 then raise exception 'day121';end if;
   select count(*) into city_count from roads.towns121 where realm=dest;
   update roads.towns121 set pop=least(100000000,pop+10+(d.law=0)::int*6+(d.nature=0)::int*4)
    where realm=dest and slot=slot121;
   update roads.domains121 set collected=today121,
    stock=least(100000000,stock+5*city_count+(law=1)::int*3+(nature=1)::int*2) where id=dest;
  elsif op='town' then
   select count(*) into city_count from roads.towns121 where realm=dest;
   if city_count>=(case when d.kind='kingdom' then 3 else 5 end) then raise exception 'limit121';end if;
   if d.stock<10 then raise exception 'stock121';end if;
   insert into roads.towns121(realm,slot,name,race,pop) values(dest,city_count+1,city_name,(arg->>'race')::int,10)
    on conflict do nothing;
   if not found then raise exception 'taken121';end if;
   update roads.domains121 set stock=stock-10 where id=dest;
  elsif op='edit' then
   if d.changed=today121 then raise exception 'day121';end if;
   if terrain<>d.nature and wins<100 then raise exception 'nature121';end if;
   if d.nature=terrain and d.law=rule121 then raise exception 'unchanged121';end if;
   update roads.domains121 set nature=terrain,law=rule121,changed=today121 where id=dest;
  elsif op='help' then
   update roads.guests121 set worked=today121 where pid=who and realm=dest and worked is distinct from today121;
   if not found then raise exception 'day121';end if;
   update roads.towns121 set pop=least(100000000,pop+2) where realm=dest and slot=slot121;
   update roads.domains121 set stock=least(100000000,stock+2) where id=dest;
  elsif op='settle' then
   update roads.guests121 set slot=null where pid=who and slot is not null;
   update roads.guests121 set slot=slot121 where pid=who and realm=dest;
  elsif op='leave' then
   update roads.guests121 set slot=null where pid=who and realm=dest and slot is not null;
   if not found then raise exception 'changed121';end if;
  elsif op='trade' then
   if origin.caravan=today121 then raise exception 'caravan121';end if;
   extra:=case when exists(select from roads.ties121 where status='accepted' and sender in(src,dest) and recipient in(src,dest)) then 2 else 0 end;
   update roads.domains121 set stock=least(100000000,stock+3+(law=2)::int*2+(nature=2)::int*2+extra),
    caravan=case when id=src then today121 else caravan end where id in (src,dest);
  elsif op='offer' then
   if coalesce(mode121,'') not in ('alliance','empire') then raise exception 'invalid121';end if;
   if mode121='empire' and (wins<35 or d.kind<>'kingdom' or origin.kind<>'kingdom') then raise exception 'empire121';end if;
   if mode121='empire' and exists(select from roads.ties121 where kind='empire' and status='accepted'
       and (recipient=src or (dest in(sender,recipient)))) then raise exception 'union121';end if;
   delete from roads.ties121 where sender in(src,dest) and recipient in(src,dest) and status='ended' and stamp<today121;
   insert into roads.ties121(sender,recipient,kind,stamp) values(src,dest,mode121,today121) on conflict do nothing;
   if not found then raise exception 'tie121';end if;
  elsif op in ('accept','end') then
   select * into tie121 from roads.ties121 where id=(arg->>'tie')::int and status<>'ended' for update;
   if not found then raise exception 'changed121';end if;
   if op='accept' then
    if tie121.recipient<>dest or tie121.status<>'pending' then raise exception 'changed121';end if;
    if tie121.kind='empire' and exists(select from roads.ties121 where kind='empire' and status='accepted'
         and (recipient=src or dest in(sender,recipient))) then raise exception 'union121';end if;
   end if;
   update roads.ties121 set status=case when op='accept' then 'accepted' else 'ended' end,stamp=today121 where id=tie121.id;
  end if;
  if op in ('edit','town','develop','help','settle','leave','trade','offer','accept','end') then
   update roads.domains121 set rev=rev+1 where id in(dest,src);
  end if;
 end if;

 result121:=jsonb_build_object('me',who,'day',today121,'race',race121,'wins',wins,'personal',personal121,
  'mine',coalesce((select jsonb_agg(roads.card121(x.id,who,today121) order by x.kind) from roads.domains121 x where x.founder=who),'[]'::jsonb),
  'residence',(select jsonb_build_object('id',x.id,'kind',x.kind,'name',x.name,'slot',g.slot,'city',t.name)
    from roads.guests121 g join roads.domains121 x on x.id=g.realm
    join roads.towns121 t on t.realm=g.realm and t.slot=g.slot where g.pid=who and g.slot is not null));
 if op='list' then
  return result121||jsonb_build_object('rows',entries-6,'more',jsonb_array_length(entries)>6);
 end if;
 select * into strict d from roads.domains121 where id=dest;
 return result121||jsonb_build_object('realm',roads.card121(dest,who,today121)||jsonb_build_object(
  'stock',d.stock,'collected',coalesce(d.collected=today121,false),'changed',coalesce(d.changed=today121,false),
  'visitors',(select count(*) from roads.guests121 where realm=dest),
  'subjects',(select count(*) from roads.guests121 where realm=dest and slot is not null),
  'reserved',exists(select from roads.guests121 where realm=dest and pid=who and slot is not null),
  'worked',exists(select from roads.guests121 where realm=dest and pid=who and worked=today121),
  'towns',(select jsonb_agg(jsonb_build_object('slot',t.slot,'name',t.name,'race',t.race,'pop',t.pop,
   'subjects',(select count(*) from roads.guests121 g where g.realm=dest and g.slot=t.slot)) order by t.slot)
   from roads.towns121 t where t.realm=dest),
  'ties',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'other',x.id,'name',x.name,
   'kind',e.kind,'outgoing',e.sender=dest,'accepted',e.status='accepted') order by e.id desc)
   from roads.ties121 e join roads.domains121 x on x.id=case when e.sender=dest then e.recipient else e.sender end
   where dest in (e.sender,e.recipient) and e.status<>'ended' and (d.founder=who or x.founder=who)),'[]'::jsonb)
 ));
end
$lands$;
revoke all on function roads.lands121(text,jsonb) from public,anon,authenticated;
grant execute on function roads.lands121(text,jsonb) to authenticated;

create function public.roads_realms121(op text,arg jsonb default '{}'::jsonb) returns jsonb
language sql security invoker set search_path='' as $api$ select roads.lands121(op,arg) $api$;
revoke all on function public.roads_realms121(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_realms121(text,jsonb) to authenticated;

-- Maxing out the earlier private residence is distinct from founding a public world.
CREATE OR REPLACE FUNCTION roads.announce120()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
 actor text;
 other_name text;
 kind text;
 phrase text;
 award text;
 female boolean;
 personal boolean:=false;
 prior jsonb;
 hero jsonb;
 prev_wins integer;
 wins integer;
 thresholds constant integer[]:=array[1,10,30,50,70,100,150,200];
begin
 if tg_table_name in ('campaign','account_hero') then
  personal:=tg_table_name='account_hero';
  if personal then
   if old.source<>'device' or new.source<>'device' then return new;end if;
   prior:=old.state;
   hero:=new.state;
  else
   prior:=old.frame->'state';
   hero:=new.frame->'state';
  end if;
  if prior->>'k' is null or hero->>'k' is null then return new;end if;
  prev_wins:=(prior->>'k')::int;
  wins:=(hero->>'k')::int;
  female:=hero->>'sex70'='1';
  if wins<>prev_wins then
   -- Remember existing milestones quietly, including a restored or imported save.
   if wins=prev_wins+1 and wins=any(thresholds)
     and (not personal or (prior->>'l'='15' and hero->>'l'='1')) then
    kind:='dragon:'||wins;
   end if;
   insert into roads.noted120(pid,feat)
    select new.pid,'dragon:'||n from unnest(thresholds) n
    where n<=greatest(wins,prev_wins) and ('dragon:'||n) is distinct from kind
    on conflict do nothing;
   if kind is null then return new;end if;
   if wins=1 then
    phrase:=case when female then 'здолала' else 'здолав' end||' свого першого дракона!';
   else
    award:=case wins
     when 10 then case when female then 'Лицарка корони' else 'Лицар корони' end
     when 30 then case when female then 'Королева' else 'Король' end
     when 50 then case when female then 'Драконобориця' else 'Драконоборець' end
     when 70 then 'Жива легенда'
     when 100 then case when female then 'Напівбогиня' else 'Напівбог' end
     when 150 then case when female then 'Архонтка' else 'Архонт' end
     when 200 then case when female then 'Богиня' else 'Бог' end end;
    phrase:=case when female then 'здолала ' else 'здолав ' end||wins||' драконів і '||
     case when female then 'здобула' else 'здобув' end||' звання «'||award||'»!';
   end if;
  elsif wins>=200 and hero#>>'{road15,tier118}'='29' and prior#>>'{road15,tier118}'='28' then
   kind:='world';
   phrase:=case when female then 'збудувала' else 'збудував' end||' божественну резиденцію найвищого рівня!';
  elsif hero#>>'{road15,chapter}'='6' and hero#>>'{road15,marks}'='63'
    and (prior#>>'{road15,chapter}'='5' or prior#>>'{road15,marks}' in ('31','47','55','59','61','62')) then
   kind:='faces';
   phrase:=case when female then 'здобула' else 'здобув' end||' визнання всіх шести народів. «Шість облич, одна душа»!';
  else return new;
  end if;
 elsif tg_table_name='legend' then
  kind:='hall';
  phrase:=case when new.sex=1 then 'увійшла' else 'увійшов' end||' до Зали легенд!';
 elsif tg_table_name='deed' then
  kind:='boss:'||new.day;
  phrase:='завдає останнього удару. Світового боса переможено!';
 elsif tg_table_name='saga' then
  if new.kind='fall' then
   kind:='fall:'||new.day;
   phrase:='завдає вирішального удару в битві за трон. Бога повалено!';
  else
   kind:='rebirth:'||new.day;
   phrase:='залишає божественний трон і починає нове життя!';
  end if;
 elsif tg_table_name='raid113' then
  -- The second distinct player role wins the shared raid. Do not credit
  -- hired reinforcements to a player who joins after the victory.
  kind:='raid:'||new.day;
  perform pg_advisory_xact_lock(120,new.day-date '2000-01-01');
  if exists(select from roads.noted120 where feat=kind and feat like 'raid:%')
   or exists(select from roads.support115 where day=new.day) then return new;end if;
  select p.name into other_name from roads.raid113 r join roads.player p using(pid)
   where r.day=new.day and r.pid<>new.pid and r.role<>new.role
   order by r.joined,r.pid limit 1;
  if other_name is null then return new;end if;
  phrase:='і '||other_name||' об’єднали сили. Дракона п’яти міст здолано!';
 else return new;
 end if;

 insert into roads.noted120(pid,feat) values(new.pid,kind) on conflict do nothing;
 if not found then return new;end if;
 select name into strict actor from roads.player where pid=new.pid;
 insert into roads.speech(channel,author,body,event120)
  values(0,new.pid,case when personal then 'Особиста пригода · ' else '' end||actor||' '||phrase,split_part(kind,':',1));
 delete from roads.speech where channel=0 and id in
   (select id from roads.speech where channel=0 order by id desc offset 100 limit 20);
 return new;
exception when others then
 -- A chat failure must not roll back a hero save or a shared battle.
 -- The implicit subtransaction also discards any deduplication key on failure.
 raise warning 'Announcement failed (%) on %',sqlstate,tg_table_name;
 return new;
end
$function$;
revoke all on function roads.announce120() from public,anon,authenticated;
