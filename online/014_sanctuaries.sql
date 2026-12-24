-- Return the player's own sphere even when their throne is closed or on another page.
do $$
declare f text:=pg_get_functiondef('public.roads_crown(text,jsonb)'::regprocedure);
begin
 if strpos(f,'''mySphere''')=0 then
  f:=replace(f,$q$'god',god,'active',god$q$,$q$'god',god,
    'mySphere',(select sphere from roads.cult where patron=me),
    'myParty',array(select choice from roads.act13 where kind='altar.strike' and who=me and day>=wk),
    'active',god$q$);
  f:=replace(f,$q$select p.pid,p.name,c.title,
    array(select choice$q$,$q$select p.pid,p.name,c.title,c.sphere,
    array(select choice$q$);
  if strpos(f,'''mySphere''')=0 or strpos(f,'p.pid,p.name,c.title,c.sphere')=0 then raise exception 'unexpected roads_crown';end if;
  execute f;
 end if;
end $$;
