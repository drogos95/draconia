-- Night at the Five Fires. Campaign gold only. The login, main campaign and
-- every wallet mutation share the player lock used by public.roads_frame.
create table roads.rest126(
 id int generated always as identity primary key,
 pid int not null references roads.player(pid) on delete cascade,
 rev bigint not null, zone int not null check(zone between 0 and 4),
 spot text not null check(spot in ('field','inn','home','clan','shrine')),
 title text, keeper int, ward int not null check(ward between 0 and 10),
 tactic int not null check(tactic between 0 and 2),
 stake int not null check(stake in(0,10,30,100)),
 placed timestamptz not null default now(), ready timestamptz not null, closes timestamptz not null,
 ended timestamptz, lost boolean not null default false, hits int not null default 0 check(hits between 0 and 3)
);
create unique index resting126 on roads.rest126(pid) where ended is null;
create index nearby126 on roads.rest126(zone,closes) where ended is null and not lost and stake>0;
create table roads.encounter126(
 id int generated always as identity primary key, rest int not null references roads.rest126 on delete cascade,
 stamp timestamptz not null default now(), tick int not null, zone int not null,
 raider int not null references roads.player(pid) on delete cascade,
 sleeper int not null, attacker_won boolean not null, stake int not null,
 fee int not null default 0, tactic int not null, duel jsonb not null,
 revenge boolean not null, prize int not null default 0,
 check(raider<>sleeper),unique(tick,raider,sleeper)
);
create index defence126 on roads.encounter126(sleeper,id desc);
create index raids126 on roads.encounter126(raider,id desc);
create index account126 on roads.encounter126(rest);
create index gazette126 on roads.encounter126(stamp desc);
-- Escrow is debited on posting, paid once on capture or reclaimed by the
-- poster after expiry. Historical entries survive deletion of the target.
create table roads.bounty126(
 encounter int primary key, client int not null references roads.player(pid) on delete cascade,
 mark int not null, posted timestamptz not null default now(), hunter int, settled timestamptz,
 check(client<>mark)
);
create unique index sponsored126 on roads.bounty126(client) where settled is null;
create index wanted126 on roads.bounty126(mark,posted) where settled is null;
-- Never turn campaign money into exchange goods, even for room fees.
create table roads.income126(
 pid int primary key references roads.player(pid) on delete cascade,
 coins bigint not null default 0 check(coins>=0), rooms int not null default 0, tips int not null default 0
);
alter table roads.rest126 enable row level security;
alter table roads.encounter126 enable row level security;
alter table roads.bounty126 enable row level security;
alter table roads.income126 enable row level security;
revoke all on roads.rest126,roads.encounter126,roads.bounty126,roads.income126 from public,anon,authenticated;
revoke all on sequence roads.rest126_id_seq,roads.encounter126_id_seq from public,anon,authenticated;

-- Resolve one night encounter from the two saved campaign states. No client
-- values for stats, no reads from user tables and no edits to the campaign.
-- Index 1 always attacks, index 2 always defends. Hits land simultaneously.
create function roads.fight126(a jsonb,b jsonb,tactic int,defence int,fort int) returns jsonb
language plpgsql volatile security invoker set search_path='' as $fight$
declare
 stance int[] := array[tactic,defence];
 race int[]; job int[]; hp int[]; initial_hp int[]; max_hp int[]; mana int[]; scale_hp numeric[];
 base int[]; armour int[]; physical int[]; flame int[]; opening int[]; aid int[];
 spent boolean[] := array[false,false];
 fired boolean[] := array[false,false];
 shield int[] := array[0,0];
 casting boolean[]; rolls int[]; heal int[]; loss int[]; action_text text[];
 st jsonb; companion jsonb;
 lvl int; wins int; smith int; kit int; belt int; piece int; familiar int; affinity int;
 escort int; power_bonus int; lineage int;
 i int; j int; turn_no int; count_turns int;
 strike int; hurt int; low_hp boolean; crit boolean; log_rows text[] := array[]::text[];
