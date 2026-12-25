-- Automatic world announcements. Keep the ordinary speech sequence and cursors.
-- Only the game triggers below can supply an event tag. No writable API is added.
alter table roads.speech add column event120 text
 check(event120 is null or channel=0);

-- History survives chat expiry, a new life, a rollback or removal from the hall.
create table roads.noted120(
 pid integer not null references roads.player(pid) on delete cascade,
 feat text not null,
 primary key(pid,feat)
);
alter table roads.noted120 enable row level security;
revoke all on table roads.noted120 from public,anon,authenticated;
create unique index one_raid120 on roads.noted120(feat) where feat like 'raid:%';
insert into roads.noted120(pid,feat) select pid,'hall' from roads.legend;

-- Runs under the existing, authorized game operation. Never accept a chat body
-- or an achievement label from a client. A device achievement is informational.
create function roads.announce120() returns trigger
language plpgsql security invoker set search_path='' as $announce120$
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
   phrase:=case when female then 'створила' else 'створив' end||' власний світ, досягнувши найвищого щабля будівництва!';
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
$announce120$;
revoke all on function roads.announce120() from public,anon,authenticated;

-- Update only. Selecting an existing hero or opening the game is silent.
create trigger announce120 after update of frame on roads.campaign for each row
 when (old.frame#>'{state,k}' is distinct from new.frame#>'{state,k}'
   or old.frame#>'{state,road15,marks}' is distinct from new.frame#>'{state,road15,marks}'
   or old.frame#>'{state,road15,chapter}' is distinct from new.frame#>'{state,road15,chapter}'
   or old.frame#>'{state,road15,tier118}' is distinct from new.frame#>'{state,road15,tier118}')
 execute function roads.announce120();
create trigger announce120 after update of state on roads.account_hero for each row
 when (new.source='device' and (old.state->'k' is distinct from new.state->'k'
   or old.state#>'{road15,marks}' is distinct from new.state#>'{road15,marks}'
   or old.state#>'{road15,chapter}' is distinct from new.state#>'{road15,chapter}'
   or old.state#>'{road15,tier118}' is distinct from new.state#>'{road15,tier118}'))
 execute function roads.announce120();
create trigger announce120 after insert on roads.legend for each row execute function roads.announce120();
create trigger announce120 after insert on roads.deed for each row
 when(new.kind='strike' and new.announced and new.n>0) execute function roads.announce120();
create trigger announce120 after insert on roads.saga for each row
 when(new.kind in ('rebirth','fall')) execute function roads.announce120();
create trigger announce120 after insert on roads.raid113 for each row execute function roads.announce120();

-- Preserve existing grants on roads.discuss. System notices are never user posts.
CREATE OR REPLACE FUNCTION roads.discuss(op text, arg jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 me int; z int; person int; ch smallint; msg text; last_id bigint; cursor_id bigint;
begin
 select pid,case when seen>now()-interval '95 seconds' then zone end into me,z
 from roads.player where uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 if op in ('mute','unmute','muted') then
  person:=(arg->>'id')::integer;
  if op='mute' then
   insert into roads.silence values(me,person) on conflict do nothing;
  elsif op='unmute' then
   delete from roads.silence where viewer=me and author=person;
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',p.pid,'name',p.name) order by p.name),'[]')
   from roads.silence x join roads.player p on p.pid=x.author where x.viewer=me);
 end if;
 ch:=case arg->>'room' when 'world' then 0 when 'trade' then 1 when 'help' then 2 when 'city' then 3+z end;
 if ch is null or (ch>=3 and (arg->>'zone')::int is distinct from z) then raise exception 'room_unavailable';end if;
 if op='report' then
   insert into roads.flag13(msg,reporter) select id,me from roads.speech where id=(arg->>'id')::bigint and channel=ch and author<>me and event120 is null on conflict do nothing;
   return '[]'::jsonb;
  elsif op='post' then
  msg:=btrim(regexp_replace(arg->>'body','[[:space:][:cntrl:]]+',' ','g'));
  if msg is null or length(msg) not between 1 and 240 then raise exception 'bad_text';end if;
  perform 1 from roads.player where pid=me for update;
  if exists(select from roads.speech where author=me and event120 is null and posted>now()-interval '4 seconds') then raise exception 'slow';end if;
  if exists(select from roads.speech where author=me and event120 is null and body=msg and posted>now()-interval '45 seconds') then raise exception 'repeat_text';end if;
  insert into roads.speech(channel,author,body,sex,race,profession)
   values(ch,me,msg,null,null,null);
  delete from roads.speech where channel=ch and id in
    (select id from roads.speech where channel=ch order by id desc offset 100 limit 20);
 elsif op='erase' then
  delete from roads.speech where channel=ch and id=(arg->>'id')::bigint and author=me and event120 is null;
  if not found then raise exception 'no_message';end if;
 elsif op is distinct from 'page' then raise exception 'unknown';end if;
 cursor_id:=(arg->>'before')::bigint;
 return (select coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from (
  select m.id,m.author,case when m.event120 is null then p.name else 'Система' end as name,m.body,m.posted,
   m.event120, m.event120 is not null as system,
   (av.face->>'sex')::smallint as sex,(av.face->>'race')::smallint as race,
   (av.face->>'job')::smallint as profession,coalesce((av.face->>'wins')::int,0) as wins,
   (av.face->>'armor')::int as armor,(av.face->>'weapon')::int as weapon
   from roads.speech m join roads.player p on p.pid=m.author
   left join roads.account_hero ah on ah.pid=p.pid
   cross join lateral (select case when ah.source='device' then ah.portrait else p.guise end as face) av
  where m.channel=ch and m.posted>=now()-interval '7 days' and (cursor_id is null or m.id<cursor_id)
   and not exists(select from roads.silence x where x.viewer=me and x.author=m.author)
  order by m.id desc limit 30) t);
end $function$;
