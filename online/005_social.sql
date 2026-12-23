-- Only cosmetic data, never the save or login identifiers.
alter table roads.player add column guise jsonb;
alter table roads.note add column opened boolean not null default true;
alter table roads.note alter column opened set default false;
create index unread_lo on roads.note(lo,sender) where not opened;
create index unread_hi on roads.note(hi,sender) where not opened;

create function public.roads_social(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me int; peer int; z int; cutoff timestamptz:=now()-interval '100 seconds';
 v jsonb; g jsonb; result jsonb; unread jsonb; invites int;
begin
 select pid,case when seen>cutoff then zone end into me,z from roads.player where uid=auth.uid();
 if me is null then raise exception 'profile'; end if;
 if op='sync' then
  g:=arg->'look';
  if g is not null then
   if jsonb_typeof(g)<>'object' or exists(
    select from (values ('sex',0,1),('race',0,5),('job',0,2),('level',1,999),('wins',0,999999),
      ('armor',0,5),('weapon',0,5),('fires',0,5)) as f(k,mn,mx)
    where not coalesce(jsonb_typeof(g->k)='number' and (g->>k)~'^[0-9]{1,6}$' and (g->>k)::int between mn and mx,false)
   ) then raise exception 'appearance';end if;
   select jsonb_object_agg(key,value) into v from jsonb_each(g)
    where key in ('sex','race','job','level','wins','armor','weapon','fires');
   update roads.player set guise=v where pid=me and guise is distinct from v;
  end if;
 elsif op='view' then
  peer:=(arg->>'id')::int;
  if peer=me or exists(select from roads.bond where lo=least(me,peer) and hi=greatest(me,peer))
   or exists(select from roads.player where pid=peer and zone=z and seen>cutoff)
   or exists(select from roads.venue where pid=peer)
   or exists(select from roads.speech where author=peer and (channel<3 or channel=z+3))
  then return coalesce((select guise from roads.player where pid=peer),'{}'::jsonb);end if;
  return '{}'::jsonb;
 elsif op in ('chat','send') then
  peer:=(arg->>'id')::int;
  result:=roads.run(op,arg);
  update roads.note set opened=true where lo=least(me,peer) and hi=greatest(me,peer) and sender=peer and not opened;
 else raise exception 'unknown';end if;
 select count(*) into invites from roads.bond where (lo=me or hi=me) and not accepted and sender<>me;
 select coalesce(jsonb_object_agg(sender,n),'{}'::jsonb) into unread from (
  select sender,count(*) n from roads.note where (lo=me or hi=me) and not opened and sender<>me group by sender
 ) x;
 return jsonb_build_object('requests',invites,'unread',unread,'letters',result);
end $$;
revoke all on function public.roads_social(text,jsonb) from public,anon;
grant execute on function public.roads_social(text,jsonb) to authenticated;
