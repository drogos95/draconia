-- Only change the chat projection. Keep channel membership, moderation,
-- pagination and the authenticated caller's existing grants intact.
do $migration$
declare
 src text:=pg_get_functiondef('roads.discuss(text,jsonb)'::regprocedure);
 original text:='m.posted,m.sex,m.race,m.profession';
 projection text:=$fields$m.posted,
    coalesce((p.guise->>'sex')::smallint,m.sex) as sex,
    coalesce((p.guise->>'race')::smallint,m.race) as race,
    coalesce((p.guise->>'job')::smallint,m.profession) as profession,
    coalesce((p.guise->>'wins')::int,0) as wins$fields$;
begin
 if strpos(src,projection)>0 then return; end if;
 if array_length(string_to_array(src,original),1)<>2
    or strpos(src,'join roads.player p on p.pid=m.author')=0
 then raise exception 'Unexpected chat function definition'; end if;
 execute replace(src,original,projection);
end $migration$;
