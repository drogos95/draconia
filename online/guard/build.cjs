// Package the identical rules as a module. No dynamic code or client-provided JS.
const fs=require('node:fs')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const game=read('../../game.html').split('<script>')[1].split('</script>')[0]
const rules=game.slice(0,game.indexOf('// Optional device session'))
const init=game.slice(game.lastIndexOf('loadResidents();init66();'),game.lastIndexOf('render();setInterval(tick'))
if(!rules.endsWith('let syncSquare67\n')||!init.startsWith('loadResidents();'))throw Error('Game layout changed')
const source=read('head.js.txt')+rules+init+'\n'+read('tail.js.txt')
if(require.main===module)process.stdout.write(source)
else module.exports=source
