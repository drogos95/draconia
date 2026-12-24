-- No import path from roads.snapshot (unverified, owner-only backups).
create table roads.campaign(
 pid integer primary key references roads.player(pid) on delete cascade,
 rev bigint not null check(rev>0),
 frame jsonb not null check(octet_length(frame::text)<800000),
 changed timestamptz not null default clock_timestamp()
);
alter table roads.campaign enable row level security;
revoke all on roads.campaign from public,anon,authenticated;
create function public.roads_frame(owner_id uuid, expected bigint default null, next_frame jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 p integer; current_frame roads.campaign; hero jsonb; appearance jsonb; city int;
begin
 select pid into strict p from roads.player where uid=owner_id for update;
 select * into current_frame from roads.campaign where pid=p;
 if next_frame is null then
  return jsonb_build_object('rev',coalesce(current_frame.rev,0),'frame',current_frame.frame);
 end if;
 if expected is distinct from coalesce(current_frame.rev,0) then raise exception 'stale';end if;
 if current_frame.changed>clock_timestamp()-interval '100 milliseconds' then raise exception 'slow';end if;
 hero:=next_frame->'state';
 appearance:=next_frame->'look';
 city:=(hero->>'zone')::int;
 if (city between 0 and 4 and (hero->>'l')::int between 1 and 15
   and (hero->>'k')::int between coalesce((current_frame.frame#>>'{state,k}')::int,0)
     and coalesce((current_frame.frame#>>'{state,k}')::int+1,0)
   and (hero->>'g')::bigint>=0 and (hero->>'turns')::int>=0
   and appearance->'wins'=hero->'k' and appearance->'level'=hero->'l'
   and appearance->'race'=hero->'r' and appearance->'sex'=hero->'sex70'
   and next_frame->>'law' in ('1','2')) is not true then raise exception 'invalid frame';end if;
 insert into roads.campaign(pid,rev,frame) values(p,expected+1,next_frame)
 on conflict(pid) do update set rev=excluded.rev,frame=excluded.frame,changed=clock_timestamp();
 update roads.player set guise=appearance,zone=case when zone=city then zone end
  where pid=p and (guise is distinct from appearance or zone<>city);
 return to_jsonb(expected+1);
end $$;
revoke all on function public.roads_frame(uuid,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.roads_frame(uuid,bigint,jsonb) to service_role;

-- Keep unverified appearances private for migration support.
alter table roads.player add column legacy_guise jsonb;
update roads.player set legacy_guise=guise,guise=null where guise is not null;
do $patch$
declare
 social text:=pg_get_functiondef('public.roads_social(text,jsonb)'::regprocedure);
 hall text:=pg_get_functiondef('public.roads_legends(text,jsonb)'::regprocedure);
 town text:=pg_get_functiondef('roads.run(text,jsonb)'::regprocedure);
 chat text:=pg_get_functiondef('roads.discuss(text,jsonb)'::regprocedure);
begin
 social:=split_part(social,'  g:=arg->''look'';',1)||'  null;
 elsif op=''view'' then'||split_part(social,' elsif op=''view'' then',2);
 if strpos(social,'set guise')>0 or strpos(social,'return jsonb_build_object')=0 then raise exception 'unexpected social';end if;
 social:=replace(social,$q$'letters',result$q$,$q$'letters',result,'appearance',(select guise||jsonb_build_object('zone',(frame#>>'{state,zone}')::int) from roads.player join roads.campaign using(pid) where pid=me)$q$);
 execute social;
 hall:=replace(hall,'select pid,guise into me,appearance from roads.player where uid=auth.uid()',
 'select p.pid,c.frame->''look'' into me,appearance from roads.player p left join roads.campaign c using(pid) where p.uid=auth.uid()');
 hall:=replace(hall,'(arg->>''law'')::int','(select (frame->>''law'')::int from roads.campaign where pid=me)');
 hall:=replace(hall,'join roads.player p using(pid)','join roads.player p using(pid) join roads.campaign c using(pid)');
 if strpos(hall,'c.frame')=0 or strpos(hall,'arg->>''law''')>0 then raise exception 'unexpected hall';end if;
 execute hall;
 town:=replace(town,'update roads.player set zone=z,seen=now()', $sql$
  select coalesce((select (frame#>>'{state,zone}')::int from roads.campaign where pid=me),0) into z;
  update roads.player set zone=z,seen=now()$sql$);
 if strpos(town,'roads.campaign')=0 then raise exception 'unexpected town';end if;
 execute town;
 chat:=replace(chat,$sql$(arg->>'sex')::smallint,(arg->>'race')::smallint,(arg->>'profession')::smallint$sql$,'null,null,null');
 chat:=replace(replace(replace(chat,'::smallint,m.sex)','::smallint,0)'),'::smallint,m.race)','::smallint,0)'),'::smallint,m.profession)','::smallint,0)');
 if strpos(chat,'arg->>''sex''')>0 or strpos(chat,'null,null,null')=0 then raise exception 'unexpected chat';end if;
 execute chat;
end $patch$;
