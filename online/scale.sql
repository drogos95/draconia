-- Run only on an empty development project. No persistent player records.
begin;
do $$
declare u uuid:=gen_random_uuid(); v jsonb; n int; seen_ids int[]:='{}';
begin
 insert into auth.users(id) values(u);
 with batch as (insert into auth.users(id) select gen_random_uuid() from generate_series(1,1000) returning id)
 insert into roads.player(uid,name,zone,seen) select id,'T'||row_number() over(),0,now() from batch;
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',u::text,true);
 perform public.roads_online('join','{"name":"Тест"}');
 for n in 0..124 loop
  v:=public.roads_online('town',jsonb_build_object('zone',0,'offset',n*8));
  if (v->>'total')::int<>1000 or jsonb_array_length(v->'people')<>8 then raise exception 'page';end if;
  seen_ids:=seen_ids||array(select (p->>'id')::int from jsonb_array_elements(v->'people') p);
 end loop;
 if (select count(distinct i) from unnest(seen_ids) i)<>1000 then raise exception 'duplicate';end if;
end $$;
select 'PASS' as result;
rollback;
