-- Shared exchange. Account saves and campaign state are never written here.
-- Only completed municipal jobs, escrow, smith deliveries, raid rewards and gifts
-- can change the supply ledger. Silver is the existing city purse.
create table roads.stores113 (
 pid integer primary key references roads.purse(pid) on delete cascade,
 -- Wood, resin, torch, iron and horseshoe, in client order.
 stock integer[] not null default '{0,0,0,0,0}' check(array_length(stock,1)=5 and 0<=all(stock)),
 harvested date, iron_day date, delivered date
);
create table roads.auction113 (
 id integer generated always as identity primary key,
 seller integer references roads.stores113(pid) on delete set null,
 good integer not null check(good between 0 and 4),
 price integer not null check(price between 3 and 99),
 bidder integer references roads.stores113(pid) on delete set null,
 ends timestamptz not null default (clock_timestamp()+interval '1 hour'),
 unique(seller,good), check(seller<>bidder)
);
create index auction113_clock on roads.auction113(ends,id);
create index auction113_bidder on roads.auction113(bidder,ends);
create table roads.receipt113 (
 id integer primary key, seller integer references roads.player(pid) on delete set null,
 buyer integer references roads.player(pid) on delete set null,
 good integer not null, price integer not null, ended timestamptz not null
);
create index receipt113_sales on roads.receipt113(seller,ended desc);
create index receipt113_buys on roads.receipt113(buyer,ended desc);
create table roads.raid113 (
 pid integer references roads.player(pid) on delete cascade, day date,
 role integer not null check(role between 0 and 2), joined timestamptz not null default clock_timestamp(),
 claimed boolean not null default false, primary key(day,pid)
);
create index raid113_people on roads.raid113(day,joined desc);
create index raid113_pid on roads.raid113(pid);
create table roads.bless113 (
 giver integer references roads.player(pid) on delete cascade,
 recipient integer not null references roads.player(pid) on delete cascade,
 day date, primary key(day,giver),unique(day,recipient),check(giver<>recipient)
);
alter table roads.stores113 enable row level security;
alter table roads.auction113 enable row level security;
alter table roads.receipt113 enable row level security;
alter table roads.raid113 enable row level security;
alter table roads.bless113 enable row level security;
revoke all on roads.stores113,roads.auction113,roads.receipt113,roads.raid113,roads.bless113 from public,anon,authenticated;

