// node online/realms121-test.cjs prints one isolated SQL transaction.
// Clone column types only. Do not read live rows or advance production sequences.
const fs=require('node:fs')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const source=read('028_realms121.sql')
console.log('begin;')
for(const t of ['player','campaign','account_hero','speech']){
 console.log('create temp table '+t+' as select * from roads.'+t+' with no data;')
}
console.log(`alter table pg_temp.player add primary key(pid);
create function pg_temp.today() returns date language sql stable as $date$
 select (now() at time zone 'Europe/Kyiv')::date
$date$;`)
console.log(source.replaceAll('roads.','pg_temp.').replaceAll('public.roads_realms121','pg_temp.roads_realms121'))
console.log(read('realms121-test.sql'))
console.log('rollback;')
