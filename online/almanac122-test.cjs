// Isolated fixture for both the old and new atlas APIs.
const fs=require('node:fs'),read=n=>fs.readFileSync(__dirname+'/'+n,'utf8')
console.log('begin;')
for(const name of 'player account_hero campaign silence speech'.split(' ')) console.log('create temp table '+name+' as select * from roads.'+name+' with no data;')
console.log(`alter table pg_temp.player add primary key(pid);
alter table pg_temp.speech alter column id set not null, alter column id add generated always as identity,alter column posted set default now();
create temp table noted120(pid integer,feat text,primary key(pid,feat));
create function pg_temp.today() returns date language sql stable as $$ select (now() at time zone 'Europe/Kyiv')::date $$;`)
const tmp=s=>s.replaceAll('roads.','pg_temp.').replaceAll('public.roads_', 'pg_temp.roads_')
console.log(tmp(read('026_profiles118.sql').split('-- Retain caller')[0]))
console.log(tmp(read('028_realms121.sql').split('-- Maxing out')[0]))
console.log(tmp(read('029_almanac122.sql')))
console.log(read('almanac122-test.sql'))
console.log("select 'PASS' as almanac122; rollback;")
