do $checks$
declare
 r jsonb; n int; state127 jsonb; rev_before bigint;
begin
 if has_function_privilege('anon','pg_temp.roads_society127()','execute')
 or not has_function_privilege('authenticated','pg_temp.roads_society127()','execute')
 or has_table_privilege('authenticated','pg_temp.practice127','select') then raise exception 'permissions';end if;
 -- Only the two pre-cutover spouses are allowed on first migration.
 update pg_temp.account_hero set source='campaign',rev=rev+1 where pid in(8,9);
 begin
  insert into pg_temp.campaign(pid,rev,frame) values(8,1,'{"state":{"wedding":{"id":1,"stage":2}}}');
  raise exception 'wrong NPC accepted';
 exception when raise_exception then if sqlerrm<>'married127' then raise;end if;end;
 begin
  update pg_temp.citizen set mate=7 where pid=8;
  insert into pg_temp.campaign(pid,rev,frame) values(8,1,'{"state":{"wedding":{"id":0,"stage":2}}}');
  raise exception 'wrong partner accepted';
 exception when raise_exception then if sqlerrm<>'married127' then raise;end if;end;
 insert into pg_temp.campaign(pid,rev,frame) select pid,5,'{"state":{"wedding":{"id":0,"stage":2}}}'::jsonb
  from pg_temp.player where pid in(8,9)
  on conflict(pid) do update set frame=excluded.frame,rev=excluded.rev;
 if exists(select from pg_temp.legacy127 where prior_mate127 is not null)
  or (select count(*) from pg_temp.campaign where pid in(8,9) and frame#>>'{state,wedding,id}'='0')<>2
  then raise exception 'missing migrated families';end if;
 begin
  update pg_temp.campaign set frame='{"retired176":true}' where pid=9;
  update pg_temp.campaign set frame='{"state":{"wedding":{"id":0,"stage":2}}}' where pid=9;
  raise exception 'repeat migration';
 exception when raise_exception then if sqlerrm<>'married127' then raise;end if;end;
 -- An old mixed household can still play and its hero can still be upserted.
 insert into pg_temp.campaign(pid,rev,frame)
  select pid,rev+1,jsonb_set(frame,'{state,h}','32') from pg_temp.campaign where pid=1
  on conflict(pid) do update set frame=excluded.frame,rev=excluded.rev;
 if not exists(select from pg_temp.campaign where pid=1 and frame#>>'{state,h}'='32'
   and frame#>>'{state,wedding,id}'='0') then raise exception 'legacy marriage';end if;
 begin
  update pg_temp.campaign set frame=jsonb_set(frame,'{state,wedding}','{"id":3,"stage":2}') where pid=3;
  raise exception 'NPC after online';
 exception when raise_exception then if sqlerrm<>'married127' then raise;end if;end;
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,wedding}','{"id":3,"stage":3}') where pid=5;
 begin
  insert into pg_temp.promise(sender,recipient) values(6,5);
  raise exception 'proposal after NPC';
 exception when raise_exception then if sqlerrm<>'married127' then raise;end if;end;
 begin
  update pg_temp.citizen set mate=case pid when 5 then 6 else 5 end where pid in(5,6);
  raise exception 'online after NPC';
 exception when raise_exception then if sqlerrm<>'married127' then raise;end if;end;
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,wedding}','null') where pid=5;
 insert into pg_temp.promise(sender,recipient) values(5,6);
 update pg_temp.citizen set mate=case pid when 5 then 6 else 5 end where pid in(5,6);
 update pg_temp.citizen set mate=null where pid in(5,6);
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,wedding}','{"id":3,"stage":2}') where pid=6;
 -- No client amounts, no double credit on reload, old global counts survive.
 perform set_config('request.jwt.claim.sub',(select uid::text from pg_temp.player where pid=1),true);
 insert into pg_temp.act13(pid,id,kind,choice)
 select 1,i+1,'jobs.make',i from generate_series(0,5)i;
 insert into pg_temp.act13(pid,id,kind,choice) values(1,12,'jobs.master',1),(2,13,'jobs.make',1);
 r:=pg_temp.roads_society127();
 select frame->'state',rev into state127,rev_before from pg_temp.campaign where pid=1;
 if r->>'married' is distinct from 'true' or r->>'gained' is distinct from '6'
 or not state127 @> '{"smith":5,"brewXP":1,"farmXP":1,"tradeXP":1,"huntXP":1,"minerXP127":1,"g":520,"b":40,"wedding":{"id":0}}'::jsonb
 then raise exception 'history % %',r,state127;end if;
 r:=pg_temp.roads_society127();
 if r->>'gained'<>'0' or (r->>'rev')::bigint<>rev_before then raise exception 'repeat';end if;
 insert into pg_temp.act13(pid,id,kind,choice) values(1,18,'jobs.make',0);
 update pg_temp.campaign set frame=jsonb_set(frame,'{state,night126}','6') where pid=1;
 r:=pg_temp.roads_society127();
 if r->>'sleeping' is distinct from 'true' or r->>'gained'<>'0' or (r->>'rev')::bigint<>rev_before then raise exception 'night';end if;
 update pg_temp.campaign set frame=frame#-'{state,night126}' where pid=1;
 r:=pg_temp.roads_society127();
 if r->>'gained'<>'1' or (select frame#>>'{state,smith}' from pg_temp.campaign where pid=1)<>'6' then raise exception 'more';end if;
 update pg_temp.campaign set frame='{"state":{"smith":0}}'::jsonb where pid=1;
 if pg_temp.roads_society127()->>'gained'<>'0' then raise exception 'reborn';end if;
 perform set_config('request.jwt.claim.sub',(select uid::text from pg_temp.player where pid=7),true);
 begin
  perform pg_temp.roads_society127();
  raise exception 'device profile';
 exception when raise_exception then if sqlerrm<>'profile' then raise;end if;end;
end $checks$;
