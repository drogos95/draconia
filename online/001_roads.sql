create schema roads;
revoke all on schema roads from public, anon, authenticated;
create table roads.player(
 uid uuid primary key references auth.users(id) on delete cascade,
 pid integer generated always as identity unique,
 name text not null check(char_length(name) between 2 and 18 and name ~ '^[a-zA-Z0-9А-Яа-яІіЇїЄєҐґŁłĄąĆćĘęŃńÓóŚśŹźŻżÄäÖöÜüß _-]+$'),
 zone smallint check(zone between 0 and 4), seen timestamptz,
 invited timestamptz, sent timestamptz
);
create index player_square on roads.player(zone,seen desc) where zone is not null;
create table roads.snapshot(
 pid integer primary key references roads.player(pid) on delete cascade,
 rev integer not null, saved timestamptz not null default now(), data jsonb not null
);
create table roads.bond(
 lo integer references roads.player(pid) on delete cascade,
 hi integer references roads.player(pid) on delete cascade,
 sender integer not null, accepted boolean not null default false,
 primary key(lo,hi), check(lo<hi and sender in(lo,hi))
);
create index bond_hi on roads.bond(hi);
create table roads.note(
 id bigint generated always as identity primary key,
 lo integer not null, hi integer not null, sender integer not null,
 body text not null check(char_length(body) between 1 and 240),
 stamp timestamptz not null default now(),
 foreign key(lo,hi) references roads.bond on delete cascade
);
create index note_thread on roads.note(lo,hi,id desc);
alter table roads.player enable row level security;
alter table roads.snapshot enable row level security;
alter table roads.bond enable row level security;
alter table roads.note enable row level security;
revoke all on all tables in schema roads from public,anon,authenticated;

-- Only the caller's auth.uid() identifies the actor. No game currency is accepted as server value.
create function roads.run(op text, arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); me int; other int; a int; b int; z int; cur int; v jsonb;
 cutoff timestamptz:=now()-interval '95 seconds';
begin
 if u is null then raise exception 'login'; end if;
 if op='join' then
  insert into roads.player(uid,name) values(u,btrim(arg->>'name')) on conflict(uid) do nothing;
 end if;
 select pid into me from roads.player where uid=u;
 if me is null then
  if op='info' then return '{}'::jsonb; end if;
  raise exception 'profile';
 end if;
 if op in ('info','join') then
  return (select jsonb_build_object('id',me,'name',name,'rev',coalesce(rev,0),'saved',saved,
   'level',data#>'{state,l}','wins',data#>'{state,k}','gold',data#>'{state,g}')
   from roads.player left join roads.snapshot using(pid) where pid=me);
 elsif op='read' then
  return (select jsonb_build_object('rev',rev,'data',data) from roads.snapshot where pid=me);
 elsif op='save' then
  v:=arg->'data';
  if (jsonb_typeof(v)='object' and v->>'app'='draconia' and v->>'format'='1'
    and jsonb_typeof(v->'state')='object' and jsonb_typeof(v#>'{state,l}')='number'
    and (v#>>'{state,l}')::int between 1 and 15 and jsonb_typeof(v#>'{state,k}')='number'
    and jsonb_typeof(v#>'{state,g}')='number' and octet_length(v::text)<=900000) is not true then
   raise exception 'invalid_save';
  end if;
  cur:=(arg->>'rev')::int;
  if cur=0 then
   insert into roads.snapshot(pid,rev,data) values(me,1,v) on conflict do nothing;
  else
   update roads.snapshot set rev=rev+1,data=v,saved=now() where pid=me and rev=cur;
  end if;
  if not found then raise exception 'stale_save'; end if;
  return jsonb_build_object('rev',cur+1);
 elsif op='leave' then
  update roads.player set zone=null,seen=null where pid=me;
  return '{}'::jsonb;
 elsif op='town' then
  z:=(arg->>'zone')::int;
  if z is null or z not between 0 and 4 then raise exception 'zone'; end if;
  update roads.player set zone=z,seen=now() where pid=me and
   (zone is distinct from z or seen<now()-interval '20 seconds');
  return jsonb_build_object('total',(select count(*) from roads.player where zone=z and seen>cutoff and pid<>me),
   'people',(select coalesce(jsonb_agg(row_to_json(t)),'[]') from (
    select pid as id,name from roads.player where zone=z and seen>cutoff and pid<>me
    order by pid offset least(100000,greatest(0,(arg->>'offset')::int)) limit 8) t));
 elsif op='friends' then
  return (select coalesce(jsonb_agg(jsonb_build_object('id',pid,'name',name,'accepted',accepted,
    'incoming',sender<>me,'zone',case when seen>cutoff then zone end) order by accepted,pid),'[]')
    from roads.bond join roads.player on pid=case when lo=me then hi else lo end where me in(lo,hi));
 end if;
 other:=(arg->>'id')::int;
 if other is null or other=me then raise exception 'target'; end if;
 a:=least(me,other);b:=greatest(me,other);
 if op='invite' then
  perform pid from roads.player where pid in(a,b) order by pid for update;
  if not exists(select from roads.player x join roads.player y on x.zone=y.zone
    where x.pid=me and y.pid=other and x.seen>cutoff and y.seen>cutoff) then raise exception 'gone'; end if;
  if (select count(*) from roads.bond where me in(lo,hi))>=80 or
     (select count(*) from roads.bond where other in(lo,hi))>=80 then raise exception 'full'; end if;
  update roads.player set invited=now() where pid=me and (invited is null or invited<now()-interval '5 seconds');
  if not found then raise exception 'slow'; end if;
  insert into roads.bond(lo,hi,sender) values(a,b,me) on conflict do nothing;
 elsif op='accept' then
  update roads.bond set accepted=true where lo=a and hi=b and sender=other;
  if not found then raise exception 'missing'; end if;
 elsif op='remove' then
  delete from roads.bond where lo=a and hi=b;
 elsif op in ('chat','send') then
  perform 1 from roads.bond where lo=a and hi=b and accepted for update;
  if not found then raise exception 'friends_only'; end if;
  if op='send' then
   update roads.player set sent=now() where pid=me and (sent is null or sent<now()-interval '2 seconds');
   if not found then raise exception 'slow'; end if;
   insert into roads.note(lo,hi,sender,body) values(a,b,me,btrim(arg->>'text'));
   delete from roads.note where lo=a and hi=b and id in
    (select id from roads.note where lo=a and hi=b order by id desc offset 50);
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('mine',sender=me,'text',body,'at',stamp) order by id),'[]')
    from roads.note where lo=a and hi=b);
 else raise exception 'unknown'; end if;
 return '{}'::jsonb;
end $$;
revoke all on function roads.run(text,jsonb) from public,anon;
grant usage on schema roads to authenticated;
grant execute on function roads.run(text,jsonb) to authenticated;
create function public.roads_online(op text,arg jsonb default '{}') returns jsonb
language sql security invoker set search_path='' as $$select roads.run(op,arg)$$;
revoke all on function public.roads_online(text,jsonb) from public,anon;
grant execute on function public.roads_online(text,jsonb) to authenticated;
