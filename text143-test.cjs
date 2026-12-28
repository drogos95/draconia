// node text143-test.cjs — uses the same offline DOM fixture as test.cjs.
const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const script=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
function checkText(){
 Object.assign(s,{sex70:1,k:1,r:1,c:2,road15:newHome127()})
 L.value=1
 assert.match(t('event'),/знайшла/)
 assert.match(t('shrine'),/знайшла/)
 assert.match(t('escaped'),/відступила/)
 assert.match(rt54('hurt'),/продала/)
 assert.match(rt54('debt'),/виправила/)
 assert.match(letter65(era65(),0),/пішла/)
 assert.match(classHint131(2,1,true),/Шанс критичного удару \d+% · Шкода \+\d+/)
 s.sex70=0
 assert.match(t('event'),/знайшов/)
 assert.match(t('escaped'),/відступив/)
 assert.match(rt54('hurt'),/продав/)
 assert.match(letter65(era65(),0),/пішов/)
 remember15(11,'mercy')
 Object.assign(s.road15,{chapter:6,guard:true,mercy:false})
 assert.doesNotMatch(recall15(11),/біля мосту/)
 s.road15.mercy=true
 assert.match(recall15(11),/біля мосту/)
 Object.assign(s,{k:200,l:15,sex70:1})
 const first=[],headings=[]
 for(let lang=0;lang<5;lang++){
  L.value=lang
  const bad=[/[іїєґ]/i,/[ыэъё]/i,/[а-яіїєґ]/i,/[а-яіїєґ]/i,/[а-яіїєґ]/i][lang]
  const check=text=>{
   assert.equal(typeof text,'string')
   assert(text.trim()&&!bad.test(text)&&!/undefined|\[object /.test(text),text)
  }
  for(let n=0;n<15;n++){
   const row=chapter143(n)
   assert.equal(row.length,6)
   row.forEach(check)
  }
  for(let i=0;i<12;i++){
   check(beast172(i))
   check(echo16(i))
   const riddle=legends143[lang][i]
   assert.equal(riddle.length,5)
   riddle.forEach(check)
  }
  for(let i=0;i<6;i++)rumor143(i).forEach(check)
  first.push(chapter143(0)[0])
  assert.equal(chapter143(15),undefined)
  for(let z=0;z<5;z++){
   check(hallName121(z))
   check(service121(z)[1])
  }
  for(const [race,motif] of [[0],[1],[2],[3],[4],[5],[1,9],[0,18]]){
   for(let tier=0;tier<30;tier++)check(residence118(race,tier,stage118(tier),tier,motif))
  }
  for(const sex of [0,1]){
   s.sex70=sex
   const list=skyRows143()
   assert.equal((list.match(/<small>/g)||[]).length,9)
   for(const [wins] of sky122){
    const name=heroTitle122(wins,sex)
    check(name)
    assert(list.includes(name))
   }
   check(list)
  }
  headings.push(heroTitle122(250,1))
 }
 assert.equal(new Set(first).size,5)
 assert.equal(new Set(headings).size,5)
}
new Function('require',stub+'\n'+script+'\n;('+checkText.toString()+')()')(require)
console.log('PASS localized story, hero and resident text, city services, homes and ascension')
