-- 1.32. Keep the same memberships, treasury, stones, war and diplomacy.
-- Clan materials are a new, non-transferable balance. Existing personal
-- forts and inventory are never read or repurposed by this migration.
alter table roads.household
 add column fort132 text not null default '' check(length(fort132)<=24),
 add column motto132 text not null default '' check(length(motto132)<=60),
 add column description132 text not null default '' check(length(description132)<=240),
 add column emblem132 int not null default 0 check(emblem132 between 0 and 15),
 add column policy132 text not null default 'open' check(policy132 in ('open','apply','closed')),
 add column levels132 int[] not null default '{0,0,0,0,0,0,0,0}'
    check(array_length(levels132,1)=8 and 0<=all(levels132) and 3>=all(levels132)),
 add column points132 bigint not null default 0 check(points132>=0);
alter table roads.citizen add column officer132 boolean not null default false;
create table roads.request132(
 pid int primary key references roads.citizen on delete cascade,
 guild int not null references roads.household on delete cascade,
 posted timestamptz not null default now()
);
create index applications132 on roads.request132(guild,posted);
create table roads.log132(
 id bigint generated always as identity primary key,
 guild int not null references roads.household on delete cascade,
 pid int references roads.player(pid) on delete set null,
 kind text not null, detail text not null, points int not null default 0,
 day date not null default roads.today(), posted timestamptz not null default now()
);
create index recent132 on roads.log132(guild,id desc);
create index week132 on roads.log132(guild,day,kind);
create table roads.chat132(
 id bigint generated always as identity primary key,
 guild int not null references roads.household on delete cascade,
 pid int not null references roads.citizen on delete cascade,
 body text not null check(length(body) between 1 and 160),
 posted timestamptz not null default now()
);
create index lines132 on roads.chat132(guild,id desc);
alter table roads.request132 enable row level security;
alter table roads.log132 enable row level security;
alter table roads.chat132 enable row level security;
revoke all on roads.request132,roads.log132,roads.chat132 from public,anon,authenticated;
revoke all on sequence roads.log132_id_seq,roads.chat132_id_seq from public,anon,authenticated;

create function roads.tier132(stones int) returns int language sql immutable set search_path='' as $$
 select width_bucket(stones,array[0,5,12,25,45,75,120,180])
$$;
create function roads.cost132(levels int[],slot int) returns int language sql immutable set search_path='' as $$
 select (array[4,10,18])[levels[slot]+1]-levels[5]
$$;

-- The guild permissions also apply to the legacy roads_world join action.
-- An acceptance is made by the reviewer on behalf of a waiting applicant.
create function roads.member132() returns trigger
language plpgsql security definer set search_path='' as $$
declare mode132 text; reviewer int;
begin
 if new.guild is not null then
  select h.policy132 into strict mode132 from roads.household h where h.id=new.guild for update;
  if mode132<>'open' then
   select p.pid into reviewer from roads.player p join roads.citizen c using(pid)
    join roads.household h on h.id=c.guild
    where p.uid=auth.uid() and c.guild=new.guild and (c.officer132 or h.chief=c.pid);
   if mode132<>'apply' or reviewer is null or reviewer=new.pid or
      not exists(select from roads.request132 r where r.pid=new.pid and r.guild=new.guild)
    then raise exception 'closed132';end if;
  end if;
  if (select count(*) from roads.citizen c where c.guild=new.guild)>=30 then raise exception 'full132';end if;
  delete from roads.request132 where pid=new.pid;
 end if;
 if old.guild is not null then
  update roads.banner122 set officer=null where season=roads.tick122()/28 and guild=old.guild and officer=old.pid;
  insert into roads.log132(guild,pid,kind,detail)
   select id,old.pid,'leave','Вибуття з клану' from roads.household where id=old.guild;
 end if;
 new.officer132:=false;
 return new;
end $$;
create trigger member132 before update of guild on roads.citizen for each row
 when(old.guild is distinct from new.guild) execute function roads.member132();

