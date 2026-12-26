-- 1.34: only a clan's chief can configure its rank names and grants.
-- Keys are permanent. A new chief is still determined by household.chief.
alter table roads.household add column version134 integer not null default 0;
alter table roads.citizen add column rank134 text not null default 'member'
 check(rank134 in ('deputy','officer','recruiter','member','recruit'));
update roads.citizen set rank134='officer' where officer132 and guild is not null;

create table roads.rank134(
 guild int references roads.household on delete cascade,
 role text not null check(role in ('chief','deputy','officer','recruiter','member','recruit')),
 name text not null check(length(name) between 2 and 22),
 rights text[] not null check(rights <@ array['invite','review','upgrade','note','kick','promote']),
 primary key(guild,role)
);
create table roads.invite134(
 id int generated always as identity primary key,
 guild int not null references roads.household on delete cascade,
 pid int not null references roads.citizen on delete cascade,
 sender int not null references roads.citizen on delete cascade check(sender<>pid),
 posted timestamptz not null default now(),
 expires timestamptz not null default now()+interval '72 hours',
 -- True only within the accepting transaction, cleared by the membership trigger.
 accepted boolean not null default false,
 unique(guild,pid)
);
create index inbox134 on roads.invite134(pid,expires);
create index sender134 on roads.invite134(sender,expires);
alter table roads.rank134 enable row level security;
alter table roads.invite134 enable row level security;
revoke all on roads.rank134,roads.invite134 from public,anon,authenticated;
revoke all on sequence roads.invite134_id_seq from public,anon,authenticated;

create function roads.ranks134(g int) returns table(pos int,id text,name text,rights text[])
language sql stable set search_path='' as $$
 select r.n,r.key,coalesce(c.name,r.label),case when r.n=1 then r.grants else coalesce(c.rights,r.grants) end
 from (values
  (1,'chief','Голова',array['invite','review','upgrade','note','kick','promote']),
  (2,'deputy','Заступник',array['invite','review','upgrade','note','kick','promote']),
  (3,'officer','Офіцер',array['invite','review','upgrade','note']),
  (4,'recruiter','Вербувальник',array['invite','review']),
  (5,'member','Учасник',array[]::text[]),
  (6,'recruit','Новобранець',array[]::text[])
 ) r(n,key,label,grants)
 left join roads.rank134 c on c.guild=g and c.role=r.key
$$;
create function roads.access134(person int) returns table(pos int,id text,name text,rights text[],guild int)
language sql stable set search_path='' as $$
 select r.*,c.guild from roads.citizen c join roads.household h on h.id=c.guild
 cross join lateral roads.ranks134(c.guild) r
 where c.pid=person and r.id=case when c.pid=h.chief then 'chief' else c.rank134 end
