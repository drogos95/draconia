-- Run the transaction emitted by node online/primary124-test.cjs.
-- Seed two existing accounts and messages under 031, before replacing the projection.
do $before124$
declare
 u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); chat jsonb;
begin
 insert into pg_temp.player(uid,pid,name,zone,seen,guise) values
  (u,1,'Яр',0,now(),'{"race":3,"wins":35,"lineage121":17,"sex":0,"job":1,"armor":2}'),
  (v,2,'Іва',0,now(),'{"race":1,"wins":7,"lineage121":9,"sex":1,"job":2}');
 insert into pg_temp.campaign(pid,frame) values
  (1,'{"state":{"r":3,"k":35,"lineage121":17,"detail":"PRIVATE_124"}}'),
  (2,'{"state":{"r":1,"k":7,"lineage121":9}}');
 insert into pg_temp.account_hero(pid,source,state,portrait) values
  (1,'campaign',null,null),
  (2,'device','{"r":4,"k":3,"lineage121":6,"detail":"PRIVATE_124"}',
   '{"race":4,"wins":3,"lineage121":6,"sex":1,"job":0,"armor":1}');
 perform set_config('request.jwt.claim.sub',u::text,true);
 perform pg_temp.discuss('post','{"room":"world","body":"Світанок"}');
 perform set_config('request.jwt.claim.sub',v::text,true);
 chat:=pg_temp.discuss('post','{"room":"world","body":"Доброго ранку"}');
 if chat#>'{0,lineage121}' is distinct from '17'::jsonb or chat#>'{1,lineage121}' is distinct from '6'::jsonb
  then raise exception '031 setup failed';end if;
end $before124$;

-- APPLY 032 HERE

do $after124$
declare
 entry record; card jsonb; chat jsonb; family integer;
begin
 -- Same messages and saves now show the correct base families, never the other source.
 chat:=pg_temp.discuss('page','{"room":"world"}');
 if jsonb_array_length(chat) is distinct from 2 or chat#>>'{0,race}' is distinct from '3'
  or chat#>>'{1,race}' is distinct from '4' or chat#>>'{0,lineage121}' is not null
  or chat#>>'{1,lineage121}' is not null or chat#>>'{0,armor}' is distinct from '2'
  or chat#>>'{1,profession}' is distinct from '0' or chat::text like '%PRIVATE_124%'
  then raise exception 'old chat after upgrade %',chat;end if;
 if (select frame#>>'{state,lineage121}' from pg_temp.campaign where pid=1) is distinct from '17'
  or (select guise->>'lineage121' from pg_temp.player where pid=1) is distinct from '17'
  or (select state->>'lineage121' from pg_temp.account_hero where pid=2) is distinct from '6'
  or (select portrait->>'lineage121' from pg_temp.account_hero where pid=2) is distinct from '6'
  then raise exception 'upgrade changed stored data';end if;

 -- Fully unlocked, compatible but paused IDs must be removed even from a cached face.
 for entry in select * from (values (6,4),(7,3),(8,0),(10,2),(11,0),(12,1),
  (13,4),(14,5),(15,5),(16,3),(17,3)) e(id,fam)
 loop
  update pg_temp.player set guise=jsonb_build_object('race',entry.fam,'wins',200,'lineage121',entry.id) where pid=1;
  update pg_temp.campaign set frame=jsonb_build_object('state',jsonb_build_object('r',entry.fam,'k',200,'lineage121',entry.id)) where pid=1;
  card:=pg_temp.card118(1);
  if card?'lineage121' or card->'race' is distinct from to_jsonb(entry.fam) or not (card?'tier118')
   then raise exception 'paused lineage %',entry.id;end if;
 end loop;
 for family in 0..5 loop
  update pg_temp.player set guise=jsonb_build_object('race',family,'wins',35,'lineage121',18) where pid=1;
  update pg_temp.campaign set frame=jsonb_build_object('state',jsonb_build_object('r',family,'k',35)) where pid=1;
  card:=pg_temp.card118(1);
  if card?'lineage121' or card->'race' is distinct from to_jsonb(family) then raise exception 'base family %',family;end if;
 end loop;

 -- Both active choices retain their original unlocks and are projected into old posts.
 update pg_temp.player set guise='{"race":1,"wins":7,"lineage121":12}' where pid=1;
 update pg_temp.campaign set frame='{"state":{"r":1,"k":7,"lineage121":9}}' where pid=1;
 update pg_temp.account_hero set state='{"r":0,"k":3,"lineage121":18}',portrait='{"race":0,"wins":3}' where pid=2;
 chat:=pg_temp.discuss('page','{"room":"world"}');
 if chat#>'{0,lineage121}' is distinct from '9'::jsonb or chat#>'{1,lineage121}' is distinct from '18'::jsonb
  then raise exception 'primary choices %',chat;end if;
 update pg_temp.campaign set frame='{"state":{"r":1,"k":6,"lineage121":9}}' where pid=1;
 update pg_temp.account_hero set state='{"r":0,"k":2,"lineage121":18}' where pid=2;
 if pg_temp.card118(1)?'lineage121' or pg_temp.card118(2)?'lineage121' then raise exception 'below unlock threshold';end if;
 update pg_temp.campaign set frame='{"state":{"r":0,"k":7,"lineage121":9}}' where pid=1;
 update pg_temp.account_hero set state='{"r":0,"k":3,"lineage121":18}',portrait='{"race":0,"wins":2}' where pid=2;
 if pg_temp.card118(1)?'lineage121' or pg_temp.card118(2)?'lineage121' then raise exception 'mismatched family or portrait';end if;
end $after124$;
