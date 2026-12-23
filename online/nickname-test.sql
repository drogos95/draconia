begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); mail text:=a::text||'@test.invalid';
begin
 if has_function_privilege('authenticated','public.roads_login_address(text,text)','execute') or has_function_privilege('anon','public.roads_login_address(text,text)','execute') then raise exception 'exposure';end if;
 insert into auth.users(id,email) values(a,mail),(b,b::text||'@test.invalid');
 insert into roads.player(uid,name) values(a,'ЇЖАК   СИНІЙ');
 if public.roads_login_address(' їжак синій ',repeat('c',64)) is distinct from mail then raise exception 'lookup';end if;
 begin
  insert into roads.player(uid,name) values(b,'Їжак Синій');
  raise exception 'duplicate';
 exception when unique_violation then null;end;
 if public.roads_login_address('невідомий-98765',repeat('c',64)) is not null then raise exception 'unknown';end if;
 for n in 3..13 loop
  if (public.roads_login_address('їжак синій',repeat('c',64))='limited') is distinct from (n=13) then raise exception 'quota';end if;
 end loop;
end $$;
select 'PASS' as result;
rollback;
