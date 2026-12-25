-- 1.23.0 after 030. Keep the six family IDs and all existing saves.
-- A public portrait is never evidence of a lineage by itself. Select the same
-- source for both records and validate the unlock against both win counters.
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
                 (12,1,12),(13,4,14),(14,5,16),(15,5,20),(16,3,26),(17,3,35),
                 (18,0,3)) v(id,family,gate)
         where hero->'lineage121'=to_jsonb(id)
           and hero->'r'=to_jsonb(family) and face->'race'=to_jsonb(family)
           and jsonb_typeof(hero->'k')='number'
           and case when hero->>'k' ~ '^[0-9]{1,9}$' then (hero->>'k')::int>=gate else false end
           and case when face->>'wins' ~ '^[0-9]{1,9}$' then (face->>'wins')::int>=gate else false end),'{}')
 from chosen where jsonb_typeof(face)='object'
$card$;
revoke all on function roads.card118(integer) from public,anon,authenticated;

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
   av.face->'lineage121' as "lineage121",
   (av.face->>'job')::smallint as profession,coalesce((av.face->>'wins')::int,0) as wins,
   (av.face->>'armor')::int as armor,(av.face->>'weapon')::int as weapon
   from roads.speech m join roads.player p on p.pid=m.author
   cross join lateral roads.card118(p.pid) av(face)
  where m.channel=ch and m.posted>=now()-interval '7 days' and (cursor_id is null or m.id<cursor_id)
   and not exists(select from roads.silence x where x.viewer=me and x.author=m.author)
  order by m.id desc limit 30) t);
end $function$;
