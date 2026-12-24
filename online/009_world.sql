-- The world reads only verified campaign projections. All dates follow Kyiv.
create function roads.today() returns date language sql stable set search_path='' as $$
 select (now() at time zone 'Europe/Kyiv')::date
$$;
create table roads.household(
 id int generated always as identity primary key,
 title text not null check(length(title) between 2 and 22 and title ~ '^[a-zA-Z0-9А-Яа-яІіЇїЄєҐґ _-]+$'),
 chief int references roads.player(pid) on delete set null, fund int not null default 0 check(fund>=0), stones int not null default 0
);
create unique index house_title on roads.household(lower(title));
create table roads.citizen(
 pid int primary key references roads.campaign(pid) on delete cascade,
 born date not null default roads.today(), rev bigint not null default 0,
 guild int references roads.household(id) on delete set null,
 mate int unique references roads.player(pid) on delete set null, home int not null default 0,
 trade int check(trade between 0 and 2), stock int[] not null default '{0,0,0}',
 residence int not null check(residence between 0 and 4)
);
create index citizen_guild on roads.citizen(guild);
create index citizen_born on roads.citizen(born,pid);
create table roads.deed(
 id bigint generated always as identity primary key, pid int not null references roads.citizen on delete cascade,
 day date not null default roads.today(), kind text not null, n int not null default 1,
 peer int references roads.player(pid) on delete set null, place int, guild int,
 announced boolean not null default false, at_time timestamptz not null default now()
);
create index deed_news on roads.deed(id desc) where announced;
create index deed_recent on roads.deed(day,kind,pid);
create index deed_person on roads.deed(pid,day,kind);
create unique index deed_daily on roads.deed(pid,day,kind) where kind in ('craft','aid','build','vote','riddle','nest','prize','found','propose','gift','join','campaign','story','donate','repair','mentor');
create function roads.chronicle() returns trigger language plpgsql security definer set search_path='' as $$
declare k int:=(new.frame#>>'{state,k}')::int; lvl int:=(new.frame#>>'{state,l}')::int;
begin
 if tg_op='INSERT' then
  insert into roads.citizen(pid,residence) values(new.pid,(new.frame#>>'{state,zone}')::int);
 elsif k>(old.frame#>>'{state,k}')::int then
  insert into roads.deed(pid,kind,n,announced) values(new.pid,'dragon',k,true);
 elsif lvl>(old.frame#>>'{state,l}')::int then
  insert into roads.deed(pid,kind,n,announced) values(new.pid,'level',lvl,lvl in (5,10,15));
 end if;
 return new;
end $$;
insert into roads.citizen(pid,residence) select pid,(frame#>>'{state,zone}')::int from roads.campaign;
create trigger world_progress after insert or update of frame on roads.campaign for each row execute function roads.chronicle();
create index deed_inbox on roads.deed(peer,id desc) where kind in ('mentor','gift');
create index deed_place on roads.deed(place,day,kind);
create table roads.challenge(
 id integer generated always as identity primary key, a int not null references roads.citizen on delete cascade,
 b int not null references roads.citizen on delete cascade, day date not null default roads.today(),
 stance int not null check(stance between 0 and 2), result int, check(a<>b)
);
create unique index duel_pair on roads.challenge(day,least(a,b),greatest(a,b));
create index challenges_from on roads.challenge(a,day);
create index challenges_to on roads.challenge(b,day);
create table roads.lot(
 id integer generated always as identity primary key, seller int not null references roads.citizen on delete cascade,
 good int not null check(good between 0 and 2), price int not null check(price between 2 and 8),
 unique(seller,good)
);
create table roads.siege(
 day date primary key, need int not null, damage int not null default 0
);
create table roads.promise(
 sender int primary key references roads.citizen on delete cascade,
 recipient int not null references roads.citizen on delete cascade, day date not null default roads.today(), check(sender<>recipient)
);
create table roads.notice(
 id bigint generated always as identity primary key, guild int references roads.household on delete cascade,
 pid int references roads.citizen on delete cascade, body text not null check(length(body) between 1 and 160),
 posted timestamptz not null default now()
);
create index notice_guild on roads.notice(guild,id desc);
do $$
declare t text;
begin
 foreach t in array array['household','citizen','deed','challenge','lot','siege','promise','notice'] loop
 execute format('alter table roads.%I enable row level security',t);
 execute format('revoke all on roads.%I from public,anon,authenticated',t);
 end loop;
end $$;
revoke all on function roads.today(),roads.chronicle() from public,anon,authenticated;

create function public.roads_world(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me int; w roads.citizen; target roads.citizen; lotrow roads.lot; duel roads.challenge;
 d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 act text:=coalesce(arg->>'do',''); other int:=(arg->>'id')::int; choice int:=(arg->>'pick')::int;
 skipn int:=least(100000,greatest(0,(arg->>'skip')::int));
 category text:=coalesce(arg->>'group',case when op='board' then 'new' else 'all' end); k int; z int; num int; num2 int; winner int; leader int;
 rows80 jsonb:='[]'; extra jsonb:='{}'; done text[]; report text:=''; goal int;
 story int;
begin
 select pid,coalesce((guise->>'wins')::int,0) into me,k from roads.player where uid=auth.uid();
 if me is null then raise exception 'profile';end if;
 if op is null or op not in ('news','board','people','duels','guild','market','family','boss','council','secret','person') then raise exception 'unknown';end if;
 if act<>'' then
  -- Lock both participants in a stable order for reciprocal actions.
  if act in ('take','reject') then
   select a into num from roads.challenge where id=other and b=me;
  elsif act='buy' then
   select seller into num from roads.lot where id=other;
  elsif act in ('nest','divorce') then
   select mate into num from roads.citizen where pid=me;
  else num:=other;end if;
  perform pid from roads.citizen where pid in(me,num) order by pid for update;
 end if;
 select * into w from roads.citizen where pid=me;
 z:=coalesce(w.residence,0);
 story:=get_byte(decode(md5(me::text||'/'||d::text),'hex'),0)%4;
 select greatest(3,least(3000,count(distinct pid)::int*2)) into goal from roads.deed where day between d-7 and d-1 and kind='strike';
 select peer into leader from roads.deed where kind='vote' and place=z and day>=wk-7 and day<wk and peer is not null group by peer order by count(*) desc,min(id) limit 1;
 if act<>'' then
  if w.pid is null or (arg->>'rev')::bigint is distinct from w.rev or arg->>'date' is distinct from d::text then raise exception 'changed';end if;
  select * into target from roads.citizen where pid=num and pid<>me;
  if act in ('mentor','challenge','take','reject','buy','propose','marry','gift','vote','nest','divorce') and target.pid is null then raise exception 'changed';end if;
  insert into roads.purse(pid) values(me) on conflict do nothing;
  if act='challenge' then
   if k<1 or (select count(*) from roads.deed where day=d and pid=me and kind in ('win','draw','loss'))>=3 or not exists(select from roads.player where pid=other and (guise->>'wins')::int>=1)
    or (select count(*) from roads.challenge where day=d and a=me)>=3
    or (select count(*) from roads.challenge where day=d and b=other and result is null)>=5
    or exists(select from roads.silence where viewer=other and author=me)
    then raise exception 'requirements';end if;
   insert into roads.challenge(a,b,stance) values(me,other,choice);
  elsif act in ('take','reject') then
   select * into duel from roads.challenge where id=other and b=me and day=d and result is null for update;
   if not found then raise exception 'changed';end if;
   if act='reject' then winner:=-1;
   else
    if choice is null or choice not between 0 and 2 or k<1 or exists(
     select pid from roads.deed where day=d and pid in(me,duel.a) and kind in ('win','draw','loss') group by pid having count(*)>=3
    ) then raise exception 'requirements';end if;
    winner:=case (choice-duel.stance+3)%3 when 0 then 0 when 1 then me else duel.a end;
    insert into roads.deed(pid,kind,peer,n,announced) values
     (me,case when winner=0 then 'draw' when winner=me then 'win' else 'loss' end,duel.a,choice,winner=me),
     (duel.a,case when winner=0 then 'draw' when winner=me then 'loss' else 'win' end,me,duel.stance,winner=duel.a);
    report:=case when winner=0 then 'Нічия' when winner=me then 'Перемога!' else 'Поразка' end;
   end if;
   update roads.challenge set result=winner where id=other;
  elsif act='found' then
   if w.guild is not null or k<3 then raise exception 'requirements';end if;
   insert into roads.household(title,chief) values(trim(arg->>'text'),me) returning id into num;
   update roads.citizen set guild=num where pid=me;
   insert into roads.deed(pid,kind,guild,announced) values(me,'found',num,true);
  elsif act='join' then
   perform id from roads.household where id=other for update;
   if not found or w.guild is not null or (select count(*) from roads.citizen where guild=other)>=30 then raise exception 'requirements';end if;
   update roads.citizen set guild=other where pid=me;
   insert into roads.deed(pid,kind,guild) values(me,'join',other);
  elsif act='leave' and w.guild is not null then
   perform id from roads.household where id=w.guild for update;
   if exists(select from roads.household where id=w.guild and chief=me) then
    select min(pid) into num from roads.citizen where guild=w.guild and pid<>me;
    if num is null then delete from roads.household where id=w.guild;
    else update roads.household set chief=num where id=w.guild;end if;
   end if;
   update roads.citizen set guild=null where pid=me;
  elsif act='donate' and w.guild is not null then
   update roads.purse set coins=coins-3,rev=rev+1 where pid=me and coins>=3;
   if not found then raise exception 'requirements';end if;
   update roads.household set fund=(fund+3)%15,stones=stones+case when fund+3>=15 then 3 else 0 end where id=w.guild;
   insert into roads.deed(pid,kind,guild) values(me,act,w.guild);
  elsif act='build' and w.guild is not null then
   update roads.household set stones=stones+1 where id=w.guild returning stones into num;
   insert into roads.deed(pid,kind,n,guild,place,announced) values(me,'build',num,w.guild,z,num%10=0);
  elsif act='note' and w.guild is not null then
   if exists(select from roads.notice where guild=w.guild and pid=me and posted>now()-interval '20 seconds') then raise exception 'slow';end if;
   insert into roads.notice(guild,pid,body) values(w.guild,me,trim(arg->>'text'));
   delete from roads.notice where guild=w.guild and id in(select id from roads.notice where guild=w.guild order by id desc offset 30);
  elsif act='craft' then
   if choice is null or choice not between 0 and 2 then raise exception 'requirements';end if;
   update roads.citizen set trade=choice,stock[choice+1]=stock[choice+1]+2 where pid=me;
   insert into roads.deed(pid,kind,n) values(me,act,choice);
  elsif act='sell' then
   update roads.citizen set stock[choice+1]=stock[choice+1]-1 where pid=me and choice between 0 and 2 and stock[choice+1]>0;
   if not found then raise exception 'requirements';end if;
   insert into roads.lot(seller,good,price) values(me,choice,(arg->>'price')::int);
  elsif act='cancel' then
   delete from roads.lot where id=other and seller=me returning * into lotrow;
   if not found then raise exception 'changed';end if;
   update roads.citizen set stock[lotrow.good+1]=stock[lotrow.good+1]+1 where pid=me;
  elsif act='buy' then
   delete from roads.lot where id=other and seller=target.pid returning * into lotrow;
   if not found then raise exception 'changed';end if;
   perform pid from roads.purse where pid in(me,lotrow.seller) order by pid for update;
   update roads.purse set coins=coins-lotrow.price,rev=rev+1 where pid=me and coins>=lotrow.price;
   if not found then raise exception 'requirements';end if;
   update roads.purse set coins=coins+lotrow.price,rev=rev+1 where pid=lotrow.seller;
   update roads.citizen set stock[lotrow.good+1]=stock[lotrow.good+1]+1 where pid=me;
  elsif act='aid' then
   if choice is null or choice<>(d-date '2020-01-01'+z)%3 then raise exception 'changed';end if;
   update roads.citizen set stock[choice+1]=stock[choice+1]-1 where pid=me and stock[choice+1]>0;
   if not found then raise exception 'requirements';end if;
   insert into roads.deed(pid,kind,n,place,guild) values(me,act,choice,z,w.guild);
   update roads.purse set coins=coins+10,rev=rev+1 where pid=me;
  elsif act in ('gift','propose','marry') then
   if not exists(select from roads.bond where lo=least(me,other) and hi=greatest(me,other) and accepted)
    or exists(select from roads.silence where viewer=other and author=me) then raise exception 'requirements';end if;
   if act='gift' then
    insert into roads.deed(pid,kind,peer) values(me,act,other);
   elsif act='propose' and w.mate is null and target.mate is null then
    insert into roads.deed(pid,kind,peer) values(me,act,other);
    insert into roads.promise(sender,recipient) values(me,other) on conflict(sender) do update set recipient=excluded.recipient,day=d;
   elsif act='marry' and w.mate is null and target.mate is null and exists(select from roads.promise where sender=other and recipient=me and day>d-7) then
    delete from roads.promise where sender in(me,other) or recipient in(me,other);
    update roads.citizen set mate=case when pid=me then other else me end,home=0 where pid in(me,other);
   else raise exception 'changed';end if;
  elsif act='decline' then
   delete from roads.promise where sender=other and recipient=me;
  elsif act in ('nest','divorce') and w.mate=target.pid and target.mate=me and other=w.mate then
   if act='nest' then
    insert into roads.deed(pid,kind,peer) values(me,act,w.mate);
    update roads.citizen set home=home+1 where pid in(me,w.mate);
   else update roads.citizen set home=0,mate=null where pid in(me,w.mate);end if;
  elsif act='mentor' and k>=1 and target.born>d-7 and not exists(select from roads.deed where peer=other and day=d and kind='mentor') then
   update roads.purse set coins=coins-3,rev=rev+1 where pid=me and coins>=3;
   if not found then raise exception 'requirements';end if;
   insert into roads.purse(pid,coins) values(other,3) on conflict(pid) do update set coins=roads.purse.coins+3,rev=roads.purse.rev+1;
   insert into roads.deed(pid,peer,kind) values(me,other,act);
  elsif act='story' and choice in (0,1) then
   num:=case when choice=0 then story%3 else ((story+1)%3) end;
   update roads.citizen set stock[num+1]=stock[num+1]+1 where pid=me;
   insert into roads.deed(pid,kind,n) values(me,act,num);
   report:=case num when 0 then 'У кишені завелося зерно.' when 1 then 'Тобі дісталися трави. Сова радить не курити.' else 'У чоботі знайшлася руда.' end;
  elsif act='repair' and exists(select from roads.siege where day=d and damage=need)
    and not exists(select from roads.deed where day=d and pid=me and kind='strike') then
   insert into roads.deed(pid,kind,n,place,guild) values(me,'strike',0,z,w.guild);
  elsif act='strike' then
   if (select count(*) from roads.deed where pid=me and kind=act and day=d)>=3 then raise exception 'requirements';end if;
   num:=1;
   if choice between 0 and 2 then
    update roads.citizen set stock[choice+1]=stock[choice+1]-1 where pid=me and stock[choice+1]>0;
    if not found then raise exception 'requirements';end if;
    num:=2;
   end if;
   insert into roads.siege(day,need) values(d,goal) on conflict do nothing;
   update roads.siege set damage=least(need,damage+num) where day=d and damage<need returning need-damage into num2;
   if not found then raise exception 'changed';end if;
   insert into roads.deed(pid,kind,n,announced,guild,place) values(me,act,num,num2=0,w.guild,z);
  elsif act='prize' and exists(select from roads.siege where day=d and damage=need)
     and exists(select from roads.deed where day=d and pid=me and kind='strike') then
   insert into roads.deed(pid,kind) values(me,act);
   update roads.purse set coins=coins+6,rev=rev+1 where pid=me;
  elsif act='move' and z<>choice and choice=(select (frame#>>'{state,zone}')::int from roads.campaign where pid=me)
    and not exists(select from roads.deed where pid=me and day>=wk and kind in ('move','vote','campaign')) then
   update roads.citizen set residence=choice where pid=me;
   insert into roads.deed(pid,kind,place) values(me,'move',choice);
  elsif act='campaign' and k>=1 and not exists(select from roads.deed where pid=me and kind='campaign' and day>=wk) then
   insert into roads.deed(pid,kind,place,announced) values(me,act,z,true);
  elsif act='vote' and target.residence=z and not exists(select from roads.deed where pid=me and day>=wk and kind='vote')
   and exists(select from roads.deed where pid=other and day>=wk and kind='campaign' and place=z) then
   insert into roads.deed(pid,kind,peer,place) values(me,act,other,z);
  elsif act='decree' and me=leader and choice in(0,1)
   and not exists(select from roads.deed where day>=wk and place=z and kind='decree') then
   insert into roads.deed(pid,kind,n,place,announced) values(me,act,choice,z,true);
  elsif act='riddle' and choice between 0 and 2 then
   num:=case (d-date '2020-01-01')%4 when 0 then 1 when 1 then 2 when 2 then 0 else 2 end;
   insert into roads.deed(pid,kind,n) values(me,act,(choice=num)::int);
   if choice=num then
    update roads.purse set coins=coins+4,rev=rev+1 where pid=me;
    report:='Відгадано! +4 ◇';
   else report:='Сова записала тебе до гуртка юних мислителів. Завтра нова загадка.';end if;
  else raise exception 'requirements';end if;
  if act='aid' and w.born>d-7 and exists(select from roads.deed where place=z and day>=wk-7 and day<wk and guild is not null and kind in ('build','strike','aid')) then
   update roads.purse set coins=coins+2,rev=rev+1 where pid=me;
   report:='Міська варта додала 2 ◇ новачкові.';
  end if;
  if act in ('aid','prize') and exists(select from roads.deed where place=z and day>=wk and kind='decree' and n=case act when 'aid' then 0 else 1 end) then
   update roads.purse set coins=coins+2,rev=rev+1 where pid=me;
  end if;
  update roads.citizen set rev=rev+1 where pid=me returning * into w;
  z:=w.residence;
 end if;
 select array_agg(kind) into done from roads.deed where pid=me and day=d;
 if op='news' then
  select jsonb_build_object('mentor',(select p.name from roads.deed e join roads.player p using(pid) where e.peer=me and e.kind='mentor' and day=d)) into extra;
  select jsonb_agg(v) into rows80 from (
   select e.id,e.kind,e.n,e.day,e.pid,p.name,q.name as rival,h.title,e.place
   from roads.deed e join roads.player p using(pid) left join roads.player q on q.pid=e.peer left join roads.household h on h.id=e.guild
   where announced order by e.id desc offset skipn limit 9
  ) v;
 elsif op in ('people','board') then
  -- One point per activity per day. First-week league is separate from lifetime victories.
  with first_week as (
   select pid,max(total) as best from (
    select pid,day,count(distinct kind) as total from roads.deed
    where op='board' and category='new' and day>d-7
      and (kind in ('craft','aid','strike','story','level') or kind='riddle' and n=1)
    group by pid,day
   ) daily group by pid
  ), points as (
   select pid,count(distinct (day,kind)) filter(where kind in ('level','dragon','craft','aid','strike','build','nest') or kind='riddle' and n=1) as score,
    count(*) filter(where kind='win') as wins from roads.deed where op='board' and category in ('cup','week') and day>=wk group by pid
  ), rated as (
   select p.pid,p.name,p.guise,c.born,
    case when op='people' then 0 when category='dragons' then (p.guise->>'wins')::int
    when category='new' then coalesce(f.best,0) when category='cup' then coalesce(a.wins,0) else coalesce(a.score,0) end as score
   from roads.citizen c join roads.player p using(pid) left join points a using(pid) left join first_week f using(pid)
   where (op='people' or category is distinct from 'new' or c.born>d-7)
    and (op<>'people' or category is distinct from 'city' or c.residence=z)
    and (op<>'people' or category is distinct from 'active' or p.seen>now()-interval '100 seconds')
    and (op<>'people' or strpos(lower(p.name),lower(left(coalesce(arg->>'text',''),18)))>0)
  )
  select jsonb_agg(v) into rows80 from (
   select *,rank() over(order by score desc) as pos from rated where op='people' or score>0
   order by score desc,case when op='people' or category='new' then md5(pid::text||d::text) end,pid offset skipn limit 9
  ) v;
 elsif op='person' then
  select jsonb_build_object('new',c.born>d-7 and not exists(select from roads.deed where kind='mentor' and peer=other and day=d),'name',p.name,'guise',p.guise,'title',h.title,'friend',exists(select from roads.bond where lo=least(me,other) and hi=greatest(me,other) and accepted),
   'free',c.mate is null,'invited',exists(select from roads.challenge where day=d and a=me and b=other))
   into extra from roads.citizen c join roads.player p using(pid) left join roads.household h on h.id=c.guild where c.pid=other;
 elsif op='duels' then
  select jsonb_agg(v) into rows80 from (
   select e.id,e.a,e.b,e.result,e.day,p.name from roads.challenge e join roads.player p on p.pid=case when a=me then b else a end
   where me in(a,b) and day>d-7 order by (day=d and result is null and b=me) desc,e.id desc offset skipn limit 9
  ) v;
 elsif op='guild' then
  if w.guild is null then
   select jsonb_agg(v) into rows80 from (select h.id,h.title,h.stones,count(c.pid) as members from roads.household h left join roads.citizen c on c.guild=h.id group by h.id order by count(c.pid),h.id offset skipn limit 9) v;
  else
   select jsonb_build_object('title',h.title,'chief',h.chief,'fund',h.fund,'stones',h.stones,'members',(select jsonb_agg(jsonb_build_object('name',name,'pid',pid) order by pid) from roads.citizen join roads.player using(pid) where guild=w.guild)) into extra from roads.household h where h.id=w.guild;
   select jsonb_agg(v) into rows80 from (select p.name,b.body from roads.notice b join roads.player p using(pid) where b.guild=w.guild and not exists(select from roads.silence where viewer=me and author=b.pid) order by b.id desc offset skipn limit 9) v;
  end if;
 elsif op='market' then
  select jsonb_agg(v) into rows80 from (select l.*,p.name from roads.lot l join roads.player p on p.pid=l.seller join roads.citizen c on c.pid=l.seller where category is null or category='all' or category=l.good::text order by (seller=me) desc,(born>d-7) desc,price,l.id offset skipn limit 9) v;
 elsif op='family' then
  select jsonb_build_object('partner',(select name from roads.player where pid=w.mate),'gift',(select p.name from roads.deed e join roads.player p using(pid) where e.peer=me and e.kind='gift' order by e.id desc limit 1)) into extra;
  select jsonb_agg(v) into rows80 from (select sender,p.name from roads.promise join roads.player p on p.pid=sender where recipient=me and day>d-7 order by day desc,sender offset skipn limit 9) v;
 elsif op='boss' then
  select jsonb_build_object('need',coalesce((select need from roads.siege where day=d),goal),'damage',coalesce((select damage from roads.siege where day=d),0),'helpers',(select count(distinct pid) from roads.deed where day=d and kind='strike')) into extra;
 elsif op='council' then
  select jsonb_build_object('leader',(select name from roads.player where pid=leader),'mayor',me=leader,
   'voted',exists(select from roads.deed where kind='vote' and day>=wk and pid=me),
   'ran',exists(select from roads.deed where kind='campaign' and day>=wk and pid=me),
   'zone',(select (frame#>>'{state,zone}')::int from roads.campaign where pid=me),
   'banner',(select h.title from roads.deed e join roads.household h on h.id=e.guild where e.place=z and e.day>=wk-7 and e.day<wk and e.kind in ('aid','build','strike') group by h.id,h.title order by count(*) desc,min(e.id) limit 1),
   'territory',(select h.title from roads.deed e join roads.household h on h.id=e.guild where e.place=z and e.day>=wk and e.kind in ('aid','build','strike') group by h.id,h.title order by count(*) desc,min(e.id) limit 1)) into extra;
  select jsonb_agg(v) into rows80 from (select p.pid,p.name,(select count(*) from roads.deed x where x.kind='vote' and x.day>=wk and x.peer=p.pid) as votes from roads.deed e join roads.player p using(pid) where e.day>=wk and e.kind='campaign' and place=z order by votes desc,p.pid offset skipn limit 9) v;
 elsif op='secret' then extra:=jsonb_build_object('story',story,'puzzle',(d-date '2020-01-01')%4);
 end if;
 return jsonb_build_object('rows',coalesce(rows80,'[]'),'extra',extra,'date',d,'rev',w.rev,'me',me,'k',k,'city',z,'days',d-w.born,'note',report,
 'done',coalesce(done,'{}'),'guild',w.guild,'mate',w.mate,'home',w.home,'stock',w.stock,'trade',w.trade,'coins',coalesce((select coins from roads.purse where pid=me),0),
 'need',(d-date '2020-01-01'+z)%3,'decree',(select n from roads.deed where day>=wk and kind='decree' and place=z limit 1));
end $$;
revoke all on function public.roads_world(text,jsonb) from public,anon;
grant execute on function public.roads_world(text,jsonb) to authenticated;
