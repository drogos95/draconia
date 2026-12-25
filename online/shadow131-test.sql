-- Read-only test of 038 on synthetic level-15 heroes. No player, inventory
-- or night encounter data is read or written. The first two rounds cannot
-- be lethal. Remove each logged die and critical from the observed damage.
with heroes as (
 select '{"r":1,"lineage121":9,"c":2,"l":15,"k":7,"h":126,"m":3}'::jsonb as rogue,
        '{"r":0,"c":1,"l":15,"k":7,"h":126,"m":3}'::jsonb as other
), trials as materialized (
 select kind, roads.fight126(a,b,attack,defence,0)->'log' as log
 from heroes cross join lateral (values
   ('physical',rogue,other,0,0), ('defending',other,rogue,0,0),
   ('fire',rogue,other,1,0), ('mage',rogue||'{"c":1}'::jsonb,other,1,0),
   ('locked',rogue||'{"k":6}'::jsonb,other,0,0)
 ) v(kind,a,b,attack,defence)
), parsed as (
 select kind, turn, log->>turn as line,
        regexp_match(log->>turn,'Напад · (.*?) −([0-9]+) [(]🎲([0-9]+)[)] · Оборона · (.*?) −([0-9]+) [(]🎲([0-9]+)[)]') as m
 from trials cross join generate_series(0,1) as turns(turn)
), damage as (
 select kind,turn,line,
        m[2]::int-m[3]::int-case when m[1] like '%крит.%' then 9 else 0 end as outgoing,
        m[5]::int-m[6]::int-case when m[4] like '%крит.%' then 9 else 0 end as incoming,
        m[5]::int as actual_reply,m[6]::int as reply_die
 from parsed
)
select kind,turn+1 as round_number,coalesce(case kind
 when 'physical' then outgoing=29+case when turn=0 then 8 else 0 end and incoming=29
 when 'defending' then incoming=29+case when turn=0 then 8 else 0 end and outgoing=29
 when 'fire' then outgoing=32 and incoming=29
 when 'mage' then outgoing=39+case when turn=0 then 7 else 3 end and
  actual_reply=case when turn=0 then (29+reply_die+1)/2 else 29+reply_die end
 when 'locked' then outgoing=28 and incoming=29
end,false) as passed,line
from damage order by kind,turn;
