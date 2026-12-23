-- Static fixture. Use a clean development project. Rolls back all rows.
begin;
do $$
declare
 u uuid:=gen_random_uuid(); v jsonb; n int; k text; ids int[]; page_rows int;
begin
 insert into auth.users(id) values(u);
 with batch as (insert into auth.users(id) select gen_random_uuid() from generate_series(1,100) returning id),
 owners as (insert into roads.player(uid,name) select id,'T'||row_number() over() from batch returning pid),
 balances as (insert into roads.purse(pid) select pid from owners returning pid)
 insert into roads.venue(pid,kind,zone,title,visits,fund)
 select pid,kind,2,'Обрій',case when pid%2=0 then 0 else 50 end,case when kind='keep' then 1 else 0 end
 from balances cross join (values ('keep'),('inn')) q(kind);
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',u::text,true);
 perform public.roads_online('join','{"name":"Гість"}');
 foreach k in array array['inn','keep'] loop
  ids:='{}';
  for n in 0..12 loop
   v:=public.roads_market('list',jsonb_build_object('kind',k,'zone',2,'filter','all','offset',8*n));
   if n=0 and (v#>>'{0,visits}')::int<>0 then raise exception 'new';end if;
   if jsonb_array_length(v)<>(case when n<12 then 9 else 4 end) then raise exception 'paging';end if;
   ids:=ids||array(select (x->>'id')::int from jsonb_array_elements(v) x limit 8);
  end loop;
  if (select count(distinct i) from unnest(ids) i)<>100 then raise exception 'repeat';end if;
 end loop;
end $$;
select 'PASS' as result;
rollback;
