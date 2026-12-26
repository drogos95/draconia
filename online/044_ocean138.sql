-- One fleet per verified campaign. A ship can explore independently of its hero.
-- Never copy a local logbook into a server fleet. Only a daily delivery can add
-- to the public kingdom's stores. No writes to hero, wallet or clan inventory.
create table roads.fleet138 (
 pid int primary key references roads.player(pid) on delete cascade,
 rev bigint not null default 0,
 ship smallint not null default 0 check(ship between 0 and 3),
 marks int not null default 0 check(marks between 0 and 1000000),
 finds int not null default 0 check(finds between 0 and 32767),
 ports int not null default 0 check(ports between 0 and 31),
 dest smallint not null default -1 check(dest between -1 and 4),
 origin smallint not null default 0 check(origin between 0 and 4),
 site smallint not null default -1 check(site between -1 and 2),
 sold boolean not null default false,
 day date not null default roads.today(),
 markets int not null default 0 check(markets between 0 and 31),
 supply date
);
alter table roads.fleet138 enable row level security;
revoke all on roads.fleet138 from public,anon,authenticated;

create function public.roads_ocean138(op text,arg jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $ocean$
declare
 actor int; hero jsonb; wins int; port int; pick int; f roads.fleet138;
 today date:=roads.today(); bonus int:=0; fee int; shipment int:=0;
begin
 select p.pid into actor from roads.player p where p.uid=auth.uid() for update;
 if actor is null then raise exception 'profile';end if;
 select c.frame->'state' into hero from roads.campaign c join roads.account_hero a using(pid)
  where c.pid=actor and a.source='campaign' for update of c;
 wins:=(hero->>'k')::int;port:=(hero->>'zone')::int;
 if coalesce(wins,-1)<0 or coalesce(port,-1) not between 0 and 4 then raise exception 'profile';end if;
 if jsonb_typeof(arg) is distinct from 'object' or op is null or op not in ('read','sail','land','trade','return','upgrade')
  then raise exception 'invalid138';end if;
 insert into roads.fleet138(pid) values(actor) on conflict do nothing;
 select * into strict f from roads.fleet138 where pid=actor for update;
 if f.day<>today then f.markets:=0; f.day:=today;end if;
 if op<>'read' then
  if (arg->'rev') is distinct from to_jsonb(f.rev) or arg->>'day' is distinct from today::text
   then raise exception 'stale138';end if;
  if coalesce((hero->>'dead')::boolean,false) or coalesce(hero->>'e','')<>'' or coalesce(hero->>'room','')<>''
    or hero->>'place' is distinct from 'travel' then raise exception 'travel138';end if;
  if op in ('sail','land') then
   if jsonb_typeof(arg->'pick') is distinct from 'number' or arg->>'pick'!~'^[0-4]$' then raise exception 'invalid138';end if;
   pick:=(arg->>'pick')::int;
  end if;
  if op='sail' then
   if f.dest<>-1 or wins<(array[1,10,30,80,200])[pick+1] then raise exception 'invalid138';end if;
   f.dest:=pick; f.origin:=port; f.site:=-1; f.sold:=false;
  elsif op='land' then
   if f.dest<0 or f.site<>-1 or pick>2 or arg->'answer' is distinct from
      to_jsonb((array[0,1,1,1,0,1,0,1,0,1,0,0,1,1,0])[f.dest*3+pick+1]) then raise exception 'invalid138';end if;
   f.site:=pick;
   f.ports:=f.ports | (1<<f.dest);
   f.finds:=f.finds | (1<<(f.dest*3+pick));
  elsif op='trade' then
   if f.dest<0 or f.site<0 or f.sold or (f.markets & (1<<f.dest))<>0 then raise exception 'invalid138';end if;
   bonus:=2+f.ship+case when f.origin=(array[2,3,1,4,0])[f.dest+1] then 2 else 0 end;
   f.marks:=least(1000000,f.marks+bonus);
   f.markets:=f.markets | (1<<f.dest);f.sold:=true;
   if f.supply is distinct from today and wins>=30 then
    update roads.domains121 set stock=stock+1,rev=rev+1
     where founder=actor and kind='kingdom' and not personal and stock<100000000;
    if found then f.supply:=today;shipment:=1;end if;
   end if;
  elsif op='return' then
   if f.dest<0 then raise exception 'invalid138';end if;
   f.dest:=-1; f.site:=-1; f.sold:=false;
  elsif op='upgrade' then
   fee:=(array[4,10,18])[f.ship+1];
   if f.dest<>-1 or fee is null or f.marks<fee then raise exception 'invalid138';end if;
   f.marks:=f.marks-fee;f.ship:=f.ship+1;
  end if;
  f.rev:=f.rev+1;
  update roads.fleet138 set rev=f.rev,ship=f.ship,marks=f.marks,finds=f.finds,ports=f.ports,
   dest=f.dest,origin=f.origin,site=f.site,sold=f.sold,day=f.day,markets=f.markets,supply=f.supply where pid=actor;
 end if;
 return (to_jsonb(f)-'pid'-'supply')||jsonb_build_object('wins',wins,'zone',port,'bonus',bonus,'shipment',shipment,
  'canSupply',f.supply is distinct from today and wins>=30 and exists(
    select from roads.domains121 where founder=actor and kind='kingdom' and not personal and stock<100000000));
end $ocean$;
revoke all on function public.roads_ocean138(text,jsonb) from public,anon;
grant execute on function public.roads_ocean138(text,jsonb) to authenticated;
