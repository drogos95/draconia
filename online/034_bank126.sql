-- One outstanding installment purchase per server hero. No new gold ever enters
-- either wallet. Debt is attached to the player, not a replaceable campaign frame.
create table roads.credit126(
 pid int primary key references roads.player(pid) on delete cascade,
 kind text not null check(kind in ('a','w')),
 tier int not null check(tier between 1 and 15),
 principal int not null check(principal between 20 and 300 and principal=tier*(case kind when 'a' then 20 else 25 end)),
 opened timestamptz not null default statement_timestamp()
);
-- Gold goes to a private remittance. Only its recipient can collect it, so a
-- gift cannot alter another player's active battle, night risk or campaign rev.
create table roads.remit126(
 id int generated always as identity primary key,
 issue date not null,
 sender int references roads.player(pid) on delete set null,
 recipient int not null references roads.player(pid) on delete cascade,
 amount int not null check(amount between 1 and 100),
 collected timestamptz,
 check(sender<>recipient),
 unique(sender,issue,recipient)
);
create index remit_in126 on roads.remit126(recipient,issue);
create index remit_unpaid126 on roads.remit126(recipient,id) where collected is null;
alter table roads.credit126 enable row level security;
alter table roads.remit126 enable row level security;
revoke all on roads.credit126,roads.remit126 from public,anon,authenticated;
revoke all on sequence roads.remit126_id_seq from public,anon,authenticated;

