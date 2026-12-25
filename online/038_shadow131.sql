-- 1.28.0. Replace only the pure night resolver from 033.
-- CREATE OR REPLACE preserves the original owner and execute privileges.
create or replace function roads.fight126(a jsonb,b jsonb,tactic int,defence int,fort int) returns jsonb
language plpgsql volatile security invoker set search_path='' as $fight$
declare
 stance int[] := array[tactic,defence];
 race int[]; job int[]; hp int[]; initial_hp int[]; max_hp int[]; mana int[]; scale_hp numeric[];
 base int[]; armour int[]; physical int[]; flame int[]; opening int[]; aid int[];
 spent boolean[] := array[false,false];
 fired boolean[] := array[false,false];
 shield int[] := array[0,0];
 casting boolean[]; rolls int[]; heal int[]; loss int[]; action_text text[];
 st jsonb; companion jsonb;
 lvl int; wins int; smith int; kit int; belt int; piece int; familiar int; affinity int;
 escort int; power_bonus int; lineage int;
 i int; j int; turn_no int; count_turns int;
 strike int; hurt int; low_hp boolean; crit boolean; log_rows text[] := array[]::text[];
begin
 if tactic is null or tactic not between 0 and 2 or defence is null or defence not between 0 and 2
    or fort is null or fort not between 0 and 10 then raise exception 'requirements'; end if;
 for i in 1..2 loop
  st := case when i=1 then a else b end;
  if jsonb_typeof(st) is distinct from 'object' or coalesce((st->>'dead')::boolean,false)
     or coalesce((st->>'h')::numeric,0)<=0 or coalesce((st->>'l')::integer,0) not between 1 and 15
     then raise exception 'requirements'; end if;
  lvl := (st->>'l')::integer;
  wins := least(1000,greatest(0,(st->>'k')::numeric))::int;
  job[i] := coalesce((st->>'c')::int,0);
  race[i] := coalesce((st->>'r')::int,0);
  lineage := (st->>'lineage121')::int;
  if (lineage=9 and race[i]=1 and wins>=7) or (lineage=18 and race[i]=0 and wins>=3) then
   race[i] := lineage;
  end if;
  mana[i] := least(3,greatest(0,(st->>'m')::int));
  smith := least(3,greatest(0,(st->>'made')::int));
  -- Same vitality formula as max() in the campaign. Scale the damage pool
  -- past 15 wins so a long-time player's extra HP cannot stall a night duel.
  kit := 7;
  for j in 0..5 loop
   piece := coalesce((st->'kit180'->>j)::int,0);
   if piece not between 0 and 7 then piece := 0; end if;
   kit := least(kit,piece);
   if j=0 then belt := piece; end if;
  end loop;
  max_hp[i] := 30+5*lvl+3*wins+3*belt+4*kit+case when race[i]=2 then 10 else 0 end
   +5*least(4,greatest(0,(st->'loot'->>2)::int))+4*least(4,greatest(0,(st->'loot'->>6)::int))
   +case when smith>=1 then 8 else 0 end;
  hp[i] := least(max_hp[i],(st->>'h')::numeric)::int;
  scale_hp[i] := max_hp[i]::numeric/(max_hp[i]-3*greatest(0,wins-15));

  -- Combat tiers use equipped w/a (not cosmetic lookw/looka). Cap their
  -- open-ended enhancement at 10. A PvE income/XP bonus never creates gold.
  base[i] := 4+lvl+least(9,wins)+2*least(10,greatest(0,(st->>'w')::numeric))::int
   +least(4,greatest(0,(st->'loot'->>0)::int))+case when smith>=2 then 3 else 0 end
   +case when job[i]=0 then 3 else 0 end;
  armour[i] := least(10,greatest(0,(st->>'a')::numeric))::int
   +least(4,greatest(0,(st->'loot'->>4)::int))+case when smith>=3 then 2 else 0 end;
  physical[i] := 0;
  flame[i] := 6+case when job[i]=1 then 7 else 0 end+2*least(4,greatest(0,(st->'loot'->>7)::int));
  opening[i] := 0;
  aid[i] := 0;
  -- Only the selected pet whose beacon is lit and the escort who is home.
  familiar := (st->>'familiar')::int;
  if familiar between 0 and 6 and (st->>'beacons')::int >= (array[1,3,5,1,3,5,1])[familiar+1] then
   affinity := 1+least(60,greatest(0,(st->'famXP'->>familiar)::int))/15;
   if familiar in (0,3,6) then physical[i] := affinity;
   elsif familiar in (2,5) then flame[i] := flame[i]+3*affinity;
   end if;
  end if;
  escort := (st->>'escort57')::int;
  companion := case when escort between 0 and 5 then st->'crew'->escort
                    when escort in (6,7) then st->'kin57'->(escort-6) end;
  if companion is not null and companion->>'trip' is null then
   power_bonus := least(3,greatest(0,(companion->>'lv')::int)/5);
   case (companion->>'role')::int
    when 0 then physical[i] := physical[i]+2+power_bonus;
    when 2 then flame[i] := flame[i]+3+power_bonus;
    when 4 then aid[i] := 3+power_bonus;
    when 5 then opening[i] := 4+power_bonus;
    else null;
   end case;
  end if;
 end loop;
 initial_hp := hp;
 for turn_no in 1..10 loop
  count_turns := turn_no;
  -- Choose both actions before either side can see the other's roll.
  for i in 1..2 loop
   casting[i] := stance[i]=1 and mana[i]>0;
   if casting[i] then
    mana[i] := mana[i]-1;
    fired[i] := true;
   elsif stance[i]=2 and shield[i]=0 and mana[i]>0 then
    shield[i] := 2;
    mana[i] := mana[i]-1;
   end if;
  end loop;
  for i in 1..2 loop
   j := 3-i;
   low_hp := 2*hp[i]<=max_hp[i];
   rolls[i] := 1+floor(random()*6)::int;
   strike := base[i]+rolls[i]+case when turn_no=1 then opening[i] else 0 end;
   action_text[i] := case when casting[i] then 'вогонь' when stance[i]=0 then 'натиск'
                          when shield[i]>0 then 'щит і удар' else 'удар' end;
   strike := strike+case when casting[i] then flame[i] else physical[i] end;
   if stance[i]=0 then strike := strike+3; end if;
   -- Night fights have no class techniques or talents. Only physical hits
   -- gain the dark elf rogue's ten extra percentage points.
   crit := job[i]=2 and random() < (case when race[i]=9 and not casting[i] then 0.35 else 0.25 end);
   -- Passive effects use the start-of-round HP snapshot, as in raceTurn125.
   heal[i] := 0;
   if race[i]=1 then
    if casting[i] then strike := strike+5;
    elsif fired[i] and not spent[i] then
     mana[i] := 1;
     spent[i] := true;
     action_text[i] := action_text[i]||' +1 MP';
    end if;
   elsif race[i]=2 and shield[i]>0 then strike := strike+8;
   elsif race[i]=3 and not casting[i] then
    strike := strike+case when 2*hp[j]<=max_hp[j] then 10 else 4 end;
   elsif race[i]=4 then
    strike := strike+case when casting[i] then case when low_hp then 8 else 3 end
                          when low_hp then 6 else 0 end;
   elsif race[i]=5 then heal[i] := case when low_hp then 6 else 3 end;
   elsif race[i]=9 and job[i]=2 then
    if turn_no=1 and not casting[i] then
     strike := strike+8;
     action_text[i] := action_text[i]||' із тіні';
    end if;
   elsif race[i]=9 and casting[i] then
    strike := strike+case when turn_no=1 then 7 else 3 end;
    if turn_no=1 then action_text[i] := 'вогонь із тіні'; end if;
   elsif race[i]=18 and casting[i] then strike := strike+case when low_hp then 3 else 8 end;
   end if;
   if crit then
    strike := strike+9;
    action_text[i] := action_text[i]||' крит.';
   end if;
   if low_hp and aid[i]>0 then
    heal[i] := heal[i]+aid[i];
    aid[i] := 0;
   end if;
   heal[i] := least(max_hp[i]-hp[i],heal[i]);
   if heal[i]>0 then action_text[i] := action_text[i]||' +'||heal[i]||' HP'; end if;

   hurt := greatest(1,strike-armour[j]);
   if shield[j]>0 and stance[i]<>0 then hurt := (hurt+1)/2; end if;
   if race[j]=9 and job[j]<>2 and casting[j] and turn_no=1 then hurt := (hurt+1)/2; end if;
   if race[j]=18 and 2*hp[j]>max_hp[j] then hurt := greatest(1,hurt-2); end if;
   if j=2 then hurt := greatest(1,round(hurt*(100-3*fort)/100.0)::int); end if;
   -- Exhaustion breaks long stalemates. Damage shown is in campaign HP.
   loss[j] := ceil((hurt+greatest(0,turn_no-6)*3)*scale_hp[j])::int;
  end loop;
  -- Stop the exchange at the first lethal hit. Counting all overkill as
  -- zero HP on both sides used to turn most evenly matched fights into draws.
  if loss[1]>=hp[1]+heal[1] or loss[2]>=hp[2]+heal[2] then
   i := case when (hp[1]+heal[1])*loss[2]>(hp[2]+heal[2])*loss[1] then 1 else 2 end;
   j := 3-i;
   loss[i] := least(hp[i]+heal[i]-1,loss[i]*(hp[j]+heal[j])/loss[j]);
   loss[j] := hp[j]+heal[j];
  end if;
  for i in 1..2 loop
   hp[i] := greatest(0,hp[i]+heal[i]-loss[i]);
   shield[i] := greatest(0,shield[i]-1);
  end loop;
  log_rows := array_append(log_rows,format('%s. Напад · %s −%s (🎲%s) · Оборона · %s −%s (🎲%s)',
   turn_no,action_text[1],loss[2],rolls[1],action_text[2],loss[1],rolls[2]));
  exit when hp[1]=0 or hp[2]=0;
 end loop;
 -- Equal finishing times or equal shares of health after ten rounds favour the defender.
 return jsonb_build_object('won',hp[1]*max_hp[2]>hp[2]*max_hp[1],
      'rounds',count_turns,'log',log_rows,'hp',hp,'start',initial_hp);
end
$fight$;
