do $test$
declare
 us uuid; copy127 jsonb; x jsonb; y jsonb; rec roads.campaign; z int; v int; gold bigint;
begin
 select uid into us from pg_temp.player where pid=1;
 perform set_config('request.jwt.claim.sub',us::text,true);
 if has_function_privilege('authenticated','pg_temp.roads_unite127(uuid,bigint,jsonb)','execute')
  or has_table_privilege('authenticated','pg_temp.legacy127','select')
  or has_function_privilege('anon','pg_temp.roads_hall127(text,jsonb)','execute')
  then raise exception 'permissions';end if;
 x:=public.roads_hall127('terms','{}');
 if x->>'eligible' is distinct from 'true' or x->>'balance' is distinct from '304' then raise exception 'terms';end if;
 copy127:=public.roads_unite127(us,1)->'legacy127';
 if copy127->>'g' is distinct from '111' then raise exception 'pinned save';end if;
 perform public.roads_unite127(us,1,jsonb_build_object('state',copy127,'look','{"wins":8,"level":1}'::jsonb));
 perform public.roads_unite127(us);perform roads.merge127(1);
 select * into rec from pg_temp.campaign where pid=1;
 x:=rec.frame->'state';
 if x->>'g' is distinct from '415' or x->>'b' is distinct from '543' or x->>'herbs' is distinct from '11'
  or x->>'grain' is distinct from '16' or x->'stock114' is distinct from '[34,5,1,2,1,25,0]'::jsonb
  or x#>>'{road15,build}' is distinct from '0' or x->>'ownWood114' is distinct from '10'
  or x->'queue114'<>'[]' or (select count(*) from pg_temp.queue114 where pid=1)<>2
  or (select state from pg_temp.account_hero where pid=1) is not null
  or (select original from pg_temp.legacy127 where pid=1) is distinct from copy127
  or (select original#>>'{wallet,coins}' from pg_temp.united127 where pid=1) is distinct from '60'
  then raise exception 'conversion mismatch %',x;end if;

 -- A new campaign and dormant device records must never share balances.
 perform roads.merge127(2);perform roads.merge127(4);
 if (select coins*5+change114 from pg_temp.purse where pid=2)<>111
   or exists(select from pg_temp.united127 where pid=4) then raise exception 'isolation';end if;
 update pg_temp.account_hero set rev=rev+1 where pid=4;
 begin
  perform public.roads_unite127((select uid from pg_temp.player where pid=4),2);
  raise exception 'newer device overwritten';
 exception when raise_exception then if sqlerrm<>'changed' then raise;end if;end;
 begin
  perform public.roads_port114('deliver',jsonb_build_object('good',-1,'qty',10,'heroRev',rec.rev,'rev',1,'day',roads.today()));
  raise exception 'double delivery';
 exception when raise_exception then if sqlerrm<>'changed' then raise;end if;end;

 -- Campaign debits, market settlements, auction refunds, city stock changes.
 update pg_temp.campaign set rev=rev+1,frame=jsonb_set(frame,'{state}',x||'{"g":372,"stock114":[24,5,1,2,1,24,0],"ownWood114":0,"grain":9,"herbs":4}'::jsonb) where pid=1;
 if not exists(select from pg_temp.purse where pid=1 and coins=74 and change114=2)
    or not exists(select from pg_temp.guild114 where pid=1 and grain=9 and stone=24 and timber=0)
    or (select stock from pg_temp.citizen where pid=1) is distinct from '{9,4,9}'::int[] then raise exception 'out';end if;
 update pg_temp.stores113 set stock[1]=stock[1]+4 where pid=1;
 update pg_temp.guild114 set grain=grain+1,stone=stone-1,timber=2 where pid=1;
 update pg_temp.citizen set stock[1]=stock[1]+3,stock[2]=stock[2]-1 where pid=1;
 update pg_temp.purse set coins=coins+10,rev=rev+1 where pid=1;
 select * into rec from pg_temp.campaign where pid=1;
 x:=rec.frame->'state';
 if x->>'g' is distinct from '422' or x->>'herbs' is distinct from '3' or x->>'grain' is distinct from '13'
   or x->>'ownWood114' is distinct from '2' or x->'stock114' is distinct from '[28,5,1,2,1,23,0]'::jsonb
   or (select grain from pg_temp.guild114 where pid=1)<>13 then raise exception 'in %',x;end if;
 begin
  update pg_temp.campaign set rev=rev,frame=jsonb_set(frame,'{state,g}','99999') where pid=1;
  raise exception 'replayed frame';
 exception when raise_exception then if sqlerrm<>'stale' then raise;end if;end;
 insert into pg_temp.rest126(id,pid,rev) values(87,1,rec.rev+1);
 update pg_temp.campaign set rev=rev+1,frame=jsonb_set(frame,'{state,night126}','87') where pid=1;
 update pg_temp.purse set coins=coins+1 where pid=1;
 if (select rev from pg_temp.rest126 where pid=1)<>(select rev from pg_temp.campaign where pid=1) then raise exception 'sleep';end if;
 begin
  update pg_temp.purse set coins=coins-1 where pid=1;
  raise exception 'sleep bypass';
 exception when raise_exception then if sqlerrm<>'asleep' then raise;end if;end;
 update pg_temp.campaign set rev=rev+1,frame=frame#-'{state,night126}' where pid=1;

 -- Existing inn keeps its level, records and fees. Settlement has one token.
 select rev into v from pg_temp.campaign where pid=1;
 perform public.roads_hall127('open',jsonb_build_object('zone',0,'price',0,'title','Test','rev',v));
 update pg_temp.venue set earned=3 where pid=1;
 insert into pg_temp.income126(pid,coins) values(1,25);
 x:=public.roads_hall127('till');
 if x->>'amount' is distinct from '57' then raise exception 'till %',x;end if;
 perform public.roads_hall127('collect',x);
 begin
  perform public.roads_hall127('collect',x);
  raise exception 'double collection';
 exception when raise_exception then if sqlerrm<>'changed' then raise;end if;end;
 if public.roads_hall127('till')->>'amount' is distinct from '0' or
   (select coins*5+change114 from pg_temp.purse where pid=1)<>484 or
   (select frame#>>'{state,tav}' from pg_temp.campaign where pid=1)<>'2' then raise exception 'settlement';end if;
 -- No duplicate purchase in one city and no payment for a locked branch.
 select rev into v from pg_temp.campaign where pid=1;
 begin
  perform public.roads_hall127('open',jsonb_build_object('zone',0,'price',0,'title','Duplicate','rev',v));
  raise exception 'duplicate branch';
 exception when raise_exception then if sqlerrm<>'changed' then raise;end if;end;
 select uid into us from pg_temp.player where pid=2;
 perform set_config('request.jwt.claim.sub',us::text,true);
 update pg_temp.purse set jobs=6,coins=89,change114=4 where pid=2;
 update pg_temp.campaign set rev=rev+1,frame=jsonb_set(frame,'{state}',(frame->'state')||
  '{"k":5,"tav":0,"cash":0}'::jsonb) where pid=2 returning rev into v;
 begin
  perform public.roads_hall127('open',jsonb_build_object('zone',0,'price',300,'title','Early','rev',v));
  raise exception 'locked branch';
 exception when raise_exception then if sqlerrm<>'requirements' then raise;end if;end;
 update pg_temp.campaign set rev=rev+1,frame=jsonb_set(frame,'{state,k}','8') where pid=2 returning rev into v;
 perform public.roads_hall127('open',jsonb_build_object('zone',0,'price',300,'title','Second','rev',v));
 if (select coins*5+change114 from pg_temp.purse where pid=2)<>149 or
   (select frame#>>'{state,g}' from pg_temp.campaign where pid=2)<>'149' then raise exception 'paid branch';end if;
end $test$;
