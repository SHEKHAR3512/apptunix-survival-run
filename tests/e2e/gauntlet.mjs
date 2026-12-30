// Boss gauntlet for one character: Tushar -> Layoff -> HQ -> AI (3 phases) -> flag -> Victory.
// Teleports only skip walking; every hit goes through the real collision code.
import { launch, sleep } from './harness.mjs';
const CHAR = process.env.CHAR || 'shekhar';
const b = await launch(); const G = `__game.scene.getScene('Game')`;
const results = {}; let ok = true;
const where = () => b.eval(`(()=>{const a=__game.scene.getScenes(true).map(s=>s.sys.settings.key);const g=__game.scene.getScene('Game');return a.join('+')+(g.player?' x='+Math.round(g.player.x):'')})()`);
const check = (name, cond) => { results[name] = !!cond; if (!cond) ok = false; console.log(cond ? 'PASS' : 'FAIL', name); };
const tp = (x, y) => b.eval(`(()=>{const p=${G}.player;p.setPosition(${x},${y});p.body.reset(${x},${y});})()`);
const state = () => b.eval(`(()=>{const g=${G};const bo=g.boss;return {boss:bo?bo.fsm.state:null,hp:bo?bo.hp:null,x:bo?bo.x:0,y:bo?bo.y:0,top:bo?bo.body.top:0,ph:bo&&bo.phase?bo.phase:0,blocking:g.dialogue.isBlocking,arena:g.arena?g.arena.id:null}})()`);
const shield = () => b.eval(`(()=>{const g=${G};g.player.invulnerableUntil=g.gameTime+3000;})()`);
async function enter(col) {
  await tp(col * 32, 600); await sleep(250);
  await b.down('ArrowRight'); await sleep(700); await b.up('ArrowRight');
  for (let i = 0; i < 40; i++) { await sleep(250); const s = await state(); if (s.blocking) await b.press('Enter'); else if (s.boss && s.boss !== 'INTRO') return s; }
  return state();
}
async function fight(kind, maxSec) {
  const t0 = Date.now(); const seen = new Set(); let interrupted = false; let abilityUsed = false;
  while (Date.now() - t0 < maxSec * 1000) {
    await shield();
    const s = await state();
    if (!s.boss) break;
    if (s.blocking) { await b.press('Enter'); continue; }
    seen.add(s.boss + (s.ph ? '@' + s.ph : ''));
    if (s.boss === 'DEFEATED') break;
    if (CHAR === 'shekhar' && s.boss === 'WARNING' && !interrupted) {
      await b.press('Shift'); await sleep(50);
      interrupted = (await b.eval(`${G}.boss.fsm.state`)) === 'VULNERABLE'; console.log('  debug interrupt ->', interrupted);
    }
    if (CHAR === 'mohit' && !abilityUsed && s.boss === 'ATTACK') { await b.press('Shift'); abilityUsed = await b.eval(`${G}.player.ability.isActive(${G}.gameTime)`); console.log('  coffee rush active ->', abilityUsed); }
    if (s.boss === 'VULNERABLE') {
      if (kind === 'ai') await tp(s.x - 6, s.y + 26); else await tp(s.x, s.top - 90);
      await sleep(650);
      const hp = await b.eval(`${G}.boss?${G}.boss.hp:0`);
      if (hp < s.hp) console.log(`  ${kind} hit -> hp ${hp}`);
    } else await sleep(120);
  }
  console.log(`  ${kind} states: ${[...seen].join(', ')}`);
  return { seen, interrupted, abilityUsed };
}
try {
  await b.goto((process.env.URL || 'http://localhost:5173/')); await sleep(2500);
  // Main menu -> CHARACTER SELECT (3rd item) -> pick -> start
  await b.press('ArrowDown'); await b.press('ArrowDown'); await b.press('Enter'); await sleep(700);
  if (CHAR === 'mohit') await b.press('ArrowRight');
  await b.press('Enter'); await sleep(1500);
  // test-only shield so the bot (which doesn't dodge) isn't killed between fights; logs every life lost
  await b.eval(`(()=>{window.__lifeLog=[];const scn=__game.scene;setInterval(()=>{const g=scn.getScene('Game');if(g&&g.player&&g.sys.isActive())g.player.invulnerableUntil=g.gameTime+1000;},100);})()`);
  check('selected character loaded', (await b.eval(`${G}.player.charId`)) === CHAR);

  let s = await enter(263.5); check('tushar arena locks + intro', s.arena === 'tushar');
  let f = await fight('tushar', 120);
  check('tushar defeated', f.seen.has('DEFEATED') || (await b.eval(`${G}.boss===null||${G}.boss.fsm.state==='DEFEATED'`)));
  if (CHAR === 'shekhar') check('debug mode interrupts boss attack', f.interrupted);
  if (CHAR === 'mohit') check('coffee rush activates in boss fight', f.abilityUsed);
  await sleep(2500);
  check('tushar arena unlocked after defeat', await b.eval(`${G}.arena===null && ${G}.walls.getLength()===0`));
  await b.shot(`${CHAR}_after_tushar`);

  s = await enter(324.5); check('layoff arena locks + intro', s.arena === 'layoff');
  f = await fight('layoff', 150);
  check('layoff defeated', f.seen.has('DEFEATED'));
  await sleep(7000);
  console.log('  where:', await where());
  check('transition to AI HQ after layoff', (await b.eval(`${G}.zone.stage`)) === 'ai-headquarters' && (await b.eval(`${G}.player.x`)) > 364 * 32);
  await b.shot(`${CHAR}_hq_arrival`);

  s = await enter(407.5); check('ai arena locks + intro', s.arena === 'ai');
  await b.shot(`${CHAR}_ai_fight`);
  f = await fight('ai', 300);
  check('ai phase 1 seen', [...f.seen].some(x => x.endsWith('@1')));
  check('ai phase 2 seen', [...f.seen].some(x => x.endsWith('@2')));
  check('ai phase 3 seen', [...f.seen].some(x => x.endsWith('@3')));
  check('ai defeated', f.seen.has('DEFEATED@3'));
  for (let i = 0; i < 20; i++) { await sleep(300); if (await b.eval(`${G}.dialogue.isBlocking`)) await b.press('Enter'); }
  await sleep(1500);
  check('ai arena unlocked', await b.eval(`${G}.arena===null`));
  await b.shot(`${CHAR}_ai_defeated`);
  // walk into the flag with real input
  await tp(450 * 32, 600); await sleep(300);
  await b.down('ArrowRight'); await sleep(1600); await b.up('ArrowRight');
  await sleep(4500);
  const scenes = await b.eval(`__game.scene.getScenes(true).map(s=>s.sys.settings.key)`);
  check('victory scene reached', scenes.includes('Victory'));
  await sleep(1500); await b.shot(`${CHAR}_victory`);
} catch (e) { ok = false; console.log('ERROR', e.message); }
finally {
  const errs = b.logs.filter(l => !l.startsWith('WARNING'));
  check('no console errors/exceptions', errs.length === 0);
  if (b.logs.length) console.log('LOGS', b.logs);
  b.close();
  console.log(ok ? `GAUNTLET ${CHAR}: ALL PASS` : `GAUNTLET ${CHAR}: FAILURES`);
  process.exit(ok ? 0 : 1);
}
