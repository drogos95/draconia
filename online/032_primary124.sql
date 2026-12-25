-- 1.23.1 after 031. Only Dark Elf and Elir are currently active.
-- Other saved lineages display their base family without changing the save.
-- The profile, world view and chat all read this projection.
create or replace function roads.card118(subject_id integer)
returns jsonb language sql stable strict set search_path='' as $card$
 with chosen as (
  select case when a.source='device' then a.portrait else p.guise end as face,
         case when a.source='device' then a.state else coalesce(c.frame->'state','{}') end as hero
  from roads.player p left join roads.account_hero a on a.pid=p.pid
  left join roads.campaign c on c.pid=p.pid where p.pid=subject_id
 )
 select roads.portrait118(face-'lineage121',hero) ||
        coalesce((select jsonb_build_object('lineage121',id) from
          (values(9,1,7),(18,0,3)) v(id,family,gate)
         where hero->'lineage121'=to_jsonb(id)
           and hero->'r'=to_jsonb(family) and face->'race'=to_jsonb(family)
           and jsonb_typeof(hero->'k')='number'
           and case when hero->>'k' ~ '^[0-9]{1,9}$' then (hero->>'k')::int>=gate else false end
           and case when face->>'wins' ~ '^[0-9]{1,9}$' then (face->>'wins')::int>=gate else false end),'{}')
 from chosen where jsonb_typeof(face)='object'
$card$;
revoke all on function roads.card118(integer) from public,anon,authenticated;
