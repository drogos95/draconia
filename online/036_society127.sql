-- A frozen device save may already have had both families at cutover.
-- Remember that specific online partner for a one-time verified import.
alter table roads.legacy127 add column prior_mate127 int;
update roads.legacy127 l set prior_mate127=c.mate from roads.citizen c
 where c.pid=l.pid and c.mate is not null and l.original#>>'{wedding,stage}' in ('2','3');

-- The two marriage flows share the citizen row as their lock. Keep preexisting
-- mixed families readable and playable. Only a *new* wedding is checked.
create function roads.vows127() returns trigger language plpgsql
security definer set search_path='' as $vows$
begin
 if tg_table_name='campaign' then
  if new.frame#>>'{state,wedding,stage}' in ('2','3') then
   if tg_op='UPDATE' and old.frame#>>'{state,wedding,stage}' in ('2','3')
      and old.frame#>>'{state,wedding,id}' is not distinct from new.frame#>>'{state,wedding,id}' then return new;end if;
   perform pid from roads.citizen where pid=new.pid for update;
   if exists(select from roads.citizen where pid=new.pid and mate is not null) then
    if tg_op='INSERT' or old.frame='{"retired176":true}'::jsonb then
     update roads.legacy127 l set prior_mate127=null
      from roads.citizen c,roads.account_hero a
      where c.pid=new.pid and a.pid=c.pid and l.pid=c.pid and l.prior_mate127=c.mate
       and a.source='campaign' and a.rev=l.version+1
       and l.original#>>'{wedding,id}'=new.frame#>>'{state,wedding,id}';
     if found then return new;end if;
    end if;
    raise exception 'married127';
   end if;
  end if;
 elsif tg_table_name='citizen' then
  if new.mate is not null and new.mate is distinct from old.mate and exists(
   select from roads.campaign c where c.pid in(new.pid,new.mate) and c.frame#>>'{state,wedding,stage}' in ('2','3')
  ) then raise exception 'married127';end if;
 elsif tg_table_name='promise' then
  if exists(select from roads.campaign c where c.pid in(new.sender,new.recipient)
      and c.frame#>>'{state,wedding,stage}' in ('2','3')) then raise exception 'married127';end if;
 end if;
 return new;
end $vows$;
revoke all on function roads.vows127() from public,anon,authenticated;
-- AFTER only. The Guard uses an upsert, so its BEFORE INSERT would recheck
-- even legacy weddings on every unrelated move.
create trigger vows127 after insert or update of frame on roads.campaign
 for each row when (new.frame#>>'{state,wedding,stage}' in ('2','3')) execute function roads.vows127();
create trigger pair127 before update of mate on roads.citizen
 for each row when (new.mate is not null and old.mate is distinct from new.mate) execute function roads.vows127();
create trigger offer127 before insert or update on roads.promise
 for each row execute function roads.vows127();

-- Record the last applied item ID per profession outside the replaceable
-- frame. A new life, a retry or a second tab must never credit a job twice.
create table roads.practice127(
 pid int not null references roads.player(pid) on delete cascade,
 job int not null check(job between 0 and 5),
 upto bigint not null check(upto>0),
 primary key(pid,job)
);
alter table roads.practice127 enable row level security;
revoke all on roads.practice127 from public,anon,authenticated;
create function public.roads_society127() returns jsonb language plpgsql
security definer set search_path='' as $sync$
declare
 actor127 int; st jsonb; rev127 bigint; item record; skill text; gained int:=0; xp int; married boolean;
begin
 select pid into actor127 from roads.player where uid=auth.uid() for update;
 if actor127 is null then raise exception 'profile';end if;
 select c.rev,c.frame->'state' into rev127,st from roads.campaign c join roads.account_hero a using(pid)
  where c.pid=actor127 and a.source='campaign' for update of c;
 if rev127 is null or jsonb_typeof(st) is distinct from 'object' then raise exception 'profile';end if;
 select mate is not null into married from roads.citizen where pid=actor127 for update;
 if not found then raise exception 'profile';end if;
 if st->>'night126' is null and st->>'e' is null and coalesce(st->>'dead','false')='false' then
  -- A player can produce only one signed city item per day. The common
  -- citizen lock also serializes jobs.make, including concurrent legacy clients.
  for item in
   select a.choice as job,max(a.id) as upto,count(*)::int as n
    from roads.act13 a left join roads.practice127 t on t.pid=a.pid and t.job=a.choice
    where a.pid=actor127 and a.kind='jobs.make' and a.choice between 0 and 5 and a.id>coalesce(t.upto,0)
    group by a.choice
  loop
   skill:=(array['smith','brewXP','farmXP','tradeXP','huntXP','minerXP127'])[item.job+1];
   xp:=least(1000000000,coalesce((st->>skill)::int,0)+item.n);
   st:=jsonb_set(st,array[skill],to_jsonb(xp));
   insert into roads.practice127(pid,job,upto) values(actor127,item.job,item.upto)
     on conflict(pid,job) do update set upto=excluded.upto;
   gained:=gained+item.n;
  end loop;
  if gained>0 then
   update roads.campaign set frame=jsonb_set(frame,'{state}',st),rev=rev+1,changed=clock_timestamp()
     where pid=actor127 returning rev into rev127;
  end if;
 end if;
 return jsonb_build_object('rev',rev127,'gained',gained,'married',married,'sleeping',st->>'night126' is not null);
end $sync$;
revoke all on function public.roads_society127() from public,anon,authenticated;
grant execute on function public.roads_society127() to authenticated;
