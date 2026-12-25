-- One-way delivery to the chosen hero. No client state, owner id, exchange
-- rates or increments supplied by the player are accepted as payment.
create function public.roads_port114(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $port$
declare
 me int; a roads.account_hero; c roads.campaign; w roads.purse;
 g int; n bigint; hv bigint; v jsonb; cur bigint; stock jsonb; report jsonb;
begin
 select pid into me from roads.player where uid=auth.uid() for update;
 if me is null then raise exception 'profile';end if;
 select * into a from roads.account_hero where pid=me for update;
 if not found then raise exception 'profile';end if;
 if op='chronicle' then
  with states as (
   select p.name,p.pid,b.source='campaign' as verified,
          case when b.source='campaign' then q.frame->'state' else b.state end as data
   from roads.account_hero b join roads.player p using(pid) left join roads.campaign q using(pid)
  ), marks as (
   select pid,name,verified,
    case when data->>'banquets114' ~ '^[0-9]{1,9}$' then (data->>'banquets114')::int else 0 end as banquets,
    case when data#>>'{festival114,completed}' ~ '^[0-9]{1,9}$' then (data#>>'{festival114,completed}')::int else 0 end as feasts,
    case when data#>>'{festival114,monuments}' ~ '^[0-9]{1,9}$' then (data#>>'{festival114,monuments}')::int else 0 end as monuments
   from states
  )
  select coalesce(jsonb_agg(t),'[]') into report from (
   select * from marks where greatest(banquets,feasts,monuments)>0
   order by verified desc,monuments desc,feasts desc,banquets desc,pid limit 40
  ) t;
  return report;
 end if;
 if op is distinct from 'deliver' or jsonb_typeof(arg) is distinct from 'object' then raise exception 'requirements';end if;
 g:=(arg->>'good')::int; n:=(arg->>'qty')::bigint;
 if g is null or g not between -1 and 6 or n is null or n not between 1 and 1000000000 then raise exception 'requirements';end if;
 if a.source='campaign' then
  select * into c from roads.campaign where pid=me for update;
  v:=c.frame->'state';hv:=c.rev;
 else v:=a.state;hv:=a.rev;
 end if;
 if hv is null or jsonb_typeof(v) is distinct from 'object' or (arg->>'heroRev')::bigint is distinct from hv then raise exception 'changed';end if;
 select * into w from roads.purse where pid=me for update;
 if w.pid is null or w.rev is distinct from (arg->>'rev')::bigint or roads.today() is distinct from (arg->>'day')::date then raise exception 'changed';end if;
 if g=-1 then
  cur:=(v->>'g')::bigint;
  if cur is null or cur<0 or cur>9007199254740991-n then raise exception 'requirements';end if;
  perform roads.pay114(me,-n);
  v:=jsonb_set(v,'{g}',to_jsonb(cur+n));
 else
  stock:=coalesce(v->'stock114','[0,0,0,0,0,0,0]'::jsonb);
  if jsonb_typeof(stock)<>'array' or jsonb_array_length(stock)<>7 then raise exception 'requirements';end if;
  cur:=(stock->>g)::bigint;
  if cur is null or cur not between 0 and 1000000000-n then raise exception 'requirements';end if;
  perform roads.move114(me,g,-n::int);
  v:=jsonb_set(v,'{stock114}',jsonb_set(stock,array[g::text],to_jsonb(cur+n)));
 end if;
 update roads.purse set rev=rev+1 where pid=me;
 if a.source='campaign' then
  update roads.campaign set frame=jsonb_set(frame,'{state}',v),rev=rev+1,changed=clock_timestamp() where pid=me;
 else
  if octet_length(v::text)>=800000 then raise exception 'requirements';end if;
  update roads.account_hero set state=v,rev=rev+1,changed=clock_timestamp() where pid=me;
 end if;
 return jsonb_build_object('heroRev',hv+1,'good',g,'qty',n,'pid',me);
exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow or numeric_value_out_of_range then raise exception 'requirements';
end $port$;
revoke all on function public.roads_port114(text,jsonb) from public,anon,authenticated;
grant execute on function public.roads_port114(text,jsonb) to authenticated;