begin
 if tactic is null or tactic not between 0 and 2 or defence is null or defence not between 0 and 2
    or fort is null or fort not between 0 and 10 then raise exception 'requirements'; end if;
 for i in 1..2 loop
  st := case when i=1 then a else b end;
  if jsonb_typeof(st) is distinct from 'object' or coalesce((st->>'dead')::boolean,false)
     or coalesce((st->>'h')::numeric,0)<=0 or coalesce((st->>'l')::integer,0) not between 1 and 15
     then raise exception 'requirements'; end if;
  lvl := (st->>'l')::integer;
  wins := least(1000,greatest(0,(st->>'k')::numeric))::int;
  job[i] := coalesce((st->>'c')::int,0);
  race[i] := coalesce((st->>'r')::int,0);
  lineage := (st->>'lineage121')::int;
  if (lineage=9 and race[i]=1 and wins>=7) or (lineage=18 and race[i]=0 and wins>=3) then
   race[i] := lineage;
  end if;
  mana[i] := least(3,greatest(0,(st->>'m')::int));
  smith := least(3,greatest(0,(st->>'made')::int));
  -- Same vitality formula as max() in the campaign. Scale the damage pool
  -- past 15 wins so a long-time player's extra HP cannot stall a night duel.
  kit := 7;
  for j in 0..5 loop
   piece := coalesce((st->'kit180'->>j)::int,0);
   if piece not between 0 and 7 then piece := 0; end if;
   kit := least(kit,piece);
   if j=0 then belt := piece; end if;
  end loop;
  max_hp[i] := 30+5*lvl+3*wins+3*belt+4*kit+case when race[i]=2 then 10 else 0 end
   +5*least(4,greatest(0,(st->'loot'->>2)::int))+4*least(4,greatest(0,(st->'loot'->>6)::int))
   +case when smith>=1 then 8 else 0 end;
  hp[i] := least(max_hp[i],(st->>'h')::numeric)::int;
  scale_hp[i] := max_hp[i]::numeric/(max_hp[i]-3*greatest(0,wins-15));

  -- Combat tiers use equipped w/a (not cosmetic lookw/looka). Cap their
  -- open-ended enhancement at 10. A PvE income/XP bonus never creates gold.
  base[i] := 4+lvl+least(9,wins)+2*least(10,greatest(0,(st->>'w')::numeric))::int
   +least(4,greatest(0,(st->'loot'->>0)::int))+case when smith>=2 then 3 else 0 end
   +case when job[i]=0 then 3 else 0 end;
  armour[i] := least(10,greatest(0,(st->>'a')::numeric))::int
   +least(4,greatest(0,(st->'loot'->>4)::int))+case when smith>=3 then 2 else 0 end;
  physical[i] := 0;
  flame[i] := 6+case when job[i]=1 then 7 else 0 end+2*least(4,greatest(0,(st->'loot'->>7)::int));
  opening[i] := 0;
  aid[i] := 0;
  -- Only the selected pet whose beacon is lit and the escort who is home.
  familiar := (st->>'familiar')::int;
  if familiar between 0 and 6 and (st->>'beacons')::int >= (array[1,3,5,1,3,5,1])[familiar+1] then
   affinity := 1+least(60,greatest(0,(st->'famXP'->>familiar)::int))/15;
   if familiar in (0,3,6) then physical[i] := affinity;
   elsif familiar in (2,5) then flame[i] := flame[i]+3*affinity;
   end if;
  end if;
  escort := (st->>'escort57')::int;
  companion := case when escort between 0 and 5 then st->'crew'->escort
                    when escort in (6,7) then st->'kin57'->(escort-6) end;
  if companion is not null and companion->>'trip' is null then
   power_bonus := least(3,greatest(0,(companion->>'lv')::int)/5);
   case (companion->>'role')::int
    when 0 then physical[i] := physical[i]+2+power_bonus;
    when 2 then flame[i] := flame[i]+3+power_bonus;
    when 4 then aid[i] := 3+power_bonus;
    when 5 then opening[i] := 4+power_bonus;
    else null;
   end case;
  end if;
 end loop;
 initial_hp := hp;
 for turn_no in 1..10 loop
  count_turns := turn_no;
  -- Choose both actions before either side can see the other's roll.
  for i in 1..2 loop
   casting[i] := stance[i]=1 and mana[i]>0;
   if casting[i] then
    mana[i] := mana[i]-1;
    fired[i] := true;
   elsif stance[i]=2 and shield[i]=0 and mana[i]>0 then
    shield[i] := 2;
    mana[i] := mana[i]-1;
   end if;
  end loop;
  for i in 1..2 loop
   j := 3-i;
   low_hp := 2*hp[i]<=max_hp[i];
   rolls[i] := 1+floor(random()*6)::int;
   strike := base[i]+rolls[i]+case when turn_no=1 then opening[i] else 0 end;
   action_text[i] := case when casting[i] then 'вогонь' when stance[i]=0 then 'натиск'
                          when shield[i]>0 then 'щит і удар' else 'удар' end;
   strike := strike+case when casting[i] then flame[i] else physical[i] end;
   if stance[i]=0 then strike := strike+3; end if;
   crit := job[i]=2 and random()<0.25;
   -- Passive effects use the start-of-round HP snapshot, as in raceTurn125.
   heal[i] := 0;
   if race[i]=1 then
    if casting[i] then strike := strike+5;
    elsif fired[i] and not spent[i] then
     mana[i] := 1;
     spent[i] := true;
     action_text[i] := action_text[i]||' +1 MP';
    end if;
   elsif race[i]=2 and shield[i]>0 then strike := strike+8;
   elsif race[i]=3 and not casting[i] then
    strike := strike+case when 2*hp[j]<=max_hp[j] then 10 else 4 end;
   elsif race[i]=4 then
    strike := strike+case when casting[i] then case when low_hp then 8 else 3 end
                          when low_hp then 6 else 0 end;
   elsif race[i]=5 then heal[i] := case when low_hp then 6 else 3 end;
   elsif race[i]=9 and casting[i] then
    strike := strike+case when turn_no=1 then 7 else 3 end;
    if turn_no=1 then action_text[i] := 'вогонь із тіні'; end if;
   elsif race[i]=18 and casting[i] then strike := strike+case when low_hp then 3 else 8 end;
   end if;
   if crit then
    strike := strike+9;
    action_text[i] := action_text[i]||' крит.';
   end if;
   if low_hp and aid[i]>0 then
    heal[i] := heal[i]+aid[i];
    aid[i] := 0;
   end if;
   heal[i] := least(max_hp[i]-hp[i],heal[i]);
   if heal[i]>0 then action_text[i] := action_text[i]||' +'||heal[i]||' HP'; end if;

   hurt := greatest(1,strike-armour[j]);
   if shield[j]>0 and stance[i]<>0 then hurt := (hurt+1)/2; end if;
   if race[j]=9 and casting[j] and turn_no=1 then hurt := (hurt+1)/2; end if;
   if race[j]=18 and 2*hp[j]>max_hp[j] then hurt := greatest(1,hurt-2); end if;
   if j=2 then hurt := greatest(1,round(hurt*(100-3*fort)/100.0)::int); end if;
   -- Exhaustion breaks long stalemates. Damage shown is in campaign HP.
   loss[j] := ceil((hurt+greatest(0,turn_no-6)*3)*scale_hp[j])::int;
  end loop;
  -- Stop the exchange at the first lethal hit. Counting all overkill as
  -- zero HP on both sides used to turn most evenly matched fights into draws.
  if loss[1]>=hp[1]+heal[1] or loss[2]>=hp[2]+heal[2] then
   i := case when (hp[1]+heal[1])*loss[2]>(hp[2]+heal[2])*loss[1] then 1 else 2 end;
   j := 3-i;
   loss[i] := least(hp[i]+heal[i]-1,loss[i]*(hp[j]+heal[j])/loss[j]);
   loss[j] := hp[j]+heal[j];
  end if;
  for i in 1..2 loop
   hp[i] := greatest(0,hp[i]+heal[i]-loss[i]);
   shield[i] := greatest(0,shield[i]-1);
  end loop;
  log_rows := array_append(log_rows,format('%s. Напад · %s −%s (🎲%s) · Оборона · %s −%s (🎲%s)',
   turn_no,action_text[1],loss[2],rolls[1],action_text[2],loss[1],rolls[2]));
  exit when hp[1]=0 or hp[2]=0;
 end loop;
 -- Equal finishing times or equal shares of health after ten rounds favour the defender.
 return jsonb_build_object('won',hp[1]*max_hp[2]>hp[2]*max_hp[1],
      'rounds',count_turns,'log',log_rows,'hp',hp,'start',initial_hp);
