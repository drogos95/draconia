-- In a disposable database after migrations 001..040. Run independently of clans132-test.sql.
begin;

create function pg_temp.view134(actor uuid, search text default '', pos int default 0)
returns jsonb language plpgsql as $$
begin
 perform set_config('request.jwt.claim.sub',actor::text,true);
 return public.roads_clan132(jsonb_build_object('find134',search,'skip',pos));
end $$;

-- Always start with the actor's own latest revision. Tests may override a field
-- to exercise stale versions. Only explicit RPC rejections count as denials.
create function pg_temp.act134(actor uuid, verb text, target bigint default null,
  opts jsonb default '{}', denied text default null)
returns jsonb language plpgsql as $$
declare a jsonb:=pg_temp.view134(actor); cmd jsonb; result jsonb;
begin
 cmd:=jsonb_build_object('rev',a->'rev','date',a->'date','guild',a->'guild','do',verb)||opts;
 if target is not null then cmd:=cmd||jsonb_build_object('id',target);end if;
 begin
  result:=public.roads_clan132(cmd);
 exception when raise_exception then
  if denied is null or denied not in ('*',sqlerrm) then
   raise exception 'actor % action % rejected with % (expected %)',a->'me',cmd,sqlerrm,coalesce(denied,'success') using errcode='P0002';
  end if;
  return null;
 end;
 if denied is not null then raise exception 'accepted invalid command %',cmd;end if;
 return result;
end $$;

do $test$
declare
 u uuid[]:='{}'; p int[]:='{}'; names text[]:='{}'; i int; pid134 int; g int; other int; large int;
 prefix text:='Team'||left(gen_random_uuid()::text,7); title text:=prefix||' A';
 hero jsonb:='{"state":{"zone":0,"l":1,"k":14,"g":300,"clanName":"Мій форт","vault":100,"fort":3,"turns":12},"look":{"wins":14}}';
 config jsonb:='{"fort":"Авалон","motto":"Разом","description":"Дім клану","emblem":3,"policy":"apply"}';
 keys134 text[]:=array['chief','deputy','officer','recruiter','member','recruit'];
 titles134 text[]:=array['Голова','Заступник','Офіцер','Вербувальник','Учасник','Новобранець'];
 rights134 text[]:=array['invite','review','upgrade','note','kick','promote'];
 counts int[]:=array[6,6,4,2,0,0];
 x jsonb; y jsonb; z jsonb; r jsonb; v int; ticket bigint; first_page jsonb;