-- Count only verified actions, not client progress. The same event path
-- works for old clients, allies' expeditions, city aid and market deliveries.
-- The first delivery/defence of a day earns materials. More still count for
-- their original rewards. A weekly objective pays only once, on its fifth deed.
create function roads.work132() returns trigger language plpgsql security definer set search_path='' as $$
declare
 g int:=new.guild; levels int[]; reward int; task int; n int; wk date:=date_trunc('week',new.day::timestamp)::date;
 kinds text[]:=array['donate','expedition','build','strike','aid','delivery'];
 labels text[]:=array['Внесок у скарбницю · 15 ⬡','Вилазка за угодою','Камінь для твердині','Оборона міста','Допомога місту','Доставка вантажу'];
 i int:=array_position(kinds,new.kind);
begin
 if new.kind='delivery' then select guild into g from roads.citizen where pid=new.pid;end if;
 if g is null then return new;end if;
 if i is null then
  insert into roads.log132(guild,pid,kind,detail) values(g,new.pid,new.kind,
   case new.kind when 'found' then 'Заснування клану' when 'join' then 'Вступ до клану' else 'Пропозиція угоди' end);
  return new;
 end if;
 if new.kind in ('delivery','strike') and exists(select from roads.deed e
     where e.pid=new.pid and e.day=new.day and e.kind=new.kind and e.id<new.id) then return new;end if;
 -- Reciprocal allied sorties update each other's stones afterwards.
 if new.kind='expedition' then
  perform id from roads.household where id=g or id in (
   select case when t.a=g then t.b else t.a end from roads.treaty t
    where t.week=wk and t.agreed and g in(t.a,t.b)) order by id for update;
 end if;
 select levels132 into strict levels from roads.household where id=g for update;
 reward:=1+levels[(array[2,3,4,6,7,8])[i]];
 insert into roads.log132(guild,pid,kind,detail,points) values(g,new.pid,new.kind,labels[i],reward);
 task:=case when i in (1,3) then 1 when i in (5,6) then 2 else 3 end;
 select count(*) into n from roads.log132 e where e.guild=g and e.day>=wk
  and e.kind=any(case task when 1 then array['build','donate'] when 2 then array['aid','delivery'] else array['strike','expedition'] end);
 if n=5 then
  insert into roads.log132(guild,pid,kind,detail,points)
   values(g,new.pid,'task'||task,'Тижнева справа · '||(array['Будівництво','Постачання','Варта'])[task],5+levels[1]);
  reward:=reward+5+levels[1];
 end if;
 update roads.household set points132=points132+reward where id=g;
 return new;
end $$;
create trigger work132 after insert on roads.deed for each row
 when(new.kind in('build','donate','expedition','aid','strike','delivery','join','found','treaty'))
 execute function roads.work132();
revoke all on function roads.tier132(int),roads.cost132(int[],int),roads.member132(),roads.work132() from public,anon,authenticated;

