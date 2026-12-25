// Print one isolated transaction. Only table definitions come from roads.
const fs=require('node:fs')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const local=sql=>sql.replaceAll('roads.','pg_temp.')
const start=read('026_profiles118.sql').split('-- Retain caller')[0]
const previousCard=read('029_almanac122.sql').split('-- Fixed editorial')[0]
const legends=read('027_legends120.sql')
const previousChat=legends.slice(legends.indexOf('CREATE OR REPLACE FUNCTION roads.discuss'))
const upgrade=read('031_races123.sql')
if(!start.includes('roads.portrait118(')||!previousCard.includes('roads.card118(')||!previousChat.startsWith('CREATE OR REPLACE FUNCTION roads.discuss'))throw Error('Check profile and chat fixtures')
console.log('begin;')
for(const name of ['player','account_hero','campaign','speech','silence','flag13'])
 console.log('create temp table '+name+' as select * from roads.'+name+' with no data;')
console.log(`alter table pg_temp.player add primary key(pid);
alter table pg_temp.speech alter column id set not null, alter column id add generated always as identity, alter column posted set default now();
alter table pg_temp.silence add primary key(viewer,author);
alter table pg_temp.flag13 add primary key(msg,reporter);`)
for(const sql of [start,previousChat,previousCard,upgrade])console.log(local(sql))
console.log(read('races123-test.sql'))
console.log("select 'PASS' as races123; rollback;")