create function public.roads_exchange113(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $exchange$
declare
 me int; d date:=roads.today(); w roads.purse; a roads.auction113; s roads.stores113;
 other int; g int; offer int; amount int; jobs_done bool; god bool; use_torch bool;
 expiry int[]; n int; skipn int; board jsonb; recent jsonb; participants jsonb;
 own_role int; collected bool; counts int[]; won bool; now_at timestamptz;
begin
 if op is null or op not in ('board','harvest','craft','iron','forge','deliver','sell','cancel','bid','raid','claim','bless')
  or jsonb_typeof(arg) is distinct from 'object' then raise exception 'requirements';end if;
 select p.pid into me from roads.player p join roads.account_hero h using(pid) where p.uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 skipn:=least(100000,greatest(0,(arg->>'offset')::int));
 -- Only the guarded campaign can authorize a gift. A device portrait is not proof of rank.
 select exists(select from roads.campaign c join roads.account_hero h using(pid)
   where c.pid=me and h.source='campaign' and (c.frame#>>'{state,k}')::int>=200) into god;
 if op='bless' then
  other:=(arg->>'pid')::int;
  if not god or other=me or not exists(select from roads.account_hero h where h.pid=other) then raise exception 'requirements';end if;
 end if;
 if op='board' or op='bless' then
  insert into roads.purse(pid) select pid from roads.account_hero where pid in (me,other) order by pid on conflict do nothing;
  insert into roads.stores113(pid) select pid from roads.purse where pid in (me,other) order by pid on conflict do nothing;
 end if;
 -- Lock lots before purses. Refresh settles expired lots even when one party
 -- is offline. The receipt and both transfers commit together or not at all.
 if op='board' then
  now_at:=clock_timestamp();
  expiry:=array(select x.id from roads.auction113 x
   where x.ends<=now_at or x.seller is null
   order by (x.seller=me or x.bidder=me) desc nulls last,x.ends,x.id limit 64 for update skip locked);
  perform p.pid from roads.purse p where p.pid=me or p.pid in
    (select unnest(array[x.seller,x.bidder]) from roads.auction113 x where x.id=any(expiry))
    order by p.pid for update;
  for a in delete from roads.auction113 where id=any(expiry) returning * loop
   if a.seller is null then
    -- Deleted seller: return the escrowed bid.
    update roads.purse set coins=coins+a.price,rev=rev+1 where pid=a.bidder;
   elsif a.bidder is null then
    update roads.stores113 set stock[a.good+1]=stock[a.good+1]+1 where pid=a.seller;
    update roads.purse set rev=rev+1 where pid=a.seller;
   else
    update roads.stores113 set stock[a.good+1]=stock[a.good+1]+1 where pid=a.bidder;
    update roads.purse set coins=coins+a.price,rev=rev+1 where pid=a.seller;
    update roads.purse set rev=rev+1 where pid=a.bidder;
    insert into roads.receipt113 values(a.id,a.seller,a.bidder,a.good,a.price,a.ends);
   end if;
  end loop;
 else
  if op in ('bid','cancel') then
   select * into a from roads.auction113 where id=(arg->>'id')::int for update;
   if not found or a.seller is null then raise exception 'changed';end if;
   other:=a.bidder;
  elsif op='sell' then
   g:=(arg->>'good')::int;
   if g is null or g not between 0 and 4 then raise exception 'requirements';end if;
   if exists(select from roads.auction113 x where x.seller=me and x.good=g) then raise exception 'changed';end if;
  end if;
  perform pid from roads.purse where pid in (me,other) order by pid for update;
 end if;
 select * into w from roads.purse where pid=me;
 select * into s from roads.stores113 where pid=me;
 if s.pid is null or (clock_timestamp() at time zone 'Europe/Kyiv')::date<>d then raise exception 'changed';end if;
 jobs_done:=coalesce(w.stamp=d and w.mask<>0,false);
 if op<>'board' then
  if (arg->>'day')::date is distinct from d or (arg->>'rev')::bigint is distinct from w.rev then raise exception 'changed';end if;
  if op in ('bid','cancel') and a.ends<=clock_timestamp() then raise exception 'changed';end if;
  if op='harvest' then
   if not jobs_done or s.harvested=d then raise exception 'requirements';end if;
   update roads.stores113 set stock=array[stock[1]+1,stock[2]+1,stock[3],stock[4],stock[5]],harvested=d where pid=me;
  elsif op='craft' then
   if s.stock[1]<1 or s.stock[2]<1 then raise exception 'requirements';end if;
   update roads.stores113 set stock=array[stock[1]-1,stock[2]-1,stock[3]+1,stock[4],stock[5]] where pid=me;
  elsif op='iron' then
   if not jobs_done or w.mask<>7 or s.iron_day=d then raise exception 'requirements';end if;
   update roads.stores113 set stock[4]=stock[4]+1,iron_day=d where pid=me;
  elsif op='forge' then
   if s.stock[1]<1 or s.stock[4]<1 then raise exception 'requirements';end if;
   update roads.stores113 set stock=array[stock[1]-1,stock[2],stock[3],stock[4]-1,stock[5]+1] where pid=me;
  elsif op='deliver' then
   if not jobs_done or w.mask<>7 or s.delivered=d or s.stock[5]<1 then raise exception 'requirements';end if;
   update roads.stores113 set stock[5]=stock[5]-1,delivered=d where pid=me;
   update roads.purse set coins=coins+12 where pid=me;
  elsif op='sell' then
   if s.stock[g+1]<1 then raise exception 'requirements';end if;
   update roads.stores113 set stock[g+1]=stock[g+1]-1 where pid=me;
   insert into roads.auction113(seller,good,price) values(me,g,(array[3,3,7,4,8])[g+1]);
  elsif op='cancel' then
   if a.seller<>me or a.bidder is not null then raise exception 'changed';end if;
   delete from roads.auction113 where id=a.id;
   update roads.stores113 set stock[a.good+1]=stock[a.good+1]+1 where pid=me;
  elsif op='bid' then
   if me=a.seller or me=a.bidder then raise exception 'requirements';end if;
   offer:=case when a.bidder is null then (array[3,3,7,4,8])[a.good+1] else a.price+1 end;
   if offer>99 or (arg->>'price')::int is distinct from offer then raise exception 'changed';end if;
   if w.coins<offer then raise exception 'requirements';end if;
   update roads.purse set coins=coins-offer where pid=me;
   update roads.purse set coins=coins+a.price,rev=rev+1 where pid=a.bidder;
   update roads.auction113 set bidder=me,price=offer where id=a.id;
  elsif op='raid' then
   n:=(arg->>'role')::int;
   if n is null or n not between 0 and 2 then raise exception 'requirements';end if;
   insert into roads.raid113(pid,day,role) values(me,d,n);
  elsif op='claim' then
   if jsonb_typeof(arg->'torch') is distinct from 'boolean' then raise exception 'requirements';end if;
   use_torch:=(arg->>'torch')::bool;
   if (use_torch and s.stock[3]<1) or (select count(distinct role) from roads.raid113 where day=d)<2 then raise exception 'requirements';end if;
   update roads.raid113 set claimed=true where day=d and pid=me and not claimed;
   if not found then raise exception 'requirements';end if;
   if use_torch then update roads.stores113 set stock[3]=stock[3]-1 where pid=me;end if;
   amount:=case when use_torch then 20 else 10 end;
   update roads.purse set coins=coins+amount where pid=me;
  elsif op='bless' then
   insert into roads.bless113(giver,recipient,day) values(me,other,d);
   update roads.stores113 set stock[3]=stock[3]+1 where pid=other;
   update roads.purse set rev=rev+1 where pid=other;
  end if;
  update roads.purse set rev=rev+1 where pid=me returning * into w;
  select * into s from roads.stores113 where pid=me;
 end if;
 now_at:=clock_timestamp();
 select coalesce(jsonb_agg(t),'[]') into board from (
  select x.id,x.seller,p.name,x.good,x.price,x.bidder,
   case when x.bidder is null then (array[3,3,7,4,8])[x.good+1] when x.price<99 then x.price+1 end as next,
   greatest(1,ceil(extract(epoch from x.ends-now_at))::int) as "left"
   from roads.auction113 x join roads.player p on p.pid=x.seller
   where x.ends>now_at order by (x.seller=me) desc,x.ends,x.id offset skipn limit 13
 ) t;
 select coalesce(jsonb_agg(t),'[]') into recent from (
  select r.good,r.price,r.buyer=me as bought,p.name from roads.receipt113 r left join roads.player p
  on p.pid=case when r.buyer=me then r.seller else r.buyer end
  where me in (r.seller,r.buyer) order by r.ended desc,r.id desc limit 6
 ) t;
 select role,claimed into own_role,collected from roads.raid113 where day=d and pid=me;
 select array[count(*) filter(where role=0),count(*) filter(where role=1),count(*) filter(where role=2)]::int[],
 count(distinct role)>=2 into counts,won from roads.raid113 where day=d;
 select coalesce(jsonb_agg(t),'[]') into participants from (
  select u.pid,p.name,u.role,exists(select from roads.bless113 b where b.recipient=u.pid and b.day=d) as blessed
  from roads.raid113 u join roads.player p using(pid)
  where u.day=d and u.pid<>me order by u.joined desc,u.pid limit 12
 ) t;
 return jsonb_build_object('pid',me,'rev',w.rev,'day',d,'coins',w.coins,'stock',s.stock,'worked',jobs_done,
  'allJobs',jobs_done and w.mask=7,'ironTaken',coalesce(s.iron_day=d,false),'delivered',coalesce(s.delivered=d,false),
  'harvested',coalesce(s.harvested=d,false),'god',god,'given',exists(select from roads.bless113 where giver=me and day=d),
  'blessedBy',(select p.name from roads.bless113 b join roads.player p on p.pid=b.giver where b.recipient=me and b.day=d),
  'lots',board-12,'more',jsonb_array_length(board)>12,'recent',recent,'participants',participants,
  'raid',jsonb_build_object('role',own_role,'counts',counts,'won',won,'claimed',coalesce(collected,false)));
exception when unique_violation then raise exception 'changed';
end
$exchange$;
revoke all on function public.roads_exchange113(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_exchange113(text,jsonb) to authenticated;
