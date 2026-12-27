-- Ten permanent slots. A claim changes the holder, never the campaign or its counters.
create table roads.relic140 (
 id smallint primary key check (id between 0 and 9),
 required int not null check (required > 0),
 holder int unique references roads.player(pid) on delete set null,
 baseline int not null default 0 check (baseline>=0),
 started timestamptz,
 confirmed timestamptz,
 check (holder is null or (started is not null and confirmed is not null and confirmed >= started))
);
insert into roads.relic140(id,required) values
 (0,1),(1,4),(2,8),(3,12),(4,20),(5,35),(6,50),(7,90),(8,150),(9,200);

create table roads.relic_history140 (
 id smallint not null references roads.relic140(id),
 seq bigint generated always as identity,
 holder int references roads.player(pid) on delete set null,
 started timestamptz not null,
 ended timestamptz not null check (ended >= started),
 primary key (id,seq)
);
create index relic_history140_holder on roads.relic_history140(holder);
alter table roads.relic140 enable row level security;
alter table roads.relic_history140 enable row level security;
revoke all on roads.relic140,roads.relic_history140 from public,anon,authenticated;
revoke all on sequence roads.relic_history140_seq_seq from public,anon,authenticated;

-- Archive releases and transfers atomically, including account removal. Resolve
-- names from the profile at read time, so deleted accounts leave no identifier.
create function roads.archive_relic140() returns trigger
language plpgsql security definer set search_path='' as $fn$
begin
 if old.holder is not null and old.holder is distinct from new.holder then
  insert into roads.relic_history140(id,holder,started,ended)
  values(old.id,case when exists(select from roads.player where pid=old.holder)
    then old.holder end,old.started,case when new.holder is null then clock_timestamp() else new.started end);
 end if;
 if new.holder is null then new.baseline:=0;new.started:=null;new.confirmed:=null;end if;
 return new;
end $fn$;
revoke all on function roads.archive_relic140() from public,anon,authenticated;
create trigger archive_relic140 before update of holder on roads.relic140
for each row execute function roads.archive_relic140();

create function public.roads_reliquary140(op text default 'list',args jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare
 actor int; wins int; target int; slot roads.relic140; stamp timestamptz;
 last_seen timestamptz; last_play timestamptz; result jsonb;
begin
 if op is null or op not in ('list','claim','history','release')
   or jsonb_typeof(args) is distinct from 'object' then raise exception 'invalid140'; end if;
 if op='list' then
  if args<>'{}'::jsonb then raise exception 'invalid140';end if;
 else
  if jsonb_typeof(args->'id') is distinct from 'number' or args->>'id' !~ '^[0-9]$'
    or args-'id'<>'{}'::jsonb then raise exception 'invalid140';end if;
  target:=(args->>'id')::int;
 end if;

 select p.pid,(c.frame#>>'{state,k}')::int into actor,wins
 from roads.player p join auth.users u on u.id=p.uid
 join roads.account_hero a on a.pid=p.pid join roads.campaign c on c.pid=p.pid
 where p.uid=auth.uid() and u.is_anonymous is false and a.source='campaign'
 and jsonb_typeof(c.frame#>'{state,k}')='number' and c.frame#>>'{state,k}' ~ '^[0-9]{1,9}$';
 if actor is null then raise exception 'profile';end if;

 if op in ('claim','release') then
  -- Serialize just the ten-slot writes. Read-only badges never wait on this lock.
  -- Recheck both users after waiting, before making any ownership decision.
  perform pg_advisory_xact_lock(140,45);
  select (c.frame#>>'{state,k}')::int into wins
  from roads.player p join roads.account_hero a using(pid) join roads.campaign c using(pid)
  where p.pid=actor and p.uid=auth.uid() and a.source='campaign'
  and jsonb_typeof(c.frame#>'{state,k}')='number' and c.frame#>>'{state,k}' ~ '^[0-9]{1,9}$'
  for share of p,a,c;
  if wins is null then raise exception 'profile';end if;
  select * into strict slot from roads.relic140 where id=target for update;
  if op='release' then
   if slot.holder is not null and slot.holder<>actor then raise exception 'owner140';end if;
   update roads.relic140 set holder=null,started=null,confirmed=null where id=target and holder=actor;
  elsif slot.holder=actor then
   -- A retried request leaves both the start date and history intact.
   update roads.relic140 set confirmed=clock_timestamp() where id=target;
  else
   if wins<slot.required then raise exception 'rank140';end if;
   if exists(select from roads.relic140 where holder=actor) then raise exception 'already140';end if;
   if slot.holder is not null then
    select greatest(p.seen,p.active136) into last_seen from roads.player p where p.pid=slot.holder for share;
    select c.changed into last_play from roads.campaign c where c.pid=slot.holder for share;
    if greatest(slot.started,slot.confirmed,last_seen,last_play)>clock_timestamp()-interval '1080 hours'
     then raise exception 'taken140';end if;
   end if;
   stamp:=clock_timestamp();
   update roads.relic140 set holder=actor,baseline=wins,started=stamp,confirmed=stamp where id=target;
  end if;
 end if;

 stamp:=clock_timestamp();
 select jsonb_build_object('me',actor,'k',wins,'items',jsonb_agg(jsonb_build_object(
  'id',r.id,'required',r.required,'owner',r.holder,'name',coalesce(p.name,''),
  'level',case when r.holder is not null and c.frame#>>'{state,k}' ~ '^[0-9]{1,9}$'
    then 1+width_bucket((c.frame#>>'{state,k}')::int-r.baseline,array[1,4,12,35,90,150])
    else 1 end,
  'heldSince',floor(extract(epoch from r.started))::bigint,
  'available',r.holder is null or greatest(r.started,r.confirmed,p.active136,p.seen,c.changed)<=stamp-interval '1080 hours'
 ) order by r.id)) into result
 from roads.relic140 r left join roads.player p on p.pid=r.holder left join roads.campaign c on c.pid=r.holder;
 if op='history' then
  result:=result||jsonb_build_object('history',coalesce((
   select jsonb_agg(jsonb_build_object('owner',h.holder,'name',coalesce(p.name,''),
    'since',floor(extract(epoch from h.started))::bigint,'until',floor(extract(epoch from h.ended))::bigint)
    order by h.seq desc)
   from (select * from roads.relic_history140 where id=target order by seq desc limit 30) h
   left join roads.player p on p.pid=h.holder
  ),'[]'::jsonb));
 end if;
 return result;
end $fn$;
revoke all on function public.roads_reliquary140(text,jsonb) from public,anon;
grant execute on function public.roads_reliquary140(text,jsonb) to authenticated;
