// node online/legends120-test.cjs emits a self-contained transaction to test
// the migration in private temporary tables. No live rows or sequences are used.
const fs=require('node:fs')
const source=fs.readFileSync(__dirname+'/027_legends120.sql','utf8')
const tables='player campaign account_hero speech flag13 silence legend deed saga raid113 support115'.split(' ')
console.log('begin;')
for(const t of tables){
 console.log('create temp table '+t+' as select * from roads.'+t+' with no data;')
}
console.log(`alter table pg_temp.player add primary key(pid);
alter table pg_temp.speech drop column if exists event120;
alter table pg_temp.speech alter column id set not null, alter column posted set default now();
alter table pg_temp.speech alter column id add generated always as identity;
alter table pg_temp.speech add check(length(body) between 1 and 240);
alter table pg_temp.silence add primary key(viewer,author);
alter table pg_temp.flag13 add primary key(msg,reporter);
`)
console.log(source.replaceAll('roads.','pg_temp.'))
console.log(fs.readFileSync(__dirname+'/legends120-test.sql','utf8'))
console.log('rollback;')
