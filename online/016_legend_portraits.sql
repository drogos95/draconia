-- Capture cosmetics only from the verified campaign at inscription.
-- Older entries keep their race label until the owner chooses to re-inscribe.
begin;
alter table roads.legend add column if not exists job smallint check(job between 0 and 2),
 add column if not exists armor smallint check(armor between 0 and 5),
 add column if not exists weapon smallint check(weapon between 0 and 5);
do $$
declare oldfn text:=pg_get_functiondef('public.roads_legends(text,jsonb)'::regprocedure);
begin
 if strpos(oldfn,'c.frame')=0 or strpos(oldfn,'roads.campaign')=0 then raise exception 'verified campaigns required';end if;
 if strpos(oldfn,'d.inscribed,d.job')>0 then return;end if;
 oldfn:=replace(oldfn,'pid,sex,race,law)','pid,sex,race,law,job,armor,weapon)');
 oldfn:=replace(oldfn,'from roads.campaign where pid=me))',$q$from roads.campaign where pid=me),(appearance->>'job')::int,(appearance->>'armor')::int,(appearance->>'weapon')::int)$q$);
 oldfn:=replace(oldfn,'d.law,d.inscribed','d.law,d.inscribed,d.job,d.armor,d.weapon');
 if strpos(oldfn,'d.inscribed,d.job')=0 or strpos(oldfn,'law,job,armor,weapon)')=0 or strpos(oldfn,'appearance->>''weapon''')=0 then raise exception 'unexpected legend function';end if;
 execute oldfn;
end $$;
commit;
