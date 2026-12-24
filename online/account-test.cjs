const {PGlite}=require('@electric-sql/pglite'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
const db=new PGlite()
await db.exec(`create schema roads; create schema auth; create role anon; create role authenticated;
create function auth.uid() returns int language sql as 'select 1';
create table roads.player(pid int primary key,uid int,name text,zone int,seen timestamptz,guise jsonb);
insert into roads.player values(1,1,'Test',0,now(),null);`)
const read=f=>fs.readFileSync('online/'+f,'utf8')
await db.exec(read('004_chat.sql'));await db.exec(read('006_rank_portraits.sql'))
const g=read('008_guard.sql')
await db.exec("do $$ declare chat text:=pg_get_functiondef('roads.discuss(text,jsonb)'::regprocedure);begin "+g.slice(g.indexOf(' chat:=replace(chat'),g.indexOf('end $patch$;'))+"end $$;")
await db.exec(`create table roads.campaign(pid int primary key,rev bigint,frame jsonb,changed timestamptz);create table roads.checkpoint(pid int);
create function public.roads_social(op text,arg jsonb) returns jsonb language plpgsql security definer set search_path='' as $$declare peer int:=1;begin return coalesce((select guise from roads.player where pid=peer),'{}'::jsonb);end$$;`)
await db.exec(read('017_account_hero.sql'))
await db.exec('create table roads.legend(armor smallint check(armor between 0 and 5),weapon smallint check(weapon between 0 and 5))')
await db.exec(read('018_gear.sql'))
await db.exec('insert into roads.legend values(6,7)')
await assert.rejects(db.exec('insert into roads.legend values(7,8)'))
async function account(op,arg={}){return (await db.query('select public.roads_hero176($1,$2) as data',[op,JSON.stringify(arg)])).rows[0].data}
const state={sex70:1,r:4,c:1,k:3,l:12,g:2217,a:1,lookw:1}
assert.equal((await account('open')).source,null)
assert.equal((await account('choose',{confirm:'keep-device-1',campaignRev:0,source:'device',state})).rev,1)
assert((await account('choose',{confirm:'keep-campaign-1',campaignRev:0,source:'campaign',state})).conflict)
assert.deepEqual((await account('open')).state,state)
await db.exec("select roads.discuss('post','{\"room\":\"world\",\"body\":\"test\"}')")
for(let sex=0;sex<2;sex++)for(let race=0;race<6;race++)for(let job=0;job<3;job++){
const {rev}=await account('open')
const arg={rev,state:{...state,a:6,w:7,looka:4,lookw:5,r:race,sex70:sex,c:job}}
assert.equal((await account('sync',arg)).rev,rev+1)
assert((await account('sync',arg)).conflict)
const n=(await db.query("select roads.discuss('page','{\"room\":\"world\"}') as data,public.roads_social('view','{}') as profile")).rows[0]
assert.deepEqual([n.data[0].armor,n.data[0].weapon,n.profile.armor,n.profile.weapon],[6,7,6,7])
assert.deepEqual([n.data[0].sex,n.data[0].race,n.data[0].profession,n.profile.sex,n.profile.race],[sex,race,job,sex,race])}
await db.exec("update roads.player set uid=2;insert into roads.player values(2,1,'Second',0,now(),null);insert into roads.campaign values(2,8,'{}',now())")
assert((await account('choose',{confirm:'keep-campaign-2',campaignRev:7,source:'campaign',state})).conflict)
assert.equal((await account('choose',{confirm:'keep-campaign-2',campaignRev:8,source:'campaign',state})).source,'campaign')
assert((await account('sync',{rev:1,state})).conflict)
await db.exec("update roads.player set uid=3 where pid=2;insert into roads.player values(3,1,'Test3',0,now(),null);insert into roads.campaign values(3,1,'{}',now())")
await assert.rejects(account("choose",{source:"device",state,campaignRev:1}),/confirmation_required/)
await account("choose",{source:"device",state,campaignRev:1,confirm:"keep-device-3"})
assert.deepEqual((await db.query("select frame from roads.campaign where pid=3")).rows[0].frame,{retired176:true})
await assert.rejects(db.exec("update roads.campaign set frame='{}' where pid=3"),/account_hero_selected/)
console.log('PASS choice, conflicts, confirmed deletion, all 36 profiles and public chat')
await db.close()
})().catch(e=>{console.error(e.message,e.where);process.exit(1)})