create function public.roads_clan132(arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $rpc$
declare
 act text:=coalesce(arg->>'do',''); me int; token int; peer int; g int;
 w roads.citizen; target roads.citizen; h roads.household;
 d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 rank132 text; data132 jsonb; details132 jsonb; lines132 jsonb; roles132 jsonb;
 task132 jsonb; log132 jsonb; leaders132 jsonb; earnings132 jsonb;
 wait132 jsonb; inbox132 jsonb:='[]'; info132 text; title132 text; value132 text;
 slot int; cost int; tier int; offset132 int; phrase text;
 names132 text[]:=array['Ратуша','Скарбниця','Казарми','Кузня','Склад','Фортечні стіни','Храм','Торговельний двір'];
begin
 if jsonb_typeof(arg) is distinct from 'object' or octet_length(arg::text)>4096
   or act not in ('','found','join','leave','build','donate','note','edit','role','transfer','kick',
                  'apply','accept','reject','cancel','upgrade','chat') then raise exception 'requirements';end if;
 select p.pid into me from roads.player p join roads.account_hero a using(pid) join roads.campaign f using(pid)
  where p.uid=auth.uid() and a.source='campaign' and f.frame#>>'{state,k}' is not null;
 if me is null then raise exception 'profile';end if;
 if act in ('join','apply','cancel','accept','reject','kick','role','transfer') then
  if coalesce(arg->>'id','')!~'^[1-9][0-9]{0,8}$' then raise exception 'requirements';end if;
  token:=(arg->>'id')::int;
  if act in ('accept','reject','kick','role','transfer') then
   peer:=token;
   if peer=me then raise exception 'requirements';end if;
  end if;
 end if;
 -- Match the existing player -> household lock order. No action can switch
 -- clans while a previously loaded castle or roster is being modified.
 if act<>'' then
  perform pid from roads.citizen where pid in(me,peer) order by pid for update;
 else
  perform pid from roads.citizen where pid=me for share;
 end if;
 select * into strict w from roads.citizen where pid=me;
 g:=w.guild;
 if act<>'' then
  if arg->>'date' is distinct from d::text or arg->>'rev' is distinct from w.rev::text
     or arg->>'guild' is distinct from g::text then raise exception 'changed';end if;
  if act in ('found','join','leave','build','donate','note') then
   -- Keep legacy limits, signed wallet updates, board, succession, and the
   -- original chief requirement. Do not forward untrusted operation names.
   if act='found' and not exists(select from roads.campaign c where c.pid=me and (c.frame#>>'{state,k}')::int>=14)
     then raise exception 'requirements';end if;
   if act='join' then
    perform id from roads.household where id=token and policy132='open';
    if not found then raise exception 'closed132';end if;
   end if;
   if act='leave' then
    perform id from roads.household where id=g for update;
    if exists(select from roads.household where id=g and chief=me) and
       exists(select from roads.citizen where guild=g and pid<>me) then raise exception 'role132';end if;
   end if;
   data132:=public.roads_world('guild',jsonb_build_object('do',act,'date',d,'rev',w.rev,'id',token,'text',arg->>'text'));
  else
   if act in ('apply','cancel') then
    if g is not null then raise exception 'requirements';end if;
    if act='apply' then
     perform id from roads.household where id=token and policy132='apply' for update;
     if not found then raise exception 'closed132';end if;
     if exists(select from roads.request132 where pid=me) then raise exception 'pending132';end if;
     if (select count(*) from roads.citizen where guild=token)>=30 then raise exception 'full132';end if;
     insert into roads.request132(pid,guild) values(me,token);
    else
     delete from roads.request132 where pid=me and guild=token;
     if not found then raise exception 'changed';end if;
    end if;
   else
    select * into h from roads.household where id=g for update;
    if not found then raise exception 'requirements';end if;
    if me is distinct from h.chief and act<>'chat'
        and not (w.officer132 and act in ('upgrade','accept','reject')) then raise exception 'role132';end if;
    if peer is not null then
     select * into target from roads.citizen where pid=peer;
     if not found then raise exception 'changed';end if;
     select name into title132 from roads.player where pid=peer;
    end if;
    if act='edit' then
     if not(arg?&array['fort','motto','description','emblem','policy'])
      or coalesce(arg->>'emblem','')!~'^([0-9]|1[0-5])$'
      or coalesce(arg->>'policy','') not in ('open','closed','apply')
      or length(trim(arg->>'fort'))>24 or length(trim(arg->>'motto'))>60 or length(trim(arg->>'description'))>240
      or concat(arg->>'fort',arg->>'motto',arg->>'description') ~ '[<>[:cntrl:]]' then raise exception 'text132';end if;
     update roads.household set fort132=trim(arg->>'fort'),motto132=trim(arg->>'motto'),
      description132=trim(arg->>'description'),emblem132=(arg->>'emblem')::int,policy132=arg->>'policy' where id=g;
     if arg->>'policy'<>'apply' then delete from roads.request132 where guild=g;end if;
     info132:='Змінено відомості про клан';
    elsif act in ('accept','reject') then
     if target.guild is not null or h.policy132<>'apply' or not exists(
       select from roads.request132 where pid=peer and guild=g) then raise exception 'changed';end if;
     if act='accept' then
      if not exists(select from roads.account_hero a join roads.campaign f using(pid)
          where a.pid=peer and a.source='campaign' and f.frame#>>'{state,k}' is not null)
         then raise exception 'profile';end if;
      update roads.citizen set guild=g,rev=rev+1 where pid=peer;
      insert into roads.deed(pid,guild,kind) values(peer,g,'join');
      info132:='Схвалено заявку · '||title132;
     else
      delete from roads.request132 where pid=peer and guild=g;
      info132:='Відхилено заявку · '||title132;
     end if;
    elsif act in ('kick','transfer','role') then
     if target.guild is distinct from g then raise exception 'changed';end if;
     if act='kick' then
      update roads.citizen set guild=null,rev=rev+1 where pid=peer;
      info132:='Виключено з клану · '||title132;
     elsif act='transfer' then
      if not exists(select from roads.account_hero a join roads.campaign f using(pid)
          where a.pid=peer and a.source='campaign' and f.frame#>>'{state,k}' is not null)
         then raise exception 'profile';end if;
      update roads.household set chief=peer where id=g;
      update roads.citizen set officer132=false,rev=rev+1 where pid=peer;
      update roads.citizen set officer132=false where pid=me;
      info132:='Передано керівництво · '||title132;
     else
      if coalesce(arg->>'role','') not in ('member','officer') then raise exception 'requirements';end if;
      update roads.citizen set officer132=arg->>'role'='officer',rev=rev+1 where pid=peer;
      info132:=case when arg->>'role'='officer' then 'Призначено офіцером · ' else 'Звільнено з посади · ' end||title132;
     end if;
    elsif act='upgrade' then
     if coalesce(arg->>'pick','')!~'^[0-7]$' then raise exception 'requirements';end if;
     slot:=(arg->>'pick')::int+1;
     if arg->>'level' is distinct from h.levels132[slot]::text then raise exception 'changed';end if;
     cost:=roads.cost132(h.levels132,slot);
     if cost is null then raise exception 'requirements';end if;
     if h.points132<cost then raise exception 'points132';end if;
     update roads.household set levels132[slot]=levels132[slot]+1,points132=points132-cost where id=g;
     info132:=names132[slot]||' · рівень '||(h.levels132[slot]+1);
    elsif act='chat' then
     value132:=trim(arg->>'text');
     if coalesce(length(value132),0) not between 1 and 160 or value132~'[<>[:cntrl:]]' then raise exception 'text132';end if;
     if exists(select from roads.chat132 where guild=g and pid=me and posted>now()-interval '5 seconds')
       then raise exception 'slow';end if;
     insert into roads.chat132(guild,pid,body) values(g,me,value132);
     delete from roads.chat132 where guild=g and id in(select id from roads.chat132 where guild=g order by id desc offset 60);
    end if;
    if info132 is not null then
     insert into roads.log132(guild,pid,kind,detail,points) values(g,me,act,info132,-coalesce(cost,0));
    end if;
   end if;
   update roads.citizen set rev=rev+1 where pid=me;
  end if;
 end if;
 offset132:=case when coalesce(arg->>'skip','')~'^[0-9]{1,5}$' then (arg->>'skip')::int else 0 end;
 if data132 is null then data132:=public.roads_world('guild',jsonb_build_object('skip',offset132));end if;
 g:=(data132->>'guild')::int;
 if g is null then
  phrase:=case when act in ('','apply','cancel') then lower(left(trim(coalesce(arg->>'text','')),22)) else '' end;
  select jsonb_build_object('id',h1.id,'title',h1.title) into wait132 from roads.request132 r
    join roads.household h1 on h1.id=r.guild where r.pid=me;
  select coalesce(jsonb_agg(row132),'[]') into lines132 from (
    select h1.id,h1.title,h1.stones,count(c.pid) as members,h1.fort132 as fort,h1.policy132 as policy,
     h1.emblem132 as emblem,h1.motto132 as motto,h1.description132 as description,roads.tier132(h1.stones) as tier,
     coalesce(wait132->>'id'=h1.id::text,false) as requested
    from roads.household h1 left join roads.citizen c on c.guild=h1.id
    where strpos(lower(h1.title),phrase)>0 group by h1.id order by count(c.pid),h1.id offset offset132 limit 9
   ) row132;
  return data132||jsonb_build_object('rows',lines132,'pending',wait132,'clan',null);
 end if;
 select * into strict h from roads.household where id=g;
 tier:=roads.tier132(h.stones);
 select jsonb_object_agg(c.pid,case when c.pid=h.chief then 'chief' when c.officer132 then 'officer' else 'member' end)
  into roles132 from roads.citizen c where c.guild=g;
 rank132:=roles132->>me::text;
 if rank132 in ('chief','officer') then
  select coalesce(jsonb_agg(row132),'[]') into inbox132 from (
    select p.pid,p.name from roads.request132 r join roads.player p using(pid)
    where r.guild=g order by r.posted,r.pid limit 30) row132;
 end if;
 select coalesce(jsonb_agg(row132),'[]') into lines132 from (
    select p.pid,p.name,m.body,m.posted as "at" from roads.chat132 m join roads.player p using(pid)
    where m.guild=g and m.posted>now()-interval '7 days'
     and not exists(select from roads.silence where viewer=me and author=m.pid) order by m.id desc limit 30) row132;
 select coalesce(jsonb_agg(row132),'[]') into log132 from (
    select p.name,m.kind,m.detail,m.posted as "at",m.points from roads.log132 m left join roads.player p using(pid)
    where m.guild=g order by m.id desc limit 40) row132;
 select coalesce(jsonb_object_agg(v.pid,v.qty),'{}') into earnings132 from (
    select e.pid,sum(e.points) as qty from roads.log132 e where e.guild=g and e.day>=wk and e.pid is not null and e.points>0 and e.kind not like 'task%'
    group by e.pid) v;
 select jsonb_agg(jsonb_build_object('title',v.label,'n',least(5,v.qty),'need',5,'done',v.qty>=5,'reward',
    coalesce((select max(r.points) from roads.log132 r where r.guild=g and r.day>=wk and r.kind='task'||v.pos),5+h.levels132[1]))
    order by v.pos)
  into task132 from (
    select tasks.pos,tasks.label,count(e.id) as qty from (values
     (1,'Каміння та внески',array['build','donate']),(2,'Допомога місту та доставка',array['aid','delivery']),
     (3,'Оборона міста та вилазки',array['strike','expedition'])) tasks(pos,label,kinds)
    left join roads.log132 e on e.guild=g and e.day>=wk and e.kind=any(tasks.kinds)
    group by tasks.pos,tasks.label) v;
 select coalesce(jsonb_agg(row132),'[]') into leaders132 from (
   select h1.id,h1.title,h1.stones,roads.tier132(h1.stones) as tier from roads.household h1
    order by h1.stones desc,h1.id limit 10) row132;
 details132:=jsonb_build_object(
  'tier',tier,'next',(array[5,12,25,45,75,120,180])[tier],'levels',h.levels132,
  'costs',array(select roads.cost132(h.levels132,i) from generate_series(1,8) i order by i),
  'benefits',array['+1 матеріал за кожну тижневу справу','+1 матеріал за внесок у скарбницю',
    '+1 матеріал за вилазку','+1 матеріал за камінь для твердині','−1 матеріал до вартості покращень',
    '+1 матеріал за першу оборону дня','+1 матеріал за допомогу місту','+1 матеріал за першу доставку дня'],
  'points',h.points132,'role',rank132,'roles',roles132,'motto',h.motto132,'description',h.description132,
  'fort',h.fort132,'emblem',h.emblem132,'policy',h.policy132,'requests',inbox132,
  'log',log132,'chat',lines132,'tasks',task132,'contributions',earnings132,'leaders',leaders132);
 return data132||jsonb_build_object('clan',details132);
end $rpc$;
revoke all on function public.roads_clan132(jsonb) from public,anon;
grant execute on function public.roads_clan132(jsonb) to authenticated;