begin
 if has_function_privilege('anon','public.roads_clan132(jsonb)','EXECUTE')
  or not has_function_privilege('authenticated','public.roads_clan132(jsonb)','EXECUTE')
  or has_table_privilege('authenticated','roads.rank134','SELECT,INSERT,UPDATE,DELETE')
  or has_table_privilege('authenticated','roads.invite134','SELECT,INSERT,UPDATE,DELETE')
  or has_table_privilege('anon','roads.invite134','SELECT') then raise exception 'permissions';end if;
 for i in 1..44 loop
  u[i]:=gen_random_uuid(); names[i]:=prefix||lpad(i::text,2,'0');
  insert into auth.users(id) values(u[i]);
  insert into roads.player(uid,name,guise) values(u[i],names[i],'{"wins":14,"level":1}') returning pid into pid134;
  p[i]:=pid134;
  if i=44 then continue;end if; -- Profile without a campaign.
  insert into roads.account_hero(pid,source) values(p[i],'campaign');
  insert into roads.campaign(pid,rev,frame) values(p[i],1,hero);
  insert into roads.citizen(pid,residence) values(p[i],0) on conflict(pid) do nothing;
  insert into roads.purse(pid,coins) values(p[i],60);
 end loop;
 set local role authenticated;
 x:=pg_temp.act134(u[1],'found',null,jsonb_build_object('text',title));
 g:=(x->>'guild')::int;
 y:=pg_temp.act134(u[2],'found',null,jsonb_build_object('text',prefix||' B'));
 other:=(y->>'guild')::int;
 if g is null or g=other or x#>>'{clan,role}' is distinct from 'chief'
  or jsonb_array_length(x#>'{clan,ranks134}') is distinct from 6 then raise exception 'found or ranks';end if;
 for i in 1..6 loop
  r:=x#>'{clan,ranks134}'->(i-1);
  if r->>'id' is distinct from keys134[i] or r->>'name' is distinct from titles134[i]
   or jsonb_array_length(r->'rights') is distinct from counts[i]
   or not ((r->'rights') ?& rights134[1:counts[i]]) then raise exception 'rank %: %',i,r;end if;
 end loop;
 v:=(x#>>'{clan,version134}')::int;
 if v is null then raise exception 'missing rank version';end if;

 -- Direct entry, application and invitation all start at the lowest rank.
 x:=pg_temp.act134(u[3],'join',g);
 if x#>>'{clan,role}' is distinct from 'recruit' then raise exception 'open join';end if;
 perform pg_temp.act134(u[3],'chat',null,'{"text":"Вітаю"}');
 perform pg_temp.act134(u[3],'build');
 perform pg_temp.act134(u[3],'donate');
 perform pg_temp.act134(u[3],'note',null,'{"text":"Оголошення"}','role132');
 perform pg_temp.act134(u[3],'invite',p[4],'{}','role132');
 perform pg_temp.act134(u[3],'upgrade',null,'{"pick":0,"level":0}','role132');
 x:=pg_temp.view134(u[3]);
 begin
  perform public.roads_world('guild',jsonb_build_object('do','note','rev',x->'rev','date',x->'date','text','Оголошення'));
  raise exception 'legacy board write accepted' using errcode='P0002';
 exception when raise_exception then null;end;
 perform pg_temp.act134(u[1],'role',p[3],'{"role":"deputy"}');
 perform pg_temp.act134(u[3],'edit',null,config,'role132');
 perform pg_temp.act134(u[3],'transfer',p[1],'{}','role132');
 perform pg_temp.act134(u[1],'edit',null,config);
 perform pg_temp.act134(u[4],'apply',g);
 perform pg_temp.act134(u[3],'accept',p[4]);
 x:=pg_temp.view134(u[4]);
 if x#>>'{clan,role}' is distinct from 'recruit' then raise exception 'application rank';end if;
 perform pg_temp.act134(u[3],'role',p[4],'{"role":"officer"}');
 perform pg_temp.act134(u[4],'note',null,'{"text":"Дошка офіцера"}');
 perform pg_temp.act134(u[4],'role',p[3],'{"role":"member"}','role132');
 perform pg_temp.act134(u[4],'kick',p[3],'{}','role132');
 perform pg_temp.act134(u[3],'policy',null,'{"policy":"closed"}','role132');
 x:=pg_temp.act134(u[1],'policy',null,'{"policy":"closed"}');
 if x#>>'{clan,policy}' is distinct from 'closed' or x#>>'{clan,fort}' is distinct from 'Авалон'
  then raise exception 'policy changed other settings';end if;

 -- No directory dump. Search excludes existing members and non-campaign profiles.
 x:=pg_temp.view134(u[1]);
 if x#>'{clan,candidates134}' is distinct from '[]'::jsonb then raise exception 'empty query';end if;
 foreach i in array array[1,2,3,44] loop
  if pg_temp.view134(u[1],'#'||p[i])#>'{clan,candidates134}' is distinct from '[]'::jsonb then raise exception 'ineligible candidate %',i;end if;
 end loop;
 first_page:=pg_temp.view134(u[1],substring(prefix from 2))#>'{clan,candidates134}';
 y:=pg_temp.view134(u[1],substring(prefix from 2),8)#>'{clan,candidates134}';
 if jsonb_array_length(first_page) is distinct from 9 or jsonb_array_length(y) is distinct from 9
  or first_page->8 is distinct from y->0 or first_page->0=y->0 then raise exception 'candidate pagination';end if;
 r:=pg_temp.view134(u[1],'#'||p[5])#>'{clan,candidates134}';
 if jsonb_array_length(r) is distinct from 1 or r#>>'{0,pid}' is distinct from p[5]::text
  or r#>>'{0,name}' is distinct from names[5] or r#>>'{0,wins}' is distinct from '14'
  or r#>>'{0,invited}' is distinct from 'false' then raise exception 'lookup %',r;end if;
 perform pg_temp.act134(u[1],'invite',p[2],'{}','*');
 perform pg_temp.act134(u[1],'invite',p[44],'{}','*');
 perform pg_temp.act134(u[1],'invite',p[5],'{"rev":-1}','changed');
 perform pg_temp.act134(u[1],'invite',p[5],jsonb_build_object('guild',other),'changed');
 perform pg_temp.act134(u[1],'invite',p[5],'{"date":"2000-01-01"}','changed');

 -- A player who muted the inviter is excluded from search and profile offers.
 reset role;
 insert into roads.silence(viewer,author) values(p[43],p[1]);
 set local role authenticated;
 if pg_temp.view134(u[1],'#'||p[43])#>'{clan,candidates134}' is distinct from '[]'::jsonb
  then raise exception 'muted search';end if;
 if public.roads_world('person',jsonb_build_object('id',p[43]))#>>'{extra,offer134}' is distinct from 'false'
  then raise exception 'muted profile';end if;
 perform pg_temp.act134(u[1],'invite',p[43],'{}','*');

 -- A closed clan can invite, but cannot make the recipient a member.
 perform pg_temp.view134(u[4]);
 if public.roads_world('person',jsonb_build_object('id',p[5]))#>>'{extra,offer134}' is distinct from 'true'
  then raise exception 'missing invite in profile';end if;
 x:=pg_temp.act134(u[4],'invite',p[5]);
 if public.roads_world('person',jsonb_build_object('id',p[5]))#>>'{extra,offer134}' is distinct from 'false'
  then raise exception 'duplicate invite in profile';end if;
 r:=x#>'{clan,sent134,0}';
 ticket:=(r->>'id')::bigint;
 if ticket is null or r->>'pid' is distinct from p[5]::text or r->>'name' is distinct from names[5]
  or r->>'by' is distinct from names[4] then raise exception 'outbox %',r;end if;
 y:=pg_temp.view134(u[5]); r:=y#>'{invites134,0}';
 if public.roads_social('sync')#>>'{clan134,invites}' is distinct from '1' then raise exception 'inbox count';end if;
 if y->>'guild' is not null or y->>'clan' is not null or r->>'id' is distinct from ticket::text
  or r->>'guild' is distinct from g::text or r->>'title' is distinct from title
  or r->>'pid' is distinct from p[4]::text or r->>'name' is distinct from names[4]
  or r->>'full' is distinct from 'false' or (r->>'expires')::timestamptz is distinct from now()+interval '72 hours'
  then raise exception 'incoming invitation %',r;end if;
 if pg_temp.view134(u[1],'#'||p[5])#>>'{clan,candidates134,0,invited}' is distinct from 'true' then raise exception 'search marker';end if;
 perform pg_temp.act134(u[1],'invite',p[5],'{}','*');
 perform pg_temp.act134(u[2],'revoke',ticket,'{}','*');
 perform pg_temp.act134(u[6],'agree',ticket,'{}','*');
 perform pg_temp.act134(u[6],'decline',ticket,'{}','*');
 perform pg_temp.act134(u[5],'join',g,'{}','closed132');
 perform pg_temp.act134(u[5],'agree',ticket,'{"rev":-1}','changed');
 x:=pg_temp.act134(u[5],'agree',ticket);
 if public.roads_social('sync')#>>'{clan134,invites}' is distinct from '0' then raise exception 'stale inbox count';end if;
 if x->>'guild' is distinct from g::text or x#>>'{clan,role}' is distinct from 'recruit'
  or (x#>'{clan,roles}')->>p[4]::text is distinct from 'officer' then raise exception 'invited join';end if;
 perform pg_temp.act134(u[5],'agree',ticket,'{}','*');
 perform pg_temp.act134(u[1],'invite',p[5],'{}','*');
 perform pg_temp.act134(u[1],'role',p[5],'{"role":"recruiter"}');

 -- Declines and revocations consume the ticket, including for other inviters that day.
 for i in 6..8 loop
  perform pg_temp.act134(u[5],'invite',p[i]);
  ticket:=(pg_temp.view134(u[i])#>>'{invites134,0,id}')::bigint;
  if ticket is null then raise exception 'missing invitation %',i;end if;
  if i=6 then perform pg_temp.act134(u[i],'decline',ticket);
  elsif i=7 then perform pg_temp.act134(u[3],'revoke',ticket);
  else
   reset role;
   update roads.invite134 set posted=posted-interval '4 days',expires=expires-interval '4 days' where id=ticket;
   set local role authenticated;
  end if;
  perform pg_temp.act134(u[i],'agree',ticket,'{}','*');
  perform pg_temp.act134(u[i],'decline',ticket,'{}','*');
  if i<8 then perform pg_temp.act134(u[1],'invite',p[i],'{}','*');end if;
  if pg_temp.view134(u[i])->'invites134' is distinct from '[]'::jsonb then raise exception 'stale inbox %',i;end if;
 end loop;
 if pg_temp.view134(u[1])#>'{clan,sent134}' is distinct from '[]'::jsonb then raise exception 'stale outbox';end if;

 perform pg_temp.act134(u[5],'invite',p[8]);
 y:=pg_temp.view134(u[8]);
 if (y#>>'{invites134,0,id}')::bigint is not distinct from ticket then raise exception 'old ticket reused';end if;
 perform pg_temp.act134(u[8],'agree',ticket,'{}','*');
 perform pg_temp.act134(u[8],'decline',(y#>>'{invites134,0,id}')::bigint);

 -- Receiving a second invitation cannot relocate a hero. An existing application is cleared on entry.
 perform pg_temp.act134(u[2],'edit',null,config);
 perform pg_temp.act134(u[9],'apply',other);
 perform pg_temp.act134(u[1],'invite',p[9]);
 ticket:=(pg_temp.view134(u[9])#>>'{invites134,0,id}')::bigint;
 x:=pg_temp.act134(u[9],'agree',ticket);
 if x->>'guild' is distinct from g::text then raise exception 'join with application';end if;
 perform pg_temp.act134(u[2],'accept',p[9],'{}','*');
 perform pg_temp.act134(u[2],'invite',p[10]);
 ticket:=(pg_temp.view134(u[10])#>>'{invites134,0,id}')::bigint;
 perform pg_temp.act134(u[1],'invite',p[10]);
 y:=pg_temp.view134(u[10]);
 if jsonb_array_length(y->'invites134') is distinct from 2 then raise exception 'multiple clans';end if;
 perform pg_temp.act134(u[10],'agree',ticket);
 if pg_temp.view134(u[1])#>'{clan,sent134}' is distinct from '[]'::jsonb then raise exception 'ineligible recipient';end if;

 -- Configuration updates are versioned and restricted to the chief.
 r:=jsonb_build_object('version',v,'role','officer','name','Лицар','rights',array['invite','promote','kick']);
 perform pg_temp.act134(u[3],'rank',null,r,'role132');
 perform pg_temp.act134(u[1],'rank',null,r||'{"name":"Голова"}','*');
 perform pg_temp.act134(u[1],'rank',null,r||'{"name":"А"}','*');
 perform pg_temp.act134(u[1],'rank',null,r||'{"name":"<Лицар>"}','*');
 perform pg_temp.act134(u[1],'rank',null,r||'{"name":"12345678901234567890123"}','*');
 perform pg_temp.act134(u[1],'rank',null,r||'{"rights":["transfer"]}','*');
 perform pg_temp.act134(u[1],'rank',null,r||'{"rights":["review","review"]}','*');
 perform pg_temp.act134(u[1],'rank',null,r||'{"role":"chief","rights":[]}','*');
 x:=pg_temp.act134(u[1],'rank',null,r);
 if x#>>'{clan,version134}' is distinct from (v+1)::text or x#>>'{clan,ranks134,2,name}' is distinct from 'Лицар'
  or (x#>'{clan,roles}')->>p[4]::text is distinct from 'officer' then raise exception 'rename or role key';end if;
 if public.roads_world('person',jsonb_build_object('id',p[4]))#>>'{extra,rank134}' is distinct from 'Лицар'
  then raise exception 'custom rank missing from profile';end if;
 perform pg_temp.act134(u[1],'rank',null,r,'changed');
 perform pg_temp.act134(u[1],'rank',null,jsonb_build_object('role','chief','name','Король','rights',rights134,'version',v+1));
 if pg_temp.view134(u[2])#>>'{clan,ranks134,2,name}' is distinct from 'Офіцер' then raise exception 'shared settings between clans';end if;

 -- A delegated officer cannot grant a right they lack, or demote someone who has it.
 perform pg_temp.act134(u[4],'role',p[5],'{"role":"member"}','role132');
 perform pg_temp.act134(u[4],'role',p[9],'{"role":"recruiter"}','role132');
 perform pg_temp.act134(u[4],'role',p[9],'{"role":"officer"}','role132');
 perform pg_temp.act134(u[4],'role',p[3],'{"role":"member"}','role132');
 perform pg_temp.act134(u[4],'role',p[9],'{"role":"member"}');
 perform pg_temp.act134(u[3],'role',p[9],'{"role":"officer"}');
 perform pg_temp.act134(u[4],'kick',p[9],'{}','role132');
 perform pg_temp.act134(u[4],'kick',p[3],'{}','role132');
 perform pg_temp.act134(u[3],'role',p[9],'{"role":"member"}');
 perform pg_temp.act134(u[4],'upgrade',null,'{"pick":0,"level":0}','role132');
 perform pg_temp.act134(u[1],'edit',null,config);
 perform pg_temp.act134(u[11],'apply',g);
 perform pg_temp.act134(u[1],'invite',p[12]);
 x:=pg_temp.view134(u[4],'#'||p[12]);
 if x#>'{clan,requests}' is distinct from '[]'::jsonb or x#>>'{clan,candidates134,0,pid}' is distinct from p[12]::text
  or x#>>'{clan,sent134,0,pid}' is distinct from p[12]::text then raise exception 'invite without review';end if;
 if public.roads_social('sync')#>>'{clan134,requests}' is distinct from '0' then raise exception 'visible request count';end if;
 perform pg_temp.act134(u[4],'accept',p[11],'{}','role132');
 x:=pg_temp.view134(u[9],prefix);
 if coalesce(x#>'{clan,candidates134}','[]')<>'[]'::jsonb or coalesce(x#>'{clan,sent134}','[]')<>'[]'::jsonb
  or x#>'{clan,requests}' is distinct from '[]'::jsonb then raise exception 'private data';end if;
 x:=pg_temp.view134(u[5]);
 if x#>>'{clan,requests,0,pid}' is distinct from p[11]::text then raise exception 'review access';end if;
 if public.roads_social('sync')#>>'{clan134,requests}' is distinct from '1' then raise exception 'missing request count';end if;
 perform pg_temp.act134(u[5],'accept',p[11]);
 if public.roads_social('sync')#>>'{clan134,requests}' is distinct from '0' then raise exception 'stale request count';end if;
 perform pg_temp.act134(u[4],'kick',p[9]);
 if pg_temp.view134(u[9])->>'guild' is not null then raise exception 'kick failed';end if;
 -- Editing a role revokes already-sent tickets, even if the actor's title stays the same.
 perform pg_temp.act134(u[5],'invite',p[13]);
 ticket:=(pg_temp.view134(u[13])#>>'{invites134,0,id}')::bigint;
 if ticket is null then raise exception 'recruiter invitation missing';end if;
 x:=pg_temp.view134(u[1]);
 perform pg_temp.act134(u[1],'rank',null,jsonb_build_object('role','recruiter','name','Вербувальник','rights',array['review'],'version',x#>'{clan,version134}'));
 perform pg_temp.act134(u[13],'agree',ticket,'{}','*');
 if pg_temp.view134(u[13])->'invites134' is distinct from '[]'::jsonb or
   public.roads_social('sync')#>>'{clan134,invites}' is distinct from '0' then raise exception 'rights revocation';end if;
 perform pg_temp.act134(u[5],'invite',p[14],'{}','role132');
 ticket:=(pg_temp.view134(u[12])#>>'{invites134,0,id}')::bigint;
 if ticket is null then raise exception 'chief invitation missing';end if;
 perform pg_temp.act134(u[1],'transfer',p[3]);
 if pg_temp.view134(u[12])->'invites134' is distinct from '[]'::jsonb then raise exception 'demoted inviter';end if;
 perform pg_temp.act134(u[12],'agree',ticket,'{}','*');
 if pg_temp.view134(u[1])#>>'{clan,role}' is distinct from 'member' or pg_temp.view134(u[3])#>>'{clan,role}' is distinct from 'chief'
  then raise exception 'transfer';end if;
 perform pg_temp.act134(u[1],'invite',p[13],'{}','role132');

 -- A customized clan can disband without leaving invitations or rank overrides.
 x:=pg_temp.view134(u[2]);
 perform pg_temp.act134(u[2],'rank',null,jsonb_build_object('role','member','name','  Лицар-2  ','rights','[]'::jsonb,'version',x#>'{clan,version134}'));
 if pg_temp.view134(u[2])#>>'{clan,ranks134,4,name}' is distinct from 'Лицар-2' then raise exception 'trim rank';end if;
 perform pg_temp.act134(u[2],'invite',p[12]);
 perform pg_temp.act134(u[10],'leave');
 perform pg_temp.act134(u[2],'leave');
 reset role;
 if exists(select 1 from roads.household where id=other) or exists(select 1 from roads.invite134 where guild=other)
  or exists(select 1 from roads.rank134 where guild=other) then raise exception 'disband cleanup';end if;
 set local role authenticated;

 -- Thirty pending invitations do not reserve the thirty places in a clan.
 x:=pg_temp.act134(u[13],'found',null,jsonb_build_object('text',prefix||' C'));
 large:=(x->>'guild')::int;
 for i in 14..43 loop perform pg_temp.act134(u[13],'invite',p[i]);end loop;
 perform pg_temp.act134(u[13],'invite',p[12],'{}','*');
 ticket:=(pg_temp.view134(u[43])#>>'{invites134,0,id}')::bigint;
 reset role;
 if (select count(*) from roads.invite134 where guild=large and expires>now())<>30 then raise exception 'invitation limit';end if;
 update roads.citizen set guild=large where pid=any(p[14:42]);
 set local role authenticated;
 x:=pg_temp.view134(u[43]);
 if x#>>'{invites134,0,full}' is distinct from 'true' then raise exception 'full flag';end if;
 perform pg_temp.act134(u[43],'agree',ticket,'{}','*');
 if pg_temp.view134(u[43])->>'guild' is not null then raise exception 'capacity';end if;
 reset role;
 if exists(select 1 from roads.request132 where pid=p[9]) then raise exception 'old application';end if;
 if exists(select 1 from roads.campaign where pid=any(p) and frame is distinct from hero) then raise exception 'personal progress changed';end if;
end $test$;
select 'PASS clans134' as test;
rollback;
