// Package the identical rules as a module. No dynamic code or client-provided JS.
const fs=require('node:fs')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const game=read('../../game.html').split('<script>')[1].split('</script>')[0]
const rules=game.slice(0,game.indexOf('// Optional device session'))
const init=game.slice(game.lastIndexOf('loadResidents();init66();'),game.lastIndexOf('render();setInterval(tick'))
if(!rules.endsWith('let syncSquare67\n')||!init.startsWith('loadResidents();'))throw Error('Game layout changed')
// Shared data must be independent of the player, language, clock and RNG.
// Hoist only literal translation tables with the exact splitting loop below.
// Keep assigning into a new D at its original point, including any overrides.
const shared=['let kyivClock114']
const local=rules.replace(/^let kyivClock114$/m,'').replace(
 /^for\(const (\w+) of ([\x60][^\x60]+[\x60](?:\.trim\(\))?\.split\('\\n'\))\)\{\s*const \[(\w+),\.\.\.(\w+)\]=\1\.split\('\|'\);D\[\3\]=\4\s*\}/gm,
 (whole,row,rows)=>{
  if(rows.includes('$'+'{'))return whole
  const id='dictionary143_'+shared.length
  shared.push('const '+id+'=Object.freeze(Object.fromEntries('+rows+
   ".map(line=>{const [k,...v]=line.split('|');return [k,Object.freeze(v)]})))")
  return 'Object.assign(D,'+id+')'
 })
if(shared.length<10||!rules.includes('\nlet kyivClock114\n'))throw Error('Check shared dictionary and date boundaries')
const source=shared.join('\n')+'\n'+read('head.js.txt')+local+init+'\n'+read('tail.js.txt')
if(require.main===module)process.stdout.write(source)
else module.exports=source
