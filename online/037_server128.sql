-- A Ukrainian inn sign may contain a straight or curly apostrophe.
-- Keep the old length limits and the old alphabet for all other venues.
alter table roads.venue
 drop constraint if exists venue_title_check,
 add constraint venue_title_check check (
  char_length(title) between 2 and 24 and (
   title ~ '^[a-zA-Z0-9А-Яа-яІіЇїЄєҐґŁłĄąĆćĘęŃńÓóŚśŹźŻżÄäÖöÜüß _-]+$'
   or (kind='inn' and title ~ '^[a-zA-Z0-9А-Яа-яІіЇїЄєҐґŁłĄąĆćĘęŃńÓóŚśŹźŻżÄäÖöÜüß _’''-]+$')
  )
 );

-- Run only after the account has become a campaign and merge127 has finished.
-- Only the sign and city enter the directory. Personal income is already
-- counted by till127, so a new public row starts with zero online earnings.
create function roads.publish_inns128(pid128 integer) returns void
 language plpgsql security definer set search_path='' as $publish128$
declare
 h jsonb; branch128 jsonb; directory128 jsonb; current128 int; z128 int; sign128 text;
begin
 perform 1 from roads.player p where p.pid=pid128 for update;
 select c.frame->'state' into h from roads.campaign c
  join roads.account_hero a using(pid) join roads.united127 u using(pid)
  where c.pid=pid128 and a.source='campaign' for update of c;
 if h->>'united127' is distinct from 'true' or h->>'night126' is not null then return;end if;
 current128:=coalesce((h->>'inCity')::int,(h->>'home')::int,(h->>'zone')::int);
 if current128 is null or current128 not between 0 and 4 then raise exception 'invalid city';end if;
 for z128 in 0..4 loop
  -- Active city uses the top-level fields, even if its old array slot survives.
  branch128:=case when z128=current128 then h else h->'branches'->z128 end;
  continue when coalesce((branch128->>'tav')::int,0)<1;
  continue when exists(select from roads.venue v where v.pid=pid128 and v.kind='inn' and v.zone=z128);
  sign128:=btrim(branch128->>'house');
  if jsonb_typeof(branch128->'house') is distinct from 'string'
    or char_length(sign128) not between 2 and 24
    or sign128 !~ '^[a-zA-Z0-9А-Яа-яІіЇїЄєҐґŁłĄąĆćĘęŃńÓóŚśŹźŻżÄäÖöÜüß _’''-]+$'
  then sign128:='Моя таверна';end if;
  insert into roads.venue(pid,kind,zone,title) values(pid128,'inn',z128,sign128)
   on conflict(pid,zone) where kind='inn' do nothing;
 end loop;
 select coalesce(jsonb_object_agg(v.zone::text,v.title),'{}'::jsonb) into directory128
  from roads.venue v where v.pid=pid128 and v.kind='inn';
 if h->'innPublic127' is distinct from directory128 then
  update roads.campaign set frame=jsonb_set(frame,'{state,innPublic127}',directory128),
    rev=rev+1,changed=clock_timestamp() where pid=pid128;
 end if;
end $publish128$;
revoke all on function roads.publish_inns128(integer) from public,anon,authenticated;


-- Run in a single migration transaction, after 035 and 036.
-- Save the last synchronized version under lock, never a browser submission.
create table roads.cutover128(
 pid int primary key references roads.player(pid) on delete cascade,
 saved_at timestamptz not null default clock_timestamp(),
 original jsonb not null,
 campaign_before jsonb, profile_before jsonb, venues_before jsonb
);
alter table roads.cutover128 enable row level security;
revoke all on roads.cutover128 from public,anon,authenticated;

-- Account creation, sync, and Guard all acquire the player lock first.
-- Once the locks are released old clients must reopen rather than overwrite.
do $move128$
declare
 actor128 int; a roads.account_hero; c roads.campaign; h jsonb; portrait128 jsonb;
 view128 jsonb:='{"trail":[],"navGroup":"city","editingPath":null,"open78":"","log60":false,"expanded60":-1,"target":null,"visiting":null,"reply":"","playing":false,"rumorIndex":0,"gateOpen":-1,"clanOpen":false,"affairOpen66":-1,"projectOpen64":false,"bookOpen64":false,"tavern74":"","office74":"","innZone74":-1,"bagPage77":"gear","openBed":-1,"richSeed":false,"barnOpen":false,"priceOrigin":-1,"pricesOpen":false,"priceHere":-1,"wagonOpen":false,"wagonTarget":-1,"wagonQty":1,"wagonGuard":-1,"wagonOrigin":-1,"pubExpanded":false,"ledger60":-1,"festOpen":"","confirm55":-1,"familyOpen":false,"naming":false,"draft56":"","residentPage":"","residentIndex":-1,"wrong54":-1,"journal":[],"table79":-1,"editor79":null,"fields":false,"table":false,"hint":-1}'::jsonb;
 merged jsonb; cash128 bigint; previous128 jsonb; n128 int; ignore128 text[]:=
   array['g','stock114','grain','herbs','queue114','ownWood114','innPublic127','united127'];