-- Mirror the next-tier price and rank gates in market()/equip(). The database
-- never accepts a supplied grade, balance, price, character or calendar.
create function roads.catalog126(hero jsonb) returns jsonb language sql immutable strict
security invoker set search_path='' as $cat$
 with steps as (
  select item,unit,1+(hero->>item)::int n
   from (values ('w',25),('a',20)) choices(item,unit)
   where coalesce((hero#>>array['held110',item])::int,0)=0
 )
 select coalesce(jsonb_agg(jsonb_build_object('kind',item,'tier',n,'price',n*unit) order by item),'[]'::jsonb)
 from steps
 where n between 1 and 15 and n*unit<=(hero->>'l')::int*20
  and (hero->>'k')::int>=(array[0,5,8,20,50,100,200])[least(n,7)]
$cat$;
revoke all on function roads.catalog126(jsonb) from public,anon,authenticated;

create function roads.bank126(op text,arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $api$
declare
 me int; peer int; d date:=(statement_timestamp() at time zone 'Europe/Kyiv')::date;
 f jsonb; hero jsonb; revision bigint; gold bigint; debt roads.credit126; offer jsonb;
 who text; item text; look_key text; price int; n int; outgoing126 int; received int; what text:='';
begin
 if op is null or op not in('read','finance','repay','send','collect')
    or jsonb_typeof(arg) is distinct from 'object' or octet_length(arg::text)>512 then raise exception 'requirements';end if;
 select pid into me from roads.player where uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 if op='send' then
  if coalesce(arg->>'to','')!~'^[1-9][0-9]{0,8}$' or coalesce(arg->>'amount','')!~'^[1-9][0-9]{0,2}$'
    then raise exception 'requirements';end if;
  peer:=(arg->>'to')::int; price:=(arg->>'amount')::int;
  if peer=me or price>100 then raise exception 'requirements';end if;
 end if;
 -- Match roads_frame's player lock. Receive/send limits and both account types
 -- are serialized here; sorted locks allow simultaneous cross transfers.
 if op<>'read' then
  perform pid from roads.player where pid in(me,peer) order by pid for update;
  perform pid from roads.account_hero where pid in(me,peer) order by pid for share;
  perform pid from roads.campaign where pid in(me,peer) order by pid for update;
 end if;
 select h.frame,h.rev into f,revision from roads.campaign h join roads.account_hero a using(pid)
  where h.pid=me and a.source='campaign';
 hero:=f->'state';
 if revision is null or hero->>'place' is distinct from 'banking'
   or coalesce(hero->>'k','')!~'^[1-9][0-9]{0,8}$' or coalesce(hero->>'l','')!~'^([1-9]|1[0-5])$'
   or coalesce(hero->>'g','')!~'^[0-9]{1,15}$'
   or coalesce(hero->>'dead','false')<>'false' or hero->>'e' is not null or hero->>'night126' is not null then raise exception 'profile';end if;
 if op<>'read' and (arg->>'day' is distinct from d::text or arg->>'rev' is distinct from revision::text)
    then raise exception 'changed';end if;
 gold:=(hero->>'g')::bigint;
 select * into debt from roads.credit126 where pid=me;
 select coalesce(sum(amount),0) into outgoing126 from roads.remit126 where sender=me and issue=d;
 if op='finance' then
  if debt.pid is not null then raise exception 'requirements';end if;
  item:=arg->>'kind';
  select v into offer from jsonb_array_elements(roads.catalog126(hero)) v where v->>'kind'=item;
  if offer is null then raise exception 'requirements';end if;
  n:=(offer->>'tier')::int; price:=(offer->>'price')::int;
  insert into roads.credit126(pid,kind,tier,principal) values(me,item,n,price) returning * into debt;
  look_key:=case item when 'w' then 'weapon' else 'armor' end;
  hero:=hero||jsonb_build_object(item,n,'look'||item,least(n,7));
  f:=f||jsonb_build_object('look',coalesce(f->'look','{}'::jsonb)||jsonb_build_object(look_key,least(n,7)));
  what:='Спорядження вдягнено. До сплати '||price||' ⬡.';
 elsif op='repay' then
  if debt.pid is null or gold<debt.principal then raise exception 'requirements';end if;
  gold:=gold-debt.principal;
  delete from roads.credit126 where pid=me;
  debt:=null;
  what:='Позику погашено.';
 elsif op='send' then
  if debt.pid is not null or price>gold or price+outgoing126>100 then raise exception 'requirements';end if;
  perform 1 from roads.bond b where b.lo=least(me,peer) and b.hi=greatest(me,peer) and b.accepted for share;
  if not found or exists(select from roads.silence where (viewer=me and author=peer) or (viewer=peer and author=me))
    then raise exception 'requirements';end if;
  select p.name into who from roads.player p join roads.account_hero a using(pid) join roads.campaign h using(pid)
   where p.pid=peer and a.source='campaign' and h.frame#>>'{state,k}' ~ '^[1-9][0-9]{0,8}$';
  if who is null or arg->>'name' is distinct from who then raise exception 'changed';end if;
  select coalesce(sum(amount),0) into received from roads.remit126 where recipient=peer and issue=d;
  if received+price>100 then raise exception 'limit126';end if;
  insert into roads.remit126(sender,recipient,amount,issue) values(me,peer,price,d) on conflict do nothing;
  if not found then raise exception 'changed';end if;
  gold:=gold-price;outgoing126:=outgoing126+price;
  what:='Переказ для '||who||' на '||price||' ⬡ чекає в банку.';
 elsif op='collect' then
  if coalesce(arg->>'id','')!~'^[1-9][0-9]{0,9}$' then raise exception 'requirements';end if;
  update roads.remit126 set collected=statement_timestamp()
   where id=(arg->>'id')::bigint and recipient=me and collected is null returning amount into price;
  if not found then raise exception 'changed';end if;
  if gold+price>999999999999999 then raise exception 'requirements';end if;
  gold:=gold+price;
  what:='Отримано '||price||' ⬡.';
 end if;
 if op<>'read' then
  f:=jsonb_set(f,'{state}',hero||jsonb_build_object('g',gold));
  update roads.campaign set frame=f,rev=rev+1,changed=clock_timestamp() where pid=me returning rev into revision;
  if op='finance' then
   update roads.player set guise=coalesce(guise,'{}'::jsonb)||jsonb_build_object(look_key,least(n,7)) where pid=me;
  end if;
 end if;
 return jsonb_build_object(
  'day',d,'rev',revision,'gold',gold,'left',100-outgoing126,'note',what,'limit',20*(hero->>'l')::int,
  'debt',coalesce(debt.principal,0),
  'offers',case when debt.pid is null then roads.catalog126(hero) else '[]'::jsonb end,
  'pending',coalesce((select jsonb_agg(v) from (
    select r.id,r.amount,coalesce(p.name,'Мандрівник') as name from roads.remit126 r
    left join roads.player p on p.pid=r.sender and not exists(
     select from roads.silence where (viewer=me and author=r.sender) or (viewer=r.sender and author=me))
    where r.recipient=me and r.collected is null order by r.id limit 8)v),'[]'),
  'history',coalesce((select jsonb_agg(v) from (
    select r.amount,r.issue,(r.collected is not null) as claimed,coalesce(p.name,'Мандрівник') as name
     from roads.remit126 r left join roads.player p on p.pid=r.recipient and not exists(
      select from roads.silence where (viewer=me and author=r.recipient) or (viewer=r.recipient and author=me))
     where r.sender=me order by r.id desc limit 5)v),'[]'),
  'friends',coalesce((select jsonb_agg(v) from (
   select p.pid as id,p.name from roads.bond b
    join roads.player p on p.pid=case when b.lo=me then b.hi else b.lo end
    join roads.account_hero a using(pid) join roads.campaign h using(pid)
   where debt.pid is null and outgoing126<100 and me in(b.lo,b.hi) and b.accepted and p.pid<>me
    and a.source='campaign' and h.frame#>>'{state,k}' ~ '^[1-9][0-9]{0,8}$'
    and not exists(select from roads.silence where (viewer=me and author=p.pid) or (viewer=p.pid and author=me))
    and not exists(select from roads.remit126 r where r.sender=me and r.recipient=p.pid and r.issue=d)
   order by p.name,p.pid)v),'[]')
 );
end
$api$;
revoke all on function roads.bank126(text,jsonb) from public,anon,authenticated;
create function public.roads_bank126(op text,arg jsonb default '{}'::jsonb) returns jsonb
language sql security definer set search_path='' as $rpc$ select roads.bank126(op,arg) $rpc$;
revoke all on function public.roads_bank126(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_bank126(text,jsonb) to authenticated;
