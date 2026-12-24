-- Account choice and private saves. Nothing in this table grants ranked progress.
create table roads.account_hero(
 pid int primary key references roads.player(pid) on delete cascade,
 source text not null check(source in ('campaign','device')),
 rev bigint not null default 1, state jsonb, portrait jsonb,

 changed timestamptz not null default now()
);
alter table roads.account_hero enable row level security;
revoke all on roads.account_hero from public,anon,authenticated;
-- Old clients must not re-create an alternate campaign after the account has chosen.
create function roads.prevent_duplicate176() returns trigger language plpgsql set search_path='' as $$
begin
 if new.frame is distinct from '{"retired176":true}'::jsonb and exists(select from roads.account_hero where pid=new.pid and source='device') then raise exception 'account_hero_selected';end if;
 return new;
end $$;
create trigger single_hero176 before insert or update of frame on roads.campaign for each row execute function roads.prevent_duplicate176();

create function public.roads_hero176(op text,arg jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 who int; a roads.account_hero; c roads.campaign; v jsonb; face176 jsonb; choice text;
begin
 select pid into strict who from roads.player where uid=auth.uid() for update;
 select * into a from roads.account_hero where pid=who;
 if op='open' or op='choose' then select * into c from roads.campaign where pid=who for update;end if;
 if op='open' then
  return jsonb_build_object('source',a.source,'rev',a.rev,'state',a.state,'campaignRev',coalesce(c.rev,0),
   'campaign',case when c.pid is not null then jsonb_build_object('l',c.frame#>'{state,l}','k',c.frame#>'{state,k}','g',c.frame#>'{state,g}','look',c.frame->'look') end);
 end if;
 if op='choose' and (arg->>'confirm') is distinct from ('keep-'||coalesce(arg->>'source','')||'-'||who::text) then raise exception 'confirmation_required';end if;
 if op not in ('choose','sync') or op is null then raise exception 'operation';end if;
 choice:=case when op='choose' then arg->>'source' else a.source end;
 if op='choose' and (a.pid is not null or (arg->>'campaignRev')::bigint is distinct from coalesce(c.rev,0)) then return '{"conflict":true}';end if;
 if op='sync' and (a.source is distinct from 'device' or (arg->>'rev')::bigint is distinct from a.rev) then return '{"conflict":true}';end if;
 v:=arg->'state';
 if choice='device' and (jsonb_typeof(v)='object' and jsonb_typeof(v->'l')='number' and jsonb_typeof(v->'k')='number' and jsonb_typeof(v->'r')='number' and jsonb_typeof(v->'c')='number' and (v->>'sex70') in ('0','1') and octet_length(v::text)<800000 and (v->>'l')::int between 1 and 15
     and (v->>'k')::int between 0 and 100000000 and (v->>'g')::bigint>=0
     and (v->>'r')::int between 0 and 5 and (v->>'c')::int between 0 and 2
     and v::text !~ '[<>]' and v::text !~ '"(__proto__|constructor|prototype)"[ ]*:') is not true then raise exception 'invalid_save';end if;
 if choice='device' then
  if (v->>'sex70') in ('0','1') then
   face176:=jsonb_build_object('sex',(v->>'sex70')::int,'race',(v->>'r')::int,'job',(v->>'c')::int,
    'level',(v->>'l')::int,'wins',(v->>'k')::int,'personal',true,
    'armor',least(5,greatest(0,coalesce((v->>'looka')::int,case when (v->>'a')::int>=7 then 5 else least(4,(v->>'a')::int) end))),
    'weapon',least(5,greatest(0,coalesce((v->>'lookw')::int,case when (v->>'w')::int>=7 then 5 else least(4,(v->>'w')::int) end))));
  end if;
 end if;
 if op='choose' then
  insert into roads.account_hero(pid,source,state,portrait)
   values(who,choice,case when choice='device' then v end,face176) returning * into a;
  if choice='device' and c.pid is not null then
   -- Keep the FK anchor for shared households and history, erase the playable character.
   update roads.campaign set frame='{"retired176":true}',rev=rev+1,changed=clock_timestamp() where pid=who;
   delete from roads.checkpoint where pid=who;
   update roads.player set guise=null,zone=null where pid=who;
  end if;
 else
  update roads.account_hero set rev=rev+1,state=v,portrait=face176,changed=now() where pid=who returning * into a;
 end if;
 return jsonb_build_object('rev',a.rev,'source',a.source);
end $$;
revoke all on function public.roads_hero176(text,jsonb) from public,anon;
grant execute on function public.roads_hero176(text,jsonb) to authenticated;

-- Reuse the original visibility and moderation checks. Only change portrait selection.
do $patch$
declare
 chat text:=pg_get_functiondef('roads.discuss(text,jsonb)'::regprocedure);
 social text:=pg_get_functiondef('public.roads_social(text,jsonb)'::regprocedure);
 start_at int:=strpos(chat,'coalesce((p.guise->>''sex'')::smallint,0) as sex');
 join_at int:=strpos(chat,'from roads.speech m join roads.player p on p.pid=m.author');
begin
 if start_at=0 or join_at<=start_at or strpos(social,'return coalesce((select guise from roads.player where pid=peer)')=0 then raise exception 'Unexpected portrait query'; end if;
 chat:=left(chat,start_at-1)||$projection$
   (av.face->>'sex')::smallint as sex,(av.face->>'race')::smallint as race,
   (av.face->>'job')::smallint as profession,coalesce((av.face->>'wins')::int,0) as wins,
   (av.face->>'armor')::int as armor,(av.face->>'weapon')::int as weapon
   from roads.speech m join roads.player p on p.pid=m.author
   left join roads.account_hero ah on ah.pid=p.pid
   cross join lateral (select case when ah.source='device' then ah.portrait else p.guise end as face) av
 $projection$||substr(chat,join_at+length('from roads.speech m join roads.player p on p.pid=m.author'));
 execute chat;
 social:=replace(social,'return coalesce((select guise from roads.player where pid=peer)',
   'return coalesce((select case when ah.source=''device'' then ah.portrait else p.guise end from roads.player p left join roads.account_hero ah on ah.pid=p.pid where p.pid=peer)');
 execute social;
end $patch$;
