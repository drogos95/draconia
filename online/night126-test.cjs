// Run the emitted SQL in one transaction. All objects and identities are temporary.
const fs=require('node:fs')
const local=sql=>sql.replaceAll('roads.','pg_temp.').replaceAll('public.roads_night126','pg_temp.roads_night126').replaceAll('public.roads_paper122','pg_temp.roads_paper122')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
console.log('begin;')
for(const table of ['player','campaign','account_hero','citizen','household','silence','venue'])
 console.log('create temp table '+table+' as select * from roads.'+table+' with no data;')
console.log(`alter table pg_temp.player add primary key(pid);
create function pg_temp.tick122() returns int language sql stable as $$ select 20001 $$;
create function pg_temp.paper122(text,jsonb) returns jsonb language sql as $$ select '{"rows":[]}'::jsonb $$;`)
console.log(local(read('033_night126.sql')))
console.log(local(read('night126-test.sql')))
console.log("select 'PASS' as night126; rollback;")