$$;
create function roads.available134(person int) returns boolean language sql stable set search_path='' as $$
 select exists(select from roads.citizen c join roads.account_hero a using(pid) join roads.campaign f using(pid)
 where c.pid=person and c.guild is null and a.source='campaign' and f.frame#>>'{state,k}' is not null)
$$;

-- Recheck the two other entry points: a legacy join is not an invitation
-- acceptance and old clients cannot post on the board without permission.
create or replace function roads.member132() returns trigger language plpgsql security definer set search_path='' as $$
declare mode132 text; actor int;
begin
 new.rank134:='member';
 new.officer132:=false;
 if new.guild is not null then
  select h.policy132 into strict mode132 from roads.household h where h.id=new.guild for update;
  select p.pid into actor from roads.player p where p.uid=auth.uid();
  if mode132<>'open' and (
    (actor=new.pid and exists(select from roads.invite134 i where i.guild=new.guild and i.pid=new.pid and i.accepted and i.expires>now()))
    or (mode132='apply' and actor<>new.pid and exists(select from roads.access134(actor) r
       where r.guild=new.guild and 'review'=any(r.rights))
      and exists(select from roads.request132 a where a.pid=new.pid and a.guild=new.guild))
  ) is not true then raise exception 'closed132';end if;
  if (select count(*) from roads.citizen c where c.guild=new.guild)>=30 then raise exception 'full132';end if;
  if not exists(select from roads.household where id=new.guild and chief=new.pid) then
   if exists(select from roads.deed where pid=new.pid and kind='join' and day=roads.today()) then raise exception 'joined134';end if;
   new.rank134:='recruit';
  end if;
  delete from roads.request132 where pid=new.pid;
  delete from roads.invite134 where pid=new.pid;
 end if;
 if old.guild is not null then
  update roads.invite134 set expires=now() where guild=old.guild and sender=old.pid and expires>now()
   and exists(select from roads.household where id=old.guild);
  update roads.banner122 set officer=null where season=roads.tick122()/28 and guild=old.guild and officer=old.pid;
  insert into roads.log132(guild,pid,kind,detail)
   select id,old.pid,'leave','Вибуття з клану' from roads.household where id=old.guild;
 end if;
 return new;
end $$;
create function roads.note134() returns trigger language plpgsql set search_path='' as $$
begin
 perform id from roads.household where id=new.guild for share;
 if not exists(select from roads.access134(new.pid) a where a.guild=new.guild and 'note'=any(a.rights))
  then raise exception 'role132';end if;
 return new;
end $$;
create trigger note134 before insert on roads.notice for each row when(new.guild is not null) execute function roads.note134();

-- Lightweight profile and notification projections use the existing authenticated
-- requests. Only a recipient sees incoming counts, only reviewers get applications.
create function roads.offer134(actor int,person int) returns boolean language sql stable set search_path='' as $$
 select exists(select from roads.access134(actor) r where 'invite'=any(r.rights)
  and roads.available134(person)
  and not exists(select from roads.silence where author=actor and viewer=person)
  and not exists(select from roads.invite134 i where i.pid=person and i.guild=r.guild
    and (i.expires>now() or (i.posted at time zone 'Europe/Kyiv')::date=roads.today()))
  and (select count(*) from roads.citizen c where c.guild=r.guild)<30
  and (select count(*) from roads.invite134 i where i.guild=r.guild and i.expires>now())<30)
$$;
create function roads.badge134(person int) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object(
   'invites',(select count(*) from roads.invite134 i where i.pid=person and i.expires>now()
     and not exists(select from roads.silence where viewer=person and author=i.sender)),
   'requests',coalesce((select count(*) from roads.access134(person) r join roads.request132 b on b.guild=r.guild
      where 'review'=any(r.rights)),0))
$$;
revoke all on function roads.ranks134(int),roads.access134(int),roads.available134(int),roads.offer134(int,int),
 roads.note134(),roads.badge134(int) from public,anon,authenticated;
do $patch134$
declare src text; anchor text;
begin
 src:=pg_get_functiondef('public.roads_world(text,jsonb)'::regprocedure);
 anchor:=$s$'title',h.title,'friend'$s$;
 if strpos(src,anchor)=0 then raise exception 'Missing profile projection';end if;
 execute replace(src,anchor,$s$'title',h.title,'rank134',(select r.name from roads.access134(c.pid) r),
    'offer134',roads.offer134(me,c.pid),'friend'$s$);
 src:=pg_get_functiondef('public.roads_social(text,jsonb)'::regprocedure);
 anchor:=$s$'requests',invites,'unread',unread$s$;
 if strpos(src,anchor)=0 then raise exception 'Missing social projection';end if;
 execute replace(src,anchor,$s$'clan134',roads.badge134(me),$s$||anchor);
end $patch134$;

create or replace function public.roads_clan132(arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $rpc$
declare
 act text:=coalesce(arg->>'do',''); me int; token int; peer int; g int;
 w roads.citizen; target roads.citizen; h roads.household;
 d date:=roads.today(); wk date:=date_trunc('week',d::timestamp)::date;
 rank132 text; data132 jsonb; details132 jsonb; lines132 jsonb; roles132 jsonb;
 task132 jsonb; log132 jsonb; leaders132 jsonb; earnings132 jsonb;
 wait132 jsonb; inbox132 jsonb:='[]'; info132 text; title132 text; value132 text;
 grants134 text[]; granted134 text[]; current134 record; chosen134 record; actor134 record;
 ranks134 jsonb; sent134 jsonb:='[]'; candidates134 jsonb:='[]'; invited134 jsonb:='[]';
 invite134 roads.invite134; find134 text; inbox_id int;
 slot int; cost int; tier int; offset132 int; phrase text;
 names132 text[]:=array['Ратуша','Скарбниця','Казарми','Кузня','Склад','Фортечні стіни','Храм','Торговельний двір'];
begin
 if jsonb_typeof(arg) is distinct from 'object' or octet_length(arg::text)>4096
   or act not in ('','found','join','leave','build','donate','note','edit','role','transfer','kick',
                  'apply','accept','reject','cancel','upgrade','chat','policy','rank','invite','agree','decline','revoke') then raise exception 'requirements';end if;
 select p.pid into me from roads.player p join roads.account_hero a using(pid) join roads.campaign f using(pid)
  where p.uid=auth.uid() and a.source='campaign' and f.frame#>>'{state,k}' is not null;
 if me is null then raise exception 'profile';end if;
 if act in ('join','apply','cancel','accept','reject','kick','role','transfer','invite','agree','decline','revoke') then
  if coalesce(arg->>'id','')!~'^[1-9][0-9]{0,8}$' then raise exception 'requirements';end if;
  token:=(arg->>'id')::int;
  if act in ('accept','reject','kick','role','transfer','invite') then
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
   if act in ('agree','decline') then
    if g is not null then raise exception 'changed';end if;
    select i.guild into inbox_id from roads.invite134 i where i.id=token and i.pid=me;
    select * into h from roads.household where id=inbox_id for update;
    if not found then raise exception 'expired134';end if;
    select * into invite134 from roads.invite134 i
     where i.id=token and i.pid=me and i.guild=inbox_id and i.expires>now() for update;
    if not found then raise exception 'expired134';end if;
    if act='agree' then
     if not exists(select from roads.access134(invite134.sender) r where r.guild=inbox_id and 'invite'=any(r.rights))
       or exists(select from roads.silence where viewer=me and author=invite134.sender)
       then raise exception 'expired134';end if;
     update roads.invite134 set accepted=true where id=token;
     update roads.citizen set guild=inbox_id where pid=me;
     insert into roads.deed(pid,guild,kind) values(me,inbox_id,'join');
    else
     update roads.invite134 set expires=now() where id=token;
    end if;
   elsif act in ('apply','cancel') then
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
    select * into strict actor134 from roads.access134(me);
    grants134:=actor134.rights;
    if me is distinct from h.chief and not (
     act='chat' or (act='upgrade' and 'upgrade'=any(grants134))
     or (act in ('accept','reject') and 'review'=any(grants134))
     or (act in ('invite','revoke') and 'invite'=any(grants134))
     or (act='role' and 'promote'=any(grants134)) or (act='kick' and 'kick'=any(grants134))
    ) then raise exception 'role132';end if;
    if peer is not null then
     select * into target from roads.citizen where pid=peer;
     if not found then raise exception 'changed';end if;
     select name into title132 from roads.player where pid=peer;
    end if;
    if act='policy' then
     if coalesce(arg->>'policy','') not in ('open','apply','closed') then raise exception 'requirements';end if;
     update roads.household set policy132=arg->>'policy' where id=g;
     if arg->>'policy'<>'apply' then delete from roads.request132 where guild=g;end if;
     info132:='Умови вступу · '||case arg->>'policy' when 'open' then 'вільний вступ' when 'apply' then 'за заявкою' else 'за запрошенням' end;
    elsif act='rank' then
     if arg->>'version' is distinct from h.version134::text then raise exception 'changed';end if;
     select * into chosen134 from roads.ranks134(g) r where r.id=arg->>'role';
     if not found or jsonb_typeof(arg->'rights') is distinct from 'array' then raise exception 'requirements';end if;
     value132:=trim(arg->>'name');
     if jsonb_typeof(arg->'name') is distinct from 'string' or value132 !~ '^[A-Za-z0-9А-Яа-яІіЇїЄєҐґ][A-Za-z0-9А-Яа-яІіЇїЄєҐґ ''’ʼ-]{1,21}$'
      or exists(select from roads.ranks134(g) r where r.id<>chosen134.id and lower(r.name)=lower(value132))
      then raise exception 'name134';end if;
     select coalesce(array_agg(distinct k order by k),'{}') into granted134 from jsonb_array_elements_text(arg->'rights') k;
     if cardinality(granted134)<>jsonb_array_length(arg->'rights') or array_position(granted134,null) is not null or
         not(granted134 <@ array['invite','review','upgrade','note','kick','promote']) or
         (chosen134.id='chief' and not(chosen134.rights <@ granted134)) then raise exception 'role132';end if;
     insert into roads.rank134(guild,role,name,rights) values (g,chosen134.id,value132,granted134)
      on conflict(guild,role) do update set name=excluded.name,rights=excluded.rights;
     update roads.household set version134=version134+1 where id=g;
     info132:='Змінено звання й права · '||chosen134.name||case when chosen134.name<>value132 then ' → '||value132 else '' end;
    elsif act='invite' then
     if target.guild is not null or not roads.available134(peer) or exists(select from roads.silence where viewer=peer and author=me)
       then raise exception 'unavailable134';end if;
     if (select count(*) from roads.citizen where guild=g)>=30 then raise exception 'full132';end if;
     if (select count(*) from roads.invite134 where guild=g and expires>now())>=30 then raise exception 'limit134';end if;
     if exists(select from roads.invite134 i where i.pid=peer and i.guild=g
       and (i.expires>now() or (i.posted at time zone 'Europe/Kyiv')::date=d)) then raise exception 'duplicate134';end if;
     delete from roads.invite134 where guild=g and expires<=now() and (posted at time zone 'Europe/Kyiv')::date<d;
     insert into roads.invite134(guild,pid,sender) values(g,peer,me);
     info132:='Запрошено до клану · '||title132;
    elsif act='revoke' then
     update roads.invite134 set expires=now() where id=token and guild=g and expires>now() returning pid into peer;
     if not found then raise exception 'expired134';end if;
     info132:='Відкликано запрошення · '||(select name from roads.player where pid=peer);
    elsif act='edit' then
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
     select * into strict current134 from roads.access134(peer);
     if current134.pos<=actor134.pos then raise exception 'role132';end if;
     if act='kick' then
      update roads.citizen set guild=null,rev=rev+1 where pid=peer;
      info132:='Виключено з клану · '||title132;
     elsif act='transfer' then
      if not exists(select from roads.account_hero a join roads.campaign f using(pid)
          where a.pid=peer and a.source='campaign' and f.frame#>>'{state,k}' is not null)
         then raise exception 'profile';end if;
      update roads.household set chief=peer where id=g;
      update roads.citizen set officer132=false,rank134='member',rev=rev+1 where pid=peer;
      update roads.citizen set officer132=false,rank134='member' where pid=me;
      info132:='Передано керівництво · '||title132;
     else
      select * into chosen134 from roads.ranks134(g) r where r.id=arg->>'role';
      if not found or chosen134.pos<=actor134.pos or not(current134.rights <@ grants134)
       or not(chosen134.rights <@ grants134) then raise exception 'role132';end if;
      if chosen134.id=current134.id then raise exception 'changed';end if;
      update roads.citizen set rank134=chosen134.id,officer132=chosen134.id='officer',rev=rev+1 where pid=peer;
      info132:=title132||' · '||current134.name||' → '||chosen134.name;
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
    if act in ('rank','transfer','role') then
     update roads.invite134 i set expires=now() where i.guild=g and i.expires>now()
       and not exists(select from roads.access134(i.sender) r where r.guild=g and 'invite'=any(r.rights));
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
  select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'guild',i.guild,'title',h1.title,'pid',i.sender,
    'name',p.name,'expires',i.expires,'full',(select count(*) from roads.citizen c where c.guild=i.guild)>=30)
    order by i.id desc),'[]') into invited134 from roads.invite134 i join roads.household h1 on h1.id=i.guild
    join roads.player p on p.pid=i.sender where i.pid=me and i.expires>now()
    and not exists(select from roads.silence where viewer=me and author=i.sender);
  return data132||jsonb_build_object('rows',lines132,'pending',wait132,'clan',null,'invites134',invited134);
 end if;
 select * into strict h from roads.household where id=g;
 tier:=roads.tier132(h.stones);
 select jsonb_object_agg(c.pid,case when c.pid=h.chief then 'chief' else c.rank134 end)
  into roles132 from roads.citizen c where c.guild=g;
 rank132:=roles132->>me::text;
 select rights into strict grants134 from roads.ranks134(g) where id=rank132;
 select jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'rights',r.rights) order by r.pos)
  into ranks134 from roads.ranks134(g) r;
 if 'invite'=any(grants134) then
  select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'pid',i.pid,'name',p.name,'expires',i.expires,'by',a.name)
    order by i.id desc),'[]') into sent134 from roads.invite134 i
    join roads.player p on p.pid=i.pid join roads.player a on a.pid=i.sender
    where i.guild=g and i.expires>now();
  find134:=lower(left(trim(arg->>'find134'),24));
  if length(find134)>0 then
   select coalesce(jsonb_agg(v),'[]') into candidates134 from (
    select p.pid,p.name,coalesce((f.frame#>>'{state,k}')::int,0) as wins,
     exists(select from roads.invite134 i where i.guild=g and i.pid=p.pid and i.expires>now()) as invited,
     exists(select from roads.invite134 i where i.guild=g and i.pid=p.pid and i.expires<=now()
      and (i.posted at time zone 'Europe/Kyiv')::date=d) as blocked
    from roads.player p join roads.citizen c using(pid) join roads.campaign f using(pid) join roads.account_hero a using(pid)
    where c.guild is null and a.source='campaign' and f.frame#>>'{state,k}' is not null
     and ((left(find134,1)='#' and substr(find134,2)=p.pid::text) or strpos(lower(p.name),find134)>0)
     and not exists(select from roads.silence where viewer=p.pid and author=me)
    order by lower(p.name),p.pid offset offset132 limit 9
   ) v;
  end if;
 end if;
 if 'review'=any(grants134) then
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
  'ranks134',ranks134,'version134',h.version134,'sent134',sent134,'candidates134',candidates134,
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
