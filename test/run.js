// Replays a scripted solution for every chamber headlessly and asserts it completes with zero deaths.
// Every move, shot and interaction must succeed, so a typo in a map fails loudly here.
// Run: node test/run.js
const vm = require('vm');
const fs = require('fs');
const path = require('path');

const ctx = vm.createContext({ console });
for (const f of ['core', 'world', 'portals', 'movement', 'devices', 'lasers', 'platforms', 'levels']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
}
const PX = vm.runInContext('PX', ctx);

// Tokens: U R D L move (R4 = four times), u r d l turn in place, Q E shoot, * interact,
// w30 wait 30 ticks, functions wait until they return true.
const plat = (w, n) => w.ents.filter(e => e.type === 'platform')[n];
const exitOpen = w => w.ents.find(e => e.type === 'exit').open;

const SOLUTIONS = {
  '01': 'D5 R8 U4 R4 D5 R',
  '02': 'E l Q L L L D D L L L D',
  '03': 'D r E D D L Q L4 u * R6 u * R D D',
  '04': 'R R D * L L D D * U r E D * D D Q * R5 D',
  '05': 'R R R u Q D D L4 E R4 D U R',
  '06': 'R R R D * U U R R R * D R8 D4 R',
  '07': 'D D R7 U R D D R D l * D D D',
  '08': ['R R R D D r E L4 Q', w => plat(w, 0).idx === 3 && plat(w, 0).timer > 12, 'L',
         w => plat(w, 0).idx === 6, 'U R8'],
  '09': 'R7 * L7 D D * L D R9 D E U l Q L10 R R R U R',
  '10': ['U Q D L L E U U R',
         // flight reaches the laser ~48 ticks after stepping onto the pad: launch so it is off then
         w => { const e = w.ents.find(e => e.type === 'emitter'); const t = (w.tick + 48) % 120; return t >= 60 && t < 100; },
         'R'],
  '11': ['D6 E U U r * U U L Q * D D D D R R R',
         w => plat(w, 0).idx === 5 && plat(w, 1).idx === 0 && plat(w, 1).timer > 12, 'R',
         w => plat(w, 1).idx === 9, 'R U U R R R', exitOpen, 'R'],
  '12': ['L D6 E U U l Q L U r * D D R R U U Q D D L L E R R U U *',
         w => plat(w, 0).idx === 3, 'U D D D R R'],
};

function expand(plan) {
  const out = [];
  for (const part of [].concat(plan)) {
    if (typeof part === 'function') { out.push(part); continue; }
    for (const tok of part.trim().split(/\s+/)) {
      if (tok[0] === 'w') { let n = +tok.slice(1); out.push(() => --n <= 0); continue; }
      const m = tok.match(/^([URDLurdlQE*])(\d*)$/);
      if (!m) throw new Error('bad token ' + tok);
      for (let i = 0; i < (+m[2] || 1); i++) out.push(m[1]);
    }
  }
  return out;
}

function act(w, a) {
  const d = 'URDL'.indexOf(a.toUpperCase());
  if ('URDL'.includes(a)) return w.tryMove(d);
  if ('urdl'.includes(a)) return w.face(d);
  if (a === 'Q') return w.shoot('blue');
  if (a === 'E') return w.shoot('orange');
  return w.interact();
}

let failed = 0;
for (const level of PX.LEVELS) {
  const label = level.id + ' ' + level.name;
  try {
    const w = new PX.World(level);
    const steps = expand(SOLUTIONS[level.id]);
    let i = 0;
    for (let t = 0; t < 20000 && !w.done; t++) {
      if (w.deaths) break;
      if (i < steps.length && w.idle()) {
        const s = steps[i];
        if (typeof s === 'function') { if (s(w)) i++; }
        else if (act(w, s)) i++;
        else throw new Error(`step ${i} '${s}' failed at player ${w.player.x},${w.player.y} facing ${w.player.dir}`);
      }
      w.update();
    }
    if (w.deaths) throw new Error(`player died near ${w.player.x},${w.player.y} at step ${i}`);
    if (!w.done) throw new Error(`not completed; ${steps.length - i} steps left, player ${w.player.x},${w.player.y}`);
    console.log(`ok   ${label}  (${(w.time / 60).toFixed(1)}s)`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${label}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
