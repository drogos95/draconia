// Run with node playthrough122.cjs. Offline, in memory, no player saves.
// Add --exams to save XP for the largest available combined mentor trial.
// Drive the shipped action handlers with the test.cjs DOM stub. Page navigation
// is direct, identity is confirmed at each birth and animations are skipped, and actions take no clock time.
// When out of turns, advance to the next refill and let the game credit it.
const fs = require('node:fs')
const read = file => fs.readFileSync(__dirname + '/' + file, 'utf8')
const source = read('game.html').split('<script>')[1].split('</script>')[0]
const stub = JSON.parse(read('test.cjs').split('\n').find(line => line.startsWith('const stub=')).slice('const stub='.length))

process.env.TZ = 'UTC'
let now = Date.UTC(2026, 11, 24, 0, 30)
class Clock extends Date {
  static now() { return now }
}
let seed = 1783
const rolls = Object.create(Math)
rolls.random = () => (seed = seed * 16807 % 2147483647) / 2147483647
const run = new Function('require', 'Math', 'Date', 'advance', 'useExams', stub + '\nE.prototype.showModal=function(){this.open=true};E.prototype.close=function(){this.open=false};\n' + source + '\n;(' + playthrough.toString() + ')()')
run(require, rolls, Clock, deadline => { now = deadline }, process.argv.includes('--exams'))

