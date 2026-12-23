create function roads.fold_name(v text) returns text
language sql immutable strict set search_path='' as $$
 select lower(regexp_replace(btrim(v),' +',' ','g'))
$$;
create unique index player_unique_nickname on roads.player(roads.fold_name(name));
alter table roads.player add constraint player_name_not_id check
 (replace(replace(name,'-',''),' ','') !~ '^[0-9a-fA-F]{16}$');
-- Only the authentication endpoint may resolve a private login address.
create function public.roads_login_address(nick text, bucket_hash text)
returns text language plpgsql security definer set search_path='' as $$
declare result text; hits integer; stamp timestamptz:=date_trunc('minute',now());
begin
 if bucket_hash is null or bucket_hash !~ '^[a-f0-9]{64}$' or nick is null or length(nick)>18 then return null;end if;
 delete from roads.enrollment where bucket<stamp-interval '1 day';
 insert into roads.enrollment values(stamp,'login:'||bucket_hash,1)
 on conflict(bucket,tag) do update set n=roads.enrollment.n+1 returning n into hits;
 if hits>12 then return 'limited';end if;
 select u.email into result from roads.player p join auth.users u on u.id=p.uid
 where roads.fold_name(p.name)=roads.fold_name(nick);
 return result;
end $$;
revoke all on function public.roads_login_address(text,text) from public,anon,authenticated;
grant execute on function public.roads_login_address(text,text) to service_role;