end
$fight$;
revoke all on function roads.fight126(jsonb,jsonb,int,int,int) from public,anon,authenticated;
-- No exposure by disconnect or by loading an old save. This predicate is
-- shared by the list and raid execution, which checks again under both locks.
create function roads.eligible126(id126 int, hero jsonb, who int, town int)
returns boolean language sql stable security invoker set search_path='' as $match$
 select exists(
  select from roads.rest126 r
  join roads.campaign c on c.pid=r.pid and c.rev=r.rev
  join roads.account_hero a on a.pid=r.pid and a.source='campaign'
  where r.id=id126 and r.pid<>who and r.keeper is distinct from who and r.zone=town and r.ended is null
    and r.ready<=statement_timestamp() and r.closes>statement_timestamp()
    and r.stake>0 and not r.lost and r.hits<3
    and c.frame#>>'{state,night126}'=r.id::text
    and (c.frame#>>'{state,g}')::bigint>=r.stake
    and (hero->>'k')::int>=1 and (c.frame#>>'{state,k}')::int>=1
    -- Combat scales wins beyond 15, so treat all veterans at that cap alike.
    and abs(least(15,(hero->>'k')::int)-least(15,(c.frame#>>'{state,k}')::int))<=5
    and abs((hero->>'l')::int-(c.frame#>>'{state,l}')::int)<=2
    and (c.frame#>>'{state,zone}')::int=town
    and c.frame#>>'{state,e}' is null and coalesce(c.frame#>>'{state,dead}','false')='false'
    and not exists(select from roads.silence where (viewer=who and author=r.pid) or (author=who and viewer=r.pid))
    and not exists(select from roads.encounter126 e where e.tick=roads.tick122() and e.raider=who and e.sleeper=r.pid)
 )
$match$;
revoke all on function roads.eligible126(int,jsonb,int,int) from public,anon,authenticated;

create function roads.night126(op text,arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $night$
declare
 me int; peer int; who int; defeated int; hero jsonb; other jsonb; dest jsonb;
 now126 timestamptz:=statement_timestamp(); d int:=roads.tick122(); town int; tier int; fort int;
 own_rev bigint; purse bigint; delta bigint:=0; bonus int:=0; fee int:=0;
 place text; st int; which int; pick int; token int; note text:=''; msg text; entry text;
 bed roads.rest126; rec roads.encounter126; task roads.bounty126; venue126 roads.venue;
 guild126 int; chief126 int; ready126 boolean; active126 int; fought int;
 duel jsonb; result boolean; revenge126 boolean; choices jsonb:='[]'; answer jsonb; changed boolean:=false;
begin
 if op is null or op not in('panel','sleep','rise','raid','bounty','refund','collect','practice','hold')
    or jsonb_typeof(arg) is distinct from 'object' or octet_length(arg::text)>700 then raise exception 'requirements';end if;
 select pid into me from roads.player where uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 foreach entry in array array['id','inn','pick','stake','fee'] loop
  if arg?entry and coalesce(arg->>entry,'')!~'^(0|[1-9][0-9]{0,8})$' then raise exception 'requirements';end if;
 end loop;
 token:=(arg->>'id')::int;pick:=(arg->>'pick')::int;which:=(arg->>'inn')::int;st:=(arg->>'stake')::int;
 if op='raid' then
  select pid into peer from roads.rest126 where id=token;
  if peer is null or peer=me then raise exception 'changed'; end if;
 end if;
 if op not in('panel','practice') then
  perform pid from roads.player where pid in (me,peer) order by pid for update;
  perform pid from roads.campaign where pid in (me,peer) order by pid for update;
 end if;
 select c.rev,c.frame->'state',coalesce((c.frame#>>'{look,tier118}')::int,0)
  into own_rev,hero,tier from roads.campaign c join roads.account_hero a using(pid)
  where c.pid=me and a.source='campaign';
 if hero->>'k' is null or hero->>'g' is null or own_rev is null then raise exception 'profile';end if;
 town:=(hero->>'zone')::int;purse:=(hero->>'g')::bigint;active126:=(hero->>'night126')::int;
 ready126:=coalesce((hero->>'k')::int>=1 and (hero->>'h')::numeric>0 and hero->>'e' is null
     and coalesce(hero->>'dead','false')='false' and town between 0 and 4,false);
 select guild into guild126 from roads.citizen where pid=me;
 fort:=case when tier>0 then least(10,1+tier/4+case when hero->>'ward126'='1' then 1 else 0 end) else 0 end;
 if op in('hold','rise') then
  -- Only the exact sleep token can wake the hero. Rev may have advanced after a fight.
  if token is null or token is distinct from active126 then raise exception 'changed'; end if;
  if op='hold' then
   update roads.rest126 set ready=now126+interval '90 seconds'
    where pid=me and id=token and ended is null and not lost and closes>now126;
   return jsonb_build_object('resting',found);
  end if;
  update roads.rest126 set ended=now126 where pid=me and id=token and ended is null returning * into bed;
  hero:=hero-'night126';active126:=null;changed:=true;
  note:=case when coalesce(bed.hits,0)=0 then 'Ніч минула тихо. Навіть шинкар не хропів.'
        when bed.lost then 'Після першої поразки варта закрила шлях нападникам.'
        else 'Оборона встояла. Сусіди просять наступного разу битися тихіше.' end;
 elsif active126 is not null then
  if op<>'panel' then raise exception 'asleep'; end if;
  select * into bed from roads.rest126 where pid=me and id=active126;
  return jsonb_build_object('sleep',active126,'rev',own_rev,'closes',bed.closes,'spot',bed.spot,'stake',bed.stake,'ward',bed.ward,'title',bed.title,'pick',bed.tactic,'hits',bed.hits,'lost',bed.lost);
 elsif op='practice' then
  if coalesce(hero->>'dead','false')<>'false' or hero->>'e' is not null or pick is null then raise exception 'requirements';end if;
  return jsonb_build_object('practice',roads.fight126(hero,hero,pick,(arg->>'id')::int,0));
 elsif op<>'panel' then
  if arg->>'rev' is distinct from own_rev::text or arg->>'tick' is distinct from d::text then raise exception 'changed';end if;
  if not ready126 then raise exception 'requirements';end if;
  if op='sleep' then
   place:=arg->>'spot';
   if place is null or place not in ('field','home','clan','inn','shrine') or pick is null or pick not between 0 and 2
     or st is null or st not in(10,30,100) then raise exception 'requirements';end if;
   if place='home' then
    if tier<1 then raise exception 'requirements';end if;
    msg:='Оселя';
   elsif place='clan' then
    if guild126 is null or not exists(select from roads.household where id=guild126) then raise exception 'requirements';end if;
    fort:=least(9,3+(select count(*)::int from roads.citizen where guild=guild126)/5);msg:='Кланова казарма';
   elsif place='inn' then
    select * into venue126 from roads.venue where id=which and kind='inn' and zone=town
      and exists(select from roads.account_hero owner126 where owner126.pid=roads.venue.pid and owner126.source='campaign')
      and not exists(select from roads.silence where (viewer=me and author=roads.venue.pid) or (author=me and viewer=roads.venue.pid));
    if not found then raise exception 'changed';end if;
    chief126:=venue126.pid;msg:=venue126.title;fort:=3;fee:=case when chief126=me then 0 else 5 end;
   elsif place='shrine' then
    if (hero->>'k')::int<200 then raise exception 'requirements';end if;
    msg:='Обитель бога';fort:=10;st:=0;
   else fort:=0;msg:='Просто неба';end if;
   if purse<st+fee or fee is distinct from (arg->>'fee')::int then raise exception 'requirements';end if;
   if fee>0 then
    insert into roads.income126(pid,coins,rooms) values(chief126,fee,1)
     on conflict(pid) do update set coins=roads.income126.coins+excluded.coins,rooms=roads.income126.rooms+1;
   end if;
   update roads.rest126 set ended=now126 where pid=me and ended is null;
   insert into roads.rest126(pid,rev,zone,spot,title,keeper,ward,tactic,stake,ready,closes)
    values(me,own_rev+1,town,place,msg,chief126,fort,pick,st,now126+interval '90 seconds',now126+interval '8 hours')
    returning * into bed;
   update roads.player set zone=null where pid=me;
   update roads.campaign set rev=rev+1,frame=jsonb_set(jsonb_set(frame,'{state,night126}',to_jsonb(bed.id)),'{state,g}',to_jsonb(purse-fee)),
     changed=clock_timestamp() where pid=me;
   return jsonb_build_object('sleep',bed.id,'rev',own_rev+1,'closes',bed.closes,'spot',bed.spot,'stake',st,'ward',fort,'title',msg,'pick',pick,'hits',0,'lost',false);
  elsif op='raid' then
   select * into bed from roads.rest126 where id=token for update;
   if not roads.eligible126(token,hero,me,town) or
     (select count(*) from roads.encounter126 e where e.tick=d and e.raider=me)>=3 then raise exception 'changed';end if;
   fee:=case when bed.spot='inn' then 20 else 0 end;
   if st is distinct from bed.stake or fee is distinct from (arg->>'fee')::int or purse<st+fee
     or pick is null or pick not between 0 and 2 then raise exception 'requirements';end if;
   select frame->'state' into other from roads.campaign where pid=peer;
   duel:=roads.fight126(hero,other,pick,bed.tactic,bed.ward);result:=(duel->>'won')::boolean;
   who:=case when result then me else peer end;defeated:=case when result then peer else me end;
   revenge126:=exists(select from roads.encounter126 e where e.sleeper=me and e.raider=peer and e.attacker_won and e.stamp>now126-interval '24 hours');
   -- Acquire the contract row before deciding who is paid. No self-awards.
   select * into task from roads.bounty126 b where b.mark=defeated and b.client<>who and b.settled is null
    and b.posted>now126-interval '24 hours' order by b.posted,b.encounter limit 1 for update;
   if found then
    bonus:=20;
    update roads.bounty126 set hunter=who,settled=now126 where encounter=task.encounter;
   end if;
   insert into roads.encounter126(rest,tick,zone,raider,sleeper,attacker_won,stake,fee,tactic,duel,revenge,prize)
    values(token,d,town,me,peer,result,st,fee,pick,duel,revenge126,bonus) returning * into rec;
   if fee>0 then
    insert into roads.income126(pid,coins,tips) values(bed.keeper,fee,1)
     on conflict(pid) do update set coins=roads.income126.coins+excluded.coins,tips=roads.income126.tips+1;
   end if;
   delta:=case when result then st+bonus else -st end-fee;
   update roads.campaign set rev=rev+1,frame=jsonb_set(frame,'{state,g}',to_jsonb((other->>'g')::bigint+
    case when result then -st else st+bonus end)),changed=clock_timestamp() where pid=peer;
   update roads.rest126 set hits=hits+1,lost=result,rev=rev+1 where id=token;
   note:=case when result then case when revenge126 then 'Помста вдалася!' else 'Перемога!' end else 'Оборона встояла.' end;
   changed:=true;
  elsif op='bounty' then
   select * into rec from roads.encounter126 where id=token and sleeper=me and attacker_won and stamp>now126-interval '24 hours';
   if not found or purse<20 or exists(select from roads.bounty126 where client=me and settled is null)
     or exists(select from roads.bounty126 where encounter=token)
     or exists(select from roads.silence where (viewer=me and author=rec.raider) or (viewer=rec.raider and author=me)) then raise exception 'requirements';end if;
   insert into roads.bounty126(encounter,client,mark) values(token,me,rec.raider);
   delta:=-20;changed:=true;note:='Варта прийняла 20 ⬡ у заставу на 24 години.';
  elsif op='refund' then
   update roads.bounty126 set settled=now126 where encounter=token and client=me and settled is null and posted<=now126-interval '24 hours';
   if not found then raise exception 'changed';end if;
   delta:=20;changed:=true;note:='Заставу повернуто.';
  elsif op='collect' then
   if coalesce(arg->>'amount','')!~'^[1-9][0-9]{0,17}$' then raise exception 'requirements';end if;
   update roads.income126 set coins=0 where pid=me and coins>0 and coins=(arg->>'amount')::bigint;
   if not found then raise exception 'changed'; end if;
   delta:=(arg->>'amount')::bigint;changed:=true;note:='Виторг за кімнати та підкупи отримано.';
  end if;
 end if;
 if changed then
  purse:=purse+delta;
  hero:=jsonb_set(hero,'{g}',to_jsonb(purse));
  update roads.campaign set rev=rev+1,frame=jsonb_set(frame,'{state}',hero),changed=clock_timestamp()
    where pid=me returning rev into own_rev;
 end if;
 select count(*) into fought from roads.encounter126 e where e.tick=d and e.raider=me;
 if fought<3 and ready126 then
  select coalesce(jsonb_agg(q),'[]') into choices from (
   select r.id,pp.name,r.spot,r.title,r.stake,r.ward,case when r.spot='inn' then 20 else 0 end fee,
    (cc.frame#>>'{state,l}')::int as level,(cc.frame#>>'{state,k}')::int as wins,
    exists(select from roads.encounter126 e where e.raider=r.pid and e.sleeper=me and e.stamp>now126-interval '24 hours' and e.attacker_won) as revenge,
    exists(select from roads.bounty126 b where b.mark=r.pid and b.client<>me and b.settled is null and b.posted>now126-interval '24 hours') as prize
    from roads.rest126 r join roads.player pp on pp.pid=r.pid join roads.campaign cc on cc.pid=r.pid
    where r.zone=town and r.ended is null and not r.lost and r.stake>0 and r.closes>now126
      and roads.eligible126(r.id,hero,me,town)
    order by revenge desc, prize desc, r.id limit 12
  )q;
 end if;
 return jsonb_build_object(
   'note',note,'delta',delta,'rev',own_rev,'tick',d,'until',to_timestamp((d+1)::bigint*14400),
   'zone',town,'gold',purse,'hp',hero->'h','mp',hero->'m','left',3-fought,'ready',ready126,'home',fort,'shrine',(hero->>'k')::int>=200,
   'clan',case when exists(select from roads.household where id=guild126) then
    least(9,3+(select count(*)::int from roads.citizen where guild=guild126)/5) else 0 end,
   'income',coalesce((select coins from roads.income126 where pid=me),0),
   'inns',coalesce((select jsonb_agg(t) from (
     select i.id,i.title,case when i.pid=me then 0 else 5 end fee from roads.venue i
       where i.zone=town and i.kind='inn'
       and exists(select from roads.account_hero owner126 where owner126.pid=i.pid and owner126.source='campaign')
       and not exists(select from roads.silence where (viewer=me and author=i.pid) or (author=me and viewer=i.pid))
       order by (i.pid=me) desc,i.title,i.id limit 30)t),'[]'),
   'targets',choices,'last',case when op='rise' then token end,'battle',case when op='raid' then rec.id end,
   'mine',(select jsonb_build_object('id',b.encounter,'name',coalesce(p.name,'Мандрівник'),
     'expires',b.posted+interval '24 hours','expired',b.posted<=now126-interval '24 hours')
     from roads.bounty126 b left join roads.player p on p.pid=b.mark
     where b.client=me and b.settled is null),
   'wanted',coalesce((select jsonb_agg(w) from (
     select p.name,b.posted+interval '24 hours' as expires,b.mark=me as mine
      from roads.bounty126 b join roads.player p on p.pid=b.mark where b.settled is null
      and b.posted>now126-interval '24 hours' and not exists(select from roads.silence where (viewer=me and author=b.mark) or (author=me and viewer=b.mark))
      order by (b.mark=me) desc,b.posted desc limit 10)w),'[]'),
   'night',(select jsonb_build_object('id',r.id,'title',r.title,'hits',r.hits,'lost',r.lost,'fee',case when r.spot='inn' and r.keeper<>me then 5 else 0 end,
      'stamp',r.placed,'net',r.stake*(r.hits-2*r.lost::int)+coalesce((select sum(e.prize) from roads.encounter126 e where e.rest=r.id and not e.attacker_won),0))
      from roads.rest126 r where r.pid=me order by r.id desc limit 1),
   'history',coalesce((select jsonb_agg(m) from (
      select e.id,e.stamp,e.rest,coalesce(p.name,'Мандрівник') as name,e.raider=me as attack,
       e.stake,e.fee,e.prize,e.revenge,e.duel,e.zone,r.title,r.tactic as defence,e.tactic,r.ward,
       e.sleeper=me and e.attacker_won and e.stamp>now126-interval '24 hours' and p.pid is not null
        and not exists(select from roads.bounty126 b where b.encounter=e.id) as post,
       case when e.raider=me then (case when e.attacker_won then e.stake+e.prize else -e.stake end)-e.fee
        when e.attacker_won then -e.stake else e.stake+e.prize end as net
       from roads.encounter126 e join roads.rest126 r on r.id=e.rest left join roads.player p
        on p.pid=case when e.raider=me then e.sleeper else e.raider end and not exists(
         select from roads.silence where (viewer=me and author=p.pid) or (author=me and viewer=p.pid))
       where me in (e.raider,e.sleeper)
       order by e.id desc limit 12)m),'[]')
 );
end
$night$;
revoke all on function roads.night126(text,jsonb) from public,anon,authenticated;
create function public.roads_night126(op text,arg jsonb default '{}'::jsonb) returns jsonb
language sql security definer set search_path='' as $api$ select roads.night126(op,arg) $api$;
revoke all on function public.roads_night126(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_night126(text,jsonb) to authenticated;

-- Two public headlines, filtered by the same city and mute controls. Neither
-- remaining gold nor a live address, sleep plan or private battle log is exposed.
create or replace function public.roads_paper122(op text,arg jsonb default '{}'::jsonb) returns jsonb
language sql security definer set search_path='' as $paper$
 select roads.paper122(op,arg)||jsonb_build_object('night',coalesce((select jsonb_agg(t) from (
    select a.name as raider,b.name as defender,e.attacker_won as won,e.zone,e.revenge,e.prize,
            (e.stamp at time zone 'Europe/Kyiv')::date as issue
     from roads.encounter126 e join roads.player a on a.pid=e.raider join roads.player b on b.pid=e.sleeper
     join roads.player reader on reader.uid=auth.uid()
     where e.stamp>=now()-interval '7 days' and ((arg->>'zone') is null or e.zone=(arg->>'zone')::int)
       and not exists(select from roads.silence s where (s.viewer=reader.pid and s.author in(e.raider,e.sleeper))
             or (s.author=reader.pid and s.viewer in(e.raider,e.sleeper)))
     order by e.stamp desc,e.id desc limit 2)t),'[]'))
$paper$;
revoke all on function public.roads_paper122(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_paper122(text,jsonb) to authenticated;
