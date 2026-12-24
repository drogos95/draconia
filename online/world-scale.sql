-- All synthetic players and campaign data roll back. Use a unique prefix.
begin;
do $$
declare tag text:='Z'||left(gen_random_uuid()::text,7); actor uuid; r jsonb; seen int[]:='{}'; n int; started timestamptz; f jsonb;
begin
 f:='{"state":{"zone":0,"k":0},"look":{"level":1,"sex":0,"race":0,"wins":0}}';
 with u as (insert into auth.users(id) select gen_random_uuid() from generate_series(1,1000) returning id),
 p as (insert into roads.player(uid,name,guise) select id,tag||row_number() over(),f->'look' from u returning pid)
 insert into roads.campaign(pid,rev,frame) select pid,1,f from p;
 select uid into actor from roads.player where name=tag||'1';
 insert into roads.drake13(pid,element,nature,bond) select pid,pid%4,pid%3,3 from roads.player where left(name,8)=tag;
 insert into roads.act13(pid,town,kind,choice) select pid,pid%5,'drakes.race',pid%3+1 from roads.player where left(name,8)=tag;
 insert into roads.deed(pid,kind) select pid,'craft' from roads.player where left(name,8)=tag;
 perform set_config('request.jwt.claim.sub',actor::text,true);
 set local role authenticated;
 started:=clock_timestamp();
 for n in 0..124 loop
  r:=public.roads_crown('drakes',jsonb_build_object('skip',n*8));
  if jsonb_array_length(r->'rows') not between 8 and 9 then raise exception 'race page';end if;
  r:=public.roads_world('people',jsonb_build_object('skip',n*8,'text',tag));
  if jsonb_array_length(r->'rows') not between 8 and 9 then raise exception 'page';end if;
  seen:=seen||array(select (x->>'pid')::int from jsonb_array_elements(r->'rows') x limit 8);
 end loop;
 if (select count(distinct i) from unnest(seen)i)<>1000 then raise exception 'duplicate';end if;
 r:=public.roads_world('board','{"group":"new"}');
 if jsonb_array_length(r->'rows')<>9 then raise exception 'rank';end if;
 perform set_config('world.elapsed',(clock_timestamp()-started)::text,true);
end $$;
select '1000 unique players, 125 people + 125 race pages' as test,current_setting('world.elapsed') as elapsed;
rollback;
