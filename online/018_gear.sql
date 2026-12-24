-- Upgrade only public appearance fields. Preserve saves, account choice and permissions.
begin;
alter table roads.legend
 drop constraint if exists legend_armor_check,
 drop constraint if exists legend_weapon_check,
 add constraint legend_armor_check check(armor between 0 and 7),
 add constraint legend_weapon_check check(weapon between 0 and 7);
do $$
declare f text:=pg_get_functiondef('public.roads_hero176(text,jsonb)'::regprocedure);
begin
 f:=replace(f,$old$least(5,greatest(0,coalesce((v->>'looka')::int,case when (v->>'a')::int>=7 then 5 else least(4,(v->>'a')::int) end)))$old$,
              $new$least(7,greatest(0,coalesce((v->>'a')::int,(v->>'looka')::int,0)))$new$);
 f:=replace(f,$old$least(5,greatest(0,coalesce((v->>'lookw')::int,case when (v->>'w')::int>=7 then 5 else least(4,(v->>'w')::int) end)))$old$,
              $new$least(7,greatest(0,coalesce((v->>'w')::int,(v->>'lookw')::int,0)))$new$);
 if strpos(f,$q$'armor',least(7,$q$)=0 or strpos(f,$q$'weapon',least(7,$q$)=0 then raise exception 'Unexpected hero portrait format';end if;
 execute f;
end $$;
commit;
