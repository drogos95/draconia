do $test$
declare
 u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); r jsonb; arg jsonb; h jsonb;
begin
 insert into pg_temp.player(uid,pid,name,guise) values (u,1,'Лис','{"race":4,"wins":249}'),(v,2,'Іва','{"race":2,"wins":10}');
 insert into pg_temp.campaign(pid,frame) values (1,'{"state":{"r":4,"lineage121":6,"zone":4,"k":249,"l":15}}');
 insert into pg_temp.account_hero(pid,source,state,portrait) values
 (1,'campaign',null,null),(2,'device','{"zone":1,"r":2,"k":10,"lineage121":14}','{"race":2,"wins":10}');
 if pg_temp.card118(1)->>'lineage121' is distinct from '6' or pg_temp.card118(2)?'lineage121' then raise exception 'invalid lineage';end if;
 perform set_config('request.jwt.claim.sub',u::text,true);
 update pg_temp.campaign set frame='{"state":{"zone":0,"k":250,"l":1,"r":4}}' where pid=1;
 update pg_temp.campaign set frame=frame where pid=1;
 if (select count(*) from pg_temp.speech where event120='dragon')<>1 then raise exception 'milestone';end if;
 update pg_temp.account_hero set state=state||'{"dead":true,"detail":"SHOULD_NOT_LEAK"}' where pid=2;
 r:=pg_temp.roads_paper122('read','{}');
 if jsonb_array_length(r->'rows')<>2 or r::text like '%SHOULD_NOT_LEAK%' then raise exception 'visibility %',r;end if;
 r:=pg_temp.roads_paper122('read','{"zone":4}');
 if r#>>'{rows,0,story}' is distinct from 'dragon' then raise exception 'city';end if;
 insert into pg_temp.silence values(1,2);
 if jsonb_array_length(pg_temp.roads_paper122('read','{}')->'rows')<>1 then raise exception 'silence';end if;
 r:=pg_temp.roads_realms121('create','{"kind":"world","name":"Далі","capital":"Скеля","home":0,"race":4,"sigil":0,"nature":1,"law":1}');
 arg:=jsonb_build_object('id',r#>'{realm,id}','day',r->'day','rev',r#>'{realm,rev}','slot',1,'plot',1);
 r:=pg_temp.roads_realms121('claim122',arg);
 if r->'plots' is distinct from '[11]'::jsonb or r#>>'{realm,stock}'<>'0' or r#>>'{realm,residents}'<>'30' then raise exception 'plot %',r;end if;
 begin perform pg_temp.roads_realms121('claim122',arg);raise exception 'replayed';exception when others then if sqlerrm<>'changed121' then raise;end if;end;
 arg:=arg||jsonb_build_object('rev',r#>'{realm,rev}');
 perform set_config('request.jwt.claim.sub',v::text,true);
 begin perform pg_temp.roads_realms121('claim122',arg);raise exception 'owner';exception when others then if sqlerrm<>'owner121' then raise;end if;end;
 r:=pg_temp.roads_realms121('explore122',arg);
 if r->>'path' is distinct from '11' or r#>>'{realm,stock}'<>'2' then raise exception 'visitor';end if;
 arg:=arg||jsonb_build_object('rev',r#>'{realm,rev}');
 begin perform pg_temp.roads_realms121('explore122',arg);raise exception 'twice';exception when others then if sqlerrm<>'day121' then raise;end if;end;
end $test$;
