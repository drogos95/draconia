// node online/society127-test.cjs generates a single isolated transaction.
const fs=require('node:fs')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const temp=q=>q.replaceAll('roads.','pg_temp.').replaceAll('public.roads_society127','pg_temp.roads_society127')
console.log('begin;')
for(const t of ['player','account_hero','campaign','citizen','act13','promise'])
 console.log('create temp table '+t+' as select * from roads.'+t+' with no data;')
console.log(`alter table pg_temp.player add primary key(pid);
alter table pg_temp.campaign add primary key(pid);
insert into pg_temp.player(pid,uid) select i,gen_random_uuid() from generate_series(1,9)i;
insert into pg_temp.account_hero(pid,source) select pid,case when pid=7 then 'device' else 'campaign' end from pg_temp.player;
insert into pg_temp.citizen(pid,mate) select pid,case pid when 1 then 2 when 2 then 1 when 3 then 4 when 4 then 3 end from pg_temp.player;
insert into pg_temp.campaign(pid,rev,frame) select pid,1,
 jsonb_build_object('state',jsonb_build_object('g',520,'b',40,'smith',4,'wedding',case when pid=1 then '{"id":0,"stage":2}'::jsonb end))
 from pg_temp.player where pid<8;
insert into pg_temp.campaign(pid,rev,frame) values(9,4,'{"retired176":true}');
update pg_temp.citizen set mate=17-pid where pid in(8,9);
update pg_temp.account_hero set rev=4,source='device' where pid in(8,9);
create temp table legacy127(pid int primary key,version bigint,original jsonb);
insert into pg_temp.legacy127 select pid,4,'{"wedding":{"id":0,"stage":2}}'::jsonb
 from pg_temp.player where pid in(8,9);`)
console.log(temp(read('036_society127.sql')))
console.log(temp(read('society127-test.sql')))
console.log("select 'PASS' as society127; rollback;")
