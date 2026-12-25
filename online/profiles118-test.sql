with checks as (
 select n,rank_,win,pet,expected,result from
 unnest(array[0,1,2,3,4,5,6,7,8,10,12,14,16,18,20,23,26,30,35,40,45,50,60,70,80,90,100,120,150,200]) with ordinality r(win,n)
 cross join lateral (select n-1 as rank_) r2
 cross join (values (-1,null),(0,5),(1,6),(2,3),(3,4),(4,0),(5,2),(6,1)) as companions(pet,expected)
 cross join lateral (
  select jsonb_build_object('wins',win) as face,
  jsonb_build_object('secret','never show','beacons',5,'familiar',pet,'road15',jsonb_build_object('tier118',29,'pet',case pet when 4 then 0 when 5 then 2 when 6 then 1 end)) as hero
 ) fixture
 cross join lateral (
  select roads.portrait118(face,hero) as result
 ) x
)
select count(*) as cases,
 count(*) filter (where (result->>'tier118')::int is distinct from rank_
   or (result->>'camp15')::int is distinct from (select count(*)-1 from unnest(array[0,1,4,5,10,13,14,17]) n where n<=rank_)
   or (result->>'friend15')::int is distinct from expected or result?'secret') as errors
from checks
union all
select count(*),count(*) filter(where (result->>'friend15')::int is distinct from expected)
from (values (5,6,null),(6,6,1),(11,4,null),(12,4,0),(19,5,null),(20,5,2)) a(win,pet,expected)
cross join lateral (select jsonb_build_object('wins',win) as face,jsonb_build_object('beacons',5,'familiar',pet) as hero) fixture
cross join lateral (select roads.portrait118(face,hero) as result) x 
union all
select count(*),count(*) filter(where (result->>'tier118')::int is distinct from expected)
from (values (0,0,0),(1,0,0),(2,0,0),(3,1,1),(4,3,3),(5,5,5),(5,6,5)) a(race,win,expected)
cross join lateral (select roads.portrait118(jsonb_build_object('wins',win,'race',race),'{}') as result) x;
