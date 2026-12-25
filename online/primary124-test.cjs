// Emit a single rollback-only upgrade test. The old 031 fixture stays independent.
const fs=require('node:fs')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const local=sql=>sql.replaceAll('roads.','pg_temp.')
const profiles=read('026_profiles118.sql').split('-- Retain caller')[0]
const previous=read('031_races123.sql')
const upgrade=read('032_primary124.sql')
const parts=read('primary124-test.sql').split('-- APPLY 032 HERE')
if(parts.length!==2||!profiles.includes('roads.portrait118(')||!previous.includes('roads.discuss(')||!upgrade.includes('roads.card118('))throw Error('Check the 031 to 032 fixture')
console.log('begin;')
for(const name of ['player','account_hero','campaign','speech','silence','flag13'])
 console.log('create temp table '+name+' as select * from roads.'+name+' with no data;')
console.log(`alter table pg_temp.player add primary key(pid);
alter table pg_temp.speech alter column id set not null, alter column id add generated always as identity, alter column posted set default now();
alter table pg_temp.silence add primary key(viewer,author);
alter table pg_temp.flag13 add primary key(msg,reporter);`)
for(const sql of [profiles,previous,parts[0],upgrade,parts[1]])console.log(local(sql))
console.log("select 'PASS' as primary124; rollback;")