begin
 perform pid from roads.player order by pid for update;
 for actor128 in select pid from roads.player order by pid loop
  select * into a from roads.account_hero where pid=actor128 for update;
  select * into c from roads.campaign where pid=actor128 for update;
  if a.pid is null then
   if c.frame='{"retired176":true}'::jsonb then raise exception 'unexpected archived campaign';end if;
   insert into roads.account_hero(pid,source) values(actor128,'campaign');
   if c.pid is not null then perform roads.merge127(actor128);end if;
   continue;
  end if;
  if a.source='campaign' then continue;end if;
  h:=a.state;
  if c.pid is not null and c.frame is distinct from '{"retired176":true}'::jsonb then raise exception 'two active heroes';end if;
  if (jsonb_typeof(h)='object' and h ?& array['k','l','g','sex70','c','r','zone','day','turns','branches','inCity']
   and (h->>'l')::int between 1 and 15 and (h->>'k')::int>=0 and (h->>'g')::bigint>=0
   and (h->>'turns')::int>=0 and (h->>'zone')::int between 0 and 4
   and (h->>'sex70')::int in (0,1) and h->>'night126' is null and h->>'united127' is null
   and jsonb_array_length(h->'branches')=5 and h->'inCity'=h->'zone') is not true
   or exists(select from roads.united127 where pid=actor128) then raise exception 'unexpected save';end if;
  insert into roads.cutover128(pid,original,campaign_before,profile_before,venues_before)
   select actor128,to_jsonb(a),to_jsonb(c),p.guise,
     coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from roads.venue v where v.pid=actor128),'[]')
    from roads.player p where p.pid=actor128;
  portrait128:=jsonb_build_object('sex',h->'sex70','race',h->'r','job',h->'c','level',h->'l','wins',h->'k',
     'armor',coalesce((h->>'a')::int,0),'weapon',coalesce((h->>'w')::int,0),'fires',coalesce((h->>'beacons')::int,0),
     'friend15',null,'camp15',0,'tier118',0);
  if h->>'lineage121' is not null then portrait128:=portrait128||jsonb_build_object('lineage121',h->'lineage121');end if;
  update roads.account_hero set source='campaign',rev=rev+1,state=null,portrait=null,changed=clock_timestamp()
    where pid=actor128 and rev=a.rev;
  if not found then raise exception 'concurrent update';end if;
  insert into roads.campaign(pid,rev,frame) values(actor128,coalesce(c.rev,0)+1,
    jsonb_build_object('state',h,'look',portrait128,'view',view128,'migrating128',true,'create',false,'law',1))
    on conflict(pid) do update set rev=excluded.rev,frame=excluded.frame,changed=clock_timestamp();
  update roads.player set guise=portrait128 where pid=actor128;
  perform roads.merge127(actor128);
  perform roads.publish_inns128(actor128);
  select original into strict previous128 from roads.united127 where pid=actor128;
  select frame->'state' into strict merged from roads.campaign where pid=actor128;
  cash128:=(h->>'g')::bigint+(previous128#>>'{wallet,coins}')::bigint*5+(previous128#>>'{wallet,change114}')::int;
  select count(*) into n128 from roads.queue114 where pid=actor128;
  if (cash128=(merged->>'g')::bigint and cash128=(select coins::bigint*5+change114 from roads.purse where pid=actor128)
    and n128=jsonb_array_length(previous128->'queue')+coalesce(jsonb_array_length(h->'queue114'),0)
    and merged->>'united127'='true'
    and ((merged-ignore128)#-'{road15,build}')=((h-ignore128)#-'{road15,build}')
    and roads.till127(merged)=roads.till127(h)) is not true then raise exception 'migration mismatch';end if;
  if exists(select from generate_series(0,4) z where
    coalesce((case when z=(h->>'inCity')::int then h else h->'branches'->z end->>'tav')::int,0)>0
     and not exists(select from roads.venue v where v.pid=actor128 and v.zone=z and v.kind='inn' and v.title=merged->'innPublic127'->>(z::text)))
   then raise exception 'branch missing';end if;
 end loop;
end $move128$;
-- A late sync from a previous tab must never bring a local hero back to life.
alter table roads.account_hero add constraint only_campaign128 check (source='campaign' and state is null);

create or replace function public.roads_hero176(op text,arg jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $entry128$
declare actor128 int; r128 bigint; c128 bigint;
begin
 select pid into strict actor128 from roads.player where uid=auth.uid() for update;
 if op='sync' or (op='choose' and arg->>'source' is distinct from 'campaign') then
  return jsonb_build_object('conflict',true,'source','campaign');
 end if;
 if op is null or op not in ('open','choose') then raise exception 'operation';end if;
 insert into roads.account_hero(pid,source) values(actor128,'campaign') on conflict(pid) do nothing;
 select rev into strict r128 from roads.account_hero where pid=actor128;
 select rev into c128 from roads.campaign where pid=actor128;
 return jsonb_build_object('source','campaign','rev',r128,'campaignRev',coalesce(c128,0));
end $entry128$;
revoke all on function public.roads_hero176(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_hero176(text,jsonb) to authenticated;
