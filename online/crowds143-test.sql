-- Empty, isolated test database after 047. Do not run on the live service.
begin;
do $test$
declare
 actor int; buyer int; first_id bigint; viewer int; rows143 jsonb; listing jsonb;
 args jsonb; snapshot143 jsonb; slim jsonb; seen143 jsonb; bad jsonb;
begin
 assert not has_function_privilege('authenticated','roads.trim_speech143(int)','execute');
 assert not exists(select from roads.offer140);
 assert not exists(select from roads.speech);
 assert (select count(*) from roads.relic140)=10;
 with u as (insert into auth.users(id) select gen_random_uuid() from generate_series(1,301) returning id)
 insert into roads.player(uid,name) select id,'Мандрівник '||row_number() over() from u;
 select min(pid),max(pid) into actor,buyer from roads.player;
 insert into roads.account_hero(pid,source) select pid,'campaign' from roads.player where pid in (actor,buyer);
 insert into roads.campaign(pid,rev,frame) select pid,1,'{"state":{"k":16,"g":500,"r":0,"zone":0,"place":"square"}}'::jsonb
  from roads.player where pid in (actor,buyer);
 insert into roads.offer140(seller,give,want) select pid,16,104 from roads.player where pid<>buyer order by pid;
 select min(id) into first_id from roads.offer140;
 foreach viewer in array array[actor,buyer] loop
  perform set_config('request.jwt.claim.sub',(select uid::text from roads.player where pid=viewer),true);
  set local role authenticated;
  seen143:='[]';args:='{}';
  for page in 1..3 loop
   listing:=public.roads_exchange140('list',args);
   assert listing->>'total'='300' and jsonb_array_length(listing->'offers')=100;
   if page=1 and viewer=actor then assert listing#>>'{offers,0,id}'=first_id::text;end if;
   seen143:=seen143||(listing->'offers');
   assert (listing->>'next' is null)=(page=3);
   args:=jsonb_build_object('before',listing->'next');
  end loop;
  assert (select count(distinct e->>'id') from jsonb_array_elements(seen143) e)=300;
  assert exists(select from jsonb_array_elements(seen143) e where e->>'id'=first_id::text);
  reset role;
 end loop;
 insert into roads.speech(channel,author,body,posted) select 0,actor,'Повідомлення '||k,now()-interval '1 hour' from generate_series(1,120) k;
 insert into roads.speech(channel,author,body) values(1,actor,'Окремий канал');
 set local role authenticated;
 for bad in select value from jsonb_array_elements('[{"before":0},{"before":1.2},{"before":"1"},{"before":1,"x":1}]') loop
  begin
   perform public.roads_exchange140('list',bad);
   assert false,'invalid cursor accepted';
  exception when raise_exception then assert sqlerrm='invalid140';end;
 end loop;
 rows143:=public.roads_chat('post',jsonb_build_object('room','world','body',repeat('🐉',240)));
 assert jsonb_array_length(rows143)=30 and rows143#>>'{29,body}'=repeat('🐉',240);
 rows143:=public.roads_chat('page',jsonb_build_object('room','world','before',rows143#>'{0,id}'));
 assert jsonb_array_length(rows143)=30 and rows143#>>'{29,body}'='Повідомлення 91';
 perform public.roads_trade114('board','{}');
 reset role;
 insert into roads.orders114(pid,good,buy,price,lots,timber) values(buyer,0,true,4,2,0);
 set local role authenticated;
 snapshot143:=public.roads_trade114('board','{}');
 slim:=public.roads_trade114('board','{"ranking":false}');
 assert snapshot143->'total'=slim->'total' and snapshot143->'locked'=slim->'locked' and slim->>'locked'='80';
 assert jsonb_array_length(snapshot143->'rich')>0 and slim->'rich'='[]'::jsonb;
 reset role;
 assert (select count(*) from roads.speech where channel=0)=100;
 assert (select count(*) from roads.speech where channel=1)=1;
end $test$;
rollback;