function playthrough() {
  motion = false
  L.value = 1
  render()
  function acceptIdentity(){
    const box=$('create70')
    assert(box.open && freeRace())
    const walk=n=>n.children.flatMap(elem=>[elem,...walk(elem)])
    const keep=[s.k,s.l,s.g,s.b,s.r,s.c,s.turns,s.property]
    walk(box).find(b=>b.className==='on'&&b.onclick).onclick()
    assert(!box.open&&!freeRace())
    assert.deepEqual([s.k,s.l,s.g,s.b,s.r,s.c,s.turns,s.property],keep)
  }
  acceptIdentity()
  const start = Date.now()
  const count = { turns: 0, refills: 0, forest: 0, duels: 0, rests: 0, purchases: 0, strikes: 0 }
  const report = label => console.log(label, JSON.stringify({
    level: s.l, dragons: s.k, rank: heroTitle122(), beacons: s.beacons,
    gold: s.g, equipment: [s.w, s.a], ...count, simulatedHours: (Date.now() - start) / 3600000
  }))
  function find(id, node = actions) {
    if (node.dataset?.id === id) return node
    for (const child of node.children || []) {
      const match = find(id, child)
      if (match) return match
    }
  }
  function tap(id) {
    const button = find(id)
    assert(button?.onclick && !button.disabled && !button.hidden,
      'Unavailable ' + id + ' on ' + s.place + ', level ' + s.l + ', dragons ' + s.k)
    const turns = s.turns
    button.onclick()
    count.turns += turns - s.turns
  }
  function ensureTurn() {
    if (s.turns) return
    advance(s.turnAt164 + turnPeriod164)
    render()
    assert.equal(s.turns, turnBatch164)
    count.refills++
  }
  function travel(to) {
    if (!s.tickets && !freeRoad78()) ensureTurn()
    openPage('travel')
    actions.children[0].children[0].children[to].onclick()
    tap('depart')
    assert.equal(s.zone, to)
  }
  function rest() {
    if (s.h === max() && s.m === 3) return
    if(!find('royal')) openPage('tavern')
    tap('royal')
    count.rests++
  }
  function gear(limit) {
    openPage('market')
    const tier = Math.min(limit, allowedTier())
    const buySet=actions.children.find(b=>b.dataset?.id?.startsWith('outfit130_'+tier+'_'))
    if(buySet){
      const price=setCost130(tier),gold=s.g
      tap(buySet.dataset.id)
      assert.deepEqual([s.w,s.a,s.g],[tier,tier,gold-price])
      count.purchases++
      return
    }
    for (const [key, action] of [['w', 'shop'], ['a', 'armor']]) {
      while (s[key] < tier) {
        const old = s[key]
        tap(action)
        assert.equal(s[key], old + 1)
        count.purchases++
      }
    }
  }
  function fight() {
    const first = count.strikes
    while (s.e) {
      if (s.e.b && danger() && find('cover78')) tap('cover78')
      if (s.e.b && s.h <= max() * 0.65 && s.p && !find('potion')?.disabled) tap('potion')
      if (s.e.crown78 && s.e.lastMagic && s.m) tap('attack')
      else if (artReady()) tap('art' + s.c)
      else if (s.m && (s.e.style78 !== 0 || s.e.struck)) tap('fire')
      else tap('attack')
      count.strikes++
      assert(!s.dead && count.strikes - first <= 60, 'Combat failed at dragon ' + (s.k + 1))
    }
    return count.strikes - first
  }
  function claim() {
    const before = s.beacons
    openPage('tasks')
    tap('claimLight')
    assert.equal(s.beacons, before + 1)
  }
  function beacons() {
    if (s.litReady) claim()
    if (s.beacons === 1 && s.l >= 2) {
      travel(1)
      openPage('forge')
      tap('work')
      claim()
      travel(2)
      ensureTurn()
      openPage('wild')
      tap('hunt')
      claim()
      openPage('crew')
      tap('pet1')
      travel(0)
    }
    if (s.beacons === 3 && s.l >= 10) {
      travel(3)
      for (let attempt = 0; !s.litReady; attempt++) {
        assert(attempt < 10, 'Northern beacon not progressing')
        ensureTurn()
        rest()
        openPage('wild')
        tap('dungeon')
        fight()
      }
      claim()
      travel(0)
    }
  }
  function levelUp() {
    for (let step = 0; s.l < 15; step++) {
      assert(step < 250, 'Level progression stalled')
      if (pendingTalent()) {
        openPage('hero')
        tap('talent' + optionsAt(s.c, s.talentPaths[s.c])[0])
      }
      if (!s.k) beacons()
      if (s.q >= 5) {
        openPage('tasks')
        tap(chapterReady() ? 'claimLight' : 'quest')
      }
      const levels = useExams ? Math.min(15 - s.l, 4, 1 + Math.floor(s.k / 50)) : 1
      const canTrain = () => ready() && (levels === 1 || exam113().count === levels)
      if (!canTrain()) ensureTurn()
      rest()
      if (canTrain()) {
        const level = s.l
        openPage('yard')
        tap(levels === 1 ? 'duel' : 'exam113_' + levels)
        count.duels++
        fight()
        assert.equal(s.l, level + levels)
      } else {
        openPage('wild')
        tap('forest')
        count.forest++
        fight()
      }
    }
  }

  assert.deepEqual([s.l, s.k, s.r, s.c, s.g, s.turns], [1, 0, 0, 0, 300, 15])
  for (let wins = 0; wins <= 1000; wins++) {
    assert.deepEqual([s.l, s.k], [1, wins])
    if (wins) {
      openPage('hero')
      tap('gift783') // Forest XP
    }
    gear(1)
    levelUp()
    assert.equal(s.l, 15)
    if (!wins) report('First level cap')
    gear(7)
    if (wins === 1000) break

    travel(4)
    ensureTurn()
    rest()
    openPage('wild')
    tap('charm78')
    tap('dragon')
    assert(s.e?.b)
    const dragonHP = s.e.h
    const strikes = fight()
    acceptIdentity()
    assert.deepEqual([s.l, s.k, s.beacons], [1, wins + 1, 5])
    if ([1, 50, 100, 150, 200,...sky122.map(r=>r[0])].includes(s.k)) report('Dragon ' + s.k + ' (' + dragonHP + ' HP, ' + strikes + ' strikes)')
    if(sky122.some(row=>s.k===row[0])){
      const target=sky122.find(row=>row[0]===s.k)
      assert.equal(heroTitle122(),skyName122(target))
      assert(rewards75(s.k).includes(heroTitle122()))
      assert.equal(homeTier118()<=29,true)
    }
    if (s.k === 200) {
      assert.equal(s.place, 'tasks')
      assert.equal(rankIndex(), 29)
      assert(find('continue78'))
    }
  }
  openPage('hero')
  assert.deepEqual([s.l, s.k, rankIndex(), s.w, s.a, s.beacons], [15, 1000, 29, 7, 7, 5])
  assert.equal(count.duels, useExams ? 50 * 14 + 50 * 7 + 50 * 5 + 851 * 4 : 1001 * 14)
  assert.equal(count.turns + s.turns, 15 + count.refills * turnBatch164)
  report('PASS level 15, highest rank, full equipment')
}
