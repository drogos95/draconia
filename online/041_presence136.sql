-- Presence in the visible game is separate from being on a particular square.
-- Old clients still use seen. Neither timer grants access to a city on its own.
alter table roads.player add column if not exists active136 timestamptz;

create or replace function roads.visible136(viewer136 int, subject136 int, stamp136 timestamptz)
returns boolean language sql stable set search_path='' as $$
 select case when stamp136>now()-interval '100 seconds' then
   not exists(select from roads.silence
     where (viewer=viewer136 and author=subject136) or (viewer=subject136 and author=viewer136))
   else false end
$$;

-- A malformed watch list cannot interrupt normal inbox synchronization.
-- Only the first 100 positions are inspected. No cast of untrusted text.
create or replace function roads.watch136(viewer136 int, ids136 jsonb)
returns jsonb language plpgsql stable set search_path='' as $$
declare watched int[];
begin
 if jsonb_typeof(ids136) is distinct from 'array' then return '[]';end if;
 select array_agg(case when jsonb_typeof(v)='number' and v::text ~ '^[1-9][0-9]{0,9}$'
   and v<='2147483647'::jsonb then v::int end)
 into watched from (
   select ids136->i as v from generate_series(0,least(jsonb_array_length(ids136),100)-1) i
 ) a;
 if watched is null then return '[]';end if;
 return (select coalesce(jsonb_agg(p.pid order by p.pid),'[]') from roads.player p
   where p.pid=any(watched) and roads.visible136(viewer136,p.pid,greatest(p.seen,p.active136)));
end $$;

-- Use the existing validated account portrait, then select numeric face
-- attributes only. Never merge a save, profile, or activity time into a list.
create or replace function roads.face136(subject136 int)
returns jsonb language sql stable set search_path='' as $$
 select jsonb_object_agg(key,value) from jsonb_each(roads.card118(subject136))
 where key in ('race','sex','job','level','wins','armor','weapon','lineage121')
   and jsonb_typeof(value)='number' and value::text ~ '^[0-9]{1,9}$'
$$;
revoke all on function roads.visible136(int,int,timestamptz),roads.watch136(int,jsonb),
 roads.face136(int) from public,anon,authenticated;

-- Patch only the named projections of the installed functions. Keep caller
-- checks, authoritative city, clan permissions, ordering and existing grants.
do $patch136$
declare routine regprocedure; src text; before136 text; after136 text;
begin
 for routine,before136,after136 in values
 ('public.roads_social(text,jsonb)'::regprocedure,
 $old$if op='sync' then
  null;$old$,
 $new$if op='presence136' then
  return jsonb_build_object('online136',roads.watch136(me,arg->'watch136'));
 elsif op='sync' then
  update roads.player set active136=now() where pid=me
   and (active136 is null or active136<=now()-interval '22 seconds');$new$),
 ('public.roads_social(text,jsonb)'::regprocedure,
 $old$return jsonb_build_object('clan134',roads.badge134(me)$old$,
 $new$return (case when op='sync' then jsonb_build_object('online136',roads.watch136(me,arg->'watch136'))
   else '{}'::jsonb end)||jsonb_build_object('clan134',roads.badge134(me)$new$),
 ('roads.run(text,jsonb)'::regprocedure,
 $old$set zone=null,seen=null where pid=me$old$,
 $new$set zone=null,seen=null,
   active136=case when arg->'logout136'='true'::jsonb then null else active136 end where pid=me$new$),
 ('roads.run(text,jsonb)'::regprocedure,
 $old$select pid as id,name from roads.player where zone=z$old$,
 $new$select pid as id,name,roads.face136(pid) as guise from roads.player where zone=z$new$),
 ('roads.run(text,jsonb)'::regprocedure,
 $old$'incoming',sender<>me,'zone',case when seen>cutoff$old$,
 $new$'incoming',sender<>me,'guise',roads.face136(pid),'zone',case when seen>cutoff$new$),
 ('public.roads_world(text,jsonb)'::regprocedure,
 $old$category is distinct from 'active' or p.seen>now()-interval '100 seconds'$old$,
 $new$category is distinct from 'active' or roads.visible136(me,p.pid,greatest(p.seen,p.active136))$new$),
 ('public.roads_world(text,jsonb)'::regprocedure,
 $old$select jsonb_agg(v) into rows80 from (
   select *,rank() over(order by score desc) as pos from rated$old$,
 $new$select jsonb_agg(case when op='people' then to_jsonb(v)||jsonb_build_object('online136',
     category='active' or (select roads.visible136(me,p.pid,greatest(p.seen,p.active136))
      from roads.player p where p.pid=v.pid))
    else to_jsonb(v) end) into rows80 from (
   select *,rank() over(order by score desc) as pos from rated$new$),
 ('public.roads_world(text,jsonb)'::regprocedure,
 $old$jsonb_build_object('name',name,'pid',pid) order by pid) from roads.citizen$old$,
 $new$jsonb_build_object('name',name,'pid',pid,'guise',roads.face136(pid)) order by pid) from roads.citizen$new$),
 ('public.roads_legends(text,jsonb)'::regprocedure,
 $old$select d.entry,p.name,d.sex,d.race$old$,
 $new$select d.entry,p.pid,p.name,d.sex,d.race$new$)
 loop
  src:=pg_get_functiondef(routine);
  if strpos(src,after136)>0 then continue;end if;
  if cardinality(string_to_array(src,before136))<>2 then
   raise exception 'Unexpected 1.36 projection in %: %',routine,before136;
  end if;
  execute replace(src,before136,after136);
 end loop;
end $patch136$;
