-- The server assigns the author and the city. Avatar attributes are cosmetic.
create table roads.speech(
 id bigint generated always as identity primary key,
 channel smallint not null check(channel between 0 and 7),
 author int not null references roads.player(pid) on delete cascade,
 body text not null check(char_length(body) between 1 and 240),
 posted timestamptz not null default now(),
 sex smallint check(sex in (0,1)), race smallint check(race between 0 and 5),
 profession smallint check(profession between 0 and 2)
);
create index speech_page on roads.speech(channel,id desc);
create index speech_person on roads.speech(author,posted desc);
create table roads.silence(
 viewer int references roads.player(pid) on delete cascade,
 author int references roads.player(pid) on delete cascade,
 primary key(viewer,author),check(viewer<>author)
);
create index silence_person on roads.silence(author);
alter table roads.speech enable row level security;
alter table roads.silence enable row level security;
revoke all on roads.speech, roads.silence from public,anon,authenticated;
create function roads.discuss(op text,arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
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
 if op='post' then
  msg:=btrim(regexp_replace(arg->>'body','[[:space:][:cntrl:]]+',' ','g'));
  if msg is null or length(msg) not between 1 and 240 then raise exception 'bad_text';end if;
  perform 1 from roads.player where pid=me for update;
  if exists(select from roads.speech where author=me and posted>now()-interval '4 seconds') then raise exception 'slow';end if;
  if exists(select from roads.speech where author=me and body=msg and posted>now()-interval '45 seconds') then raise exception 'repeat_text';end if;
  insert into roads.speech(channel,author,body,sex,race,profession)
   values(ch,me,msg,(arg->>'sex')::smallint,(arg->>'race')::smallint,(arg->>'profession')::smallint);
  delete from roads.speech where channel=ch and id in
    (select id from roads.speech where channel=ch order by id desc offset 100 limit 20);
 elsif op='erase' then
  delete from roads.speech where channel=ch and id=(arg->>'id')::bigint and author=me;
  if not found then raise exception 'no_message';end if;
 elsif op is distinct from 'page' then raise exception 'unknown';end if;
 cursor_id:=(arg->>'before')::bigint;
 return (select coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from (
  select m.id,m.author,p.name,m.body,m.posted,m.sex,m.race,m.profession
  from roads.speech m join roads.player p on p.pid=m.author
  where m.channel=ch and (cursor_id is null or m.id<cursor_id)
   and not exists(select from roads.silence x where x.viewer=me and x.author=m.author)
  order by m.id desc limit 30) t);
end $$;
revoke all on function roads.discuss(text,jsonb) from public,anon;
grant execute on function roads.discuss(text,jsonb) to authenticated;
create function public.roads_chat(op text,arg jsonb default '{}') returns jsonb
language sql security invoker set search_path='' as $$select roads.discuss(op,arg)$$;
revoke all on function public.roads_chat(text,jsonb) from public,anon;
grant execute on function public.roads_chat(text,jsonb) to authenticated;
