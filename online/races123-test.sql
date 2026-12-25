-- Fixture only. Run the transaction produced by node online/races123-test.cjs.
do $test123$
declare
 u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid();
 entry record; card jsonb; chat jsonb; bad jsonb;
begin
 insert into pg_temp.player(uid,pid,name,zone,seen,guise) values
  (u,1,'Рута',0,now(),'{"sex":1,"race":1,"wins":7,"job":1,"level":4,"armor":2,"weapon":3}'),
  (v,2,'Терен',0,now(),'{"sex":0,"race":1,"wins":7,"lineage121":9}'),
  (gen_random_uuid(),3,'Бук',0,now(),'{"race":0,"wins":35,"lineage121":18}');
 insert into pg_temp.campaign(pid,frame) values
  (1,'{"state":{"r":1,"k":7,"lineage121":9,"detail":"PRIVATE_123"}}'),
  (2,'{"state":{"r":1,"k":7,"lineage121":9}}'),
  (3,'{"state":{"r":0,"k":35}}');
 insert into pg_temp.account_hero(pid,source,state,portrait) values
  (1,'campaign',null,null),
  (2,'device','{"r":0,"k":3,"lineage121":18,"detail":"PRIVATE_123"}',
   '{"sex":0,"race":0,"wins":3,"job":2,"level":2,"armor":1,"weapon":1,"lineage121":9}');

 -- Existing IDs stay stable and a forged portrait alone cannot set one.
 card:=pg_temp.card118(3);
 if card is null or card?'lineage121' or card->>'race' is distinct from '0' then raise exception 'legacy family';end if;
 for entry in select * from (values (6,4,3),(7,3,4),(8,0,6),(9,1,7),(10,2,8),(11,0,10),
  (12,1,12),(13,4,14),(14,5,16),(15,5,20),(16,3,26),(17,3,35),(18,0,3)) e(id,fam,gate)
 loop
  update pg_temp.player set guise=jsonb_build_object('race',entry.fam,'wins',entry.gate) where pid=3;
  update pg_temp.campaign set frame=jsonb_build_object('state',jsonb_build_object('r',entry.fam,'k',entry.gate,'lineage121',entry.id)) where pid=3;
  if pg_temp.card118(3)->'lineage121' is distinct from to_jsonb(entry.id) then raise exception 'unlock %',entry.id;end if;
  update pg_temp.campaign set frame=jsonb_set(frame,'{state,k}',to_jsonb(entry.gate-1)) where pid=3;
  if pg_temp.card118(3)?'lineage121' then raise exception 'locked %',entry.id;end if;
 end loop;
 foreach bad in array array['{"r":0,"k":3,"lineage121":"18"}'::jsonb,
   '{"r":0,"k":3,"lineage121":19}','{"r":1,"k":7,"lineage121":18}',
   '{"r":0,"k":"3","lineage121":18}','{"r":0,"k":3,"lineage121":null}']
 loop
  update pg_temp.campaign set frame=jsonb_build_object('state',bad) where pid=3;
  if pg_temp.card118(3)?'lineage121' then raise exception 'malformed %',bad;end if;
 end loop;
 update pg_temp.campaign set frame='{"state":{"r":0,"k":3,"lineage121":18}}' where pid=3;
 update pg_temp.player set guise='{"race":1,"wins":3}' where pid=3;
 if pg_temp.card118(3)?'lineage121' then raise exception 'wrong family in portrait';end if;
 update pg_temp.player set guise='{"race":0,"wins":2}' where pid=3;
 if pg_temp.card118(3)?'lineage121' then raise exception 'portrait below threshold';end if;

 -- The selected source wins even when the other hero is valid.
 card:=pg_temp.card118(1);
 if card->'lineage121' is distinct from '9'::jsonb or card->>'race' is distinct from '1'
  or not (card?'tier118') or card::text like '%PRIVATE_123%' then raise exception 'campaign dark elf';end if;
 card:=pg_temp.card118(2);
 if card->'lineage121' is distinct from '18'::jsonb or card->>'race' is distinct from '0'
  or card::text like '%PRIVATE_123%' then raise exception 'device Elir';end if;
 perform set_config('request.jwt.claim.sub',u::text,true);
 perform pg_temp.discuss('post','{"room":"world","body":"Привіт","lineage121":18}');
 perform set_config('request.jwt.claim.sub',v::text,true);
 chat:=pg_temp.discuss('post','{"room":"world","body":"Вітаю","lineage121":9}');
 if jsonb_array_length(chat)<>2 or chat#>'{0,lineage121}' is distinct from '9'::jsonb
  or chat#>'{1,lineage121}' is distinct from '18'::jsonb
  or chat#>>'{0,profession}' is distinct from '1' or chat#>>'{1,race}' is distinct from '0'
  or chat::text like '%PRIVATE_123%' then raise exception 'chat projection %',chat;end if;
 perform pg_temp.discuss('mute','{"id":1}');
 if jsonb_array_length(pg_temp.discuss('page','{"room":"world"}'))<>1
  or pg_temp.discuss('page','{"room":"trade"}')<>'[]' then raise exception 'visibility';end if;
 perform pg_temp.discuss('unmute','{"id":1}');
 update pg_temp.account_hero set state=state-'lineage121' where pid=2;
 chat:=pg_temp.discuss('page','{"room":"world"}');
 if jsonb_array_length(chat)<>2 or chat#>>'{1,lineage121}' is not null
  or chat#>>'{1,race}' is distinct from '0' then raise exception 'base race after edit';end if;
 if (select portrait->>'lineage121' from pg_temp.account_hero where pid=2) is distinct from '9'
  or (select frame#>>'{state,lineage121}' from pg_temp.campaign where pid=2) is distinct from '9'
  then raise exception 'source modified';end if;
end $test123$;
