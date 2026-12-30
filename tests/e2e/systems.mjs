// Core-systems test with real keyboard input.
import { launch, sleep } from './harness.mjs';
const b = await launch(); const G = `__game.scene.getScene('Game')`; const S = `__session`;
let ok = true; const check = (n, c, extra = '') => { if (!c) ok = false; console.log(c ? 'PASS' : 'FAIL', n, extra); };
const tp = (x, y) => b.eval(`(()=>{const p=${G}.player;p.setPosition(${x},${y});p.body.reset(${x},${y});p.body.setVelocity(0,0);})()`);
const scenes = () => b.eval(`__game.scene.getScenes(true).map(s=>s.sys.settings.key).join('+')`);
const v = (e) => b.eval(e);
async function startAs(ch) {
  await b.goto((process.env.URL || 'http://localhost:5173/')); await sleep(2500);
  await b.press('ArrowDown'); await b.press('ArrowDown'); await b.press('Enter'); await sleep(700);
  if (ch === 'mohit') await b.press('ArrowRight');
  await b.press('Enter'); await sleep(1500);
}
try {
  await startAs('shekhar');
  // 1. ? block from below (col 11, row 16) gives a coin
  await v(`${G}.enemies.clear(true,true)`);
  await tp(11 * 32 + 16, 640); await sleep(200);
  await b.down(' '); await sleep(350); await b.up(' '); await sleep(900);
  check('? block hit from below gives salary coin', (await v(`${S}.coins`)) >= 1, `coins=${await v(`${S}.coins`)}`);
  check('block became USED', (await v(`${G}.layer.getTileAt(11,16).index`)) === 4);
  // 2. brick breaks (col 15 row 16 plain brick)
  await tp(15 * 32 + 16, 640); await sleep(200); await b.down(' '); await sleep(350); await b.up(' '); await sleep(700);
  check('plain brick breaks', (await v(`${G}.layer.getTileAt(15,16)`)) === null);
  // 3. stomp: drop onto the paper roll near col 31
  await v(`location.reload()`); await sleep(300); await startAs('shekhar');
  const score0 = await v(`${S}.score`);
  await v(`(()=>{const g=${G};const p=g.player;const e=g.enemies.getChildren().find(e=>e.texture.key==='paper');e.tick=()=>{};e.body.setVelocityX(0);const lx=e.x;p.setPosition(lx,e.body.top-100);p.body.reset(lx,e.body.top-100);})()`);
  await sleep(800);
  console.log('  stomp trace', JSON.stringify(await v(`(()=>{const g=${G};const p=g.player;const e=g.enemies.getChildren().find(e=>e.texture.key==='paper');return {px:p.x,py:p.y,ex:e&&e.x,alive:e&&e.alive,n:g.enemies.getChildren().length}})()`)));
  check('stomp defeats enemy and scores', (await v(`${S}.score`)) > score0, `score=${await v(`${S}.score`)}`);
  check('stomp did not cost a life', (await v(`${S}.lives`)) === 3);
  // 4. side contact with a live roll costs a life + i-frames
  await v(`(()=>{const p=${G}.player;p.invulnerableUntil=0;})()`);
  const r2 = await v(`(()=>{const e=${G}.enemies.getChildren().find(e=>e.texture.key==='paper'&&e.alive);return {x:e.x,y:e.y}})()`);
  await tp(r2.x - 18, 640); await sleep(250);
  check('side contact costs one life', (await v(`${S}.lives`)) === 2, `lives=${await v(`${S}.lives`)}`);
  check('player invulnerable after hit', await v(`${G}.player.isInvulnerable(${G}.gameTime)`));
  await sleep(300);
  check('no second life lost during i-frames', (await v(`${S}.lives`)) === 2);
  // 5. pause freezes gameplay clock
  await b.press('Escape'); await sleep(400);
  const t1 = await v(`${G}.gameTime`); await sleep(800); const t2 = await v(`${G}.gameTime`);
  check('ESC opens pause menu', (await scenes()).includes('Pause'));
  check('gameplay clock frozen while paused', t1 === t2);
  await b.down('ArrowRight'); await sleep(300); await b.up('ArrowRight');
  check('no movement while paused', (await v(`${G}.player.body.velocity.x`)) === 0);
  await b.press('Escape'); await sleep(400);
  check('ESC resumes', !(await scenes()).includes('Pause') && (await v(`${G}.gameTime`)) > t2);
  // 6. checkpoint
  await tp(251 * 32 + 16, 600); await sleep(600);
  check('checkpoint after deadline section activates', (await v(`${S}.checkpoint&&${S}.checkpoint.id`)) === 'cp_deadline');
  // 7. pit death -> lose life -> respawn at checkpoint
  const lives0 = await v(`${S}.lives`);
  await tp(239 * 32, 500); await v(`${G}.platforms.forEach(p=>p.body.enable=false)`); await sleep(3600);
  check('pit costs a life', (await v(`${S}.lives`)) === lives0 - 1, `lives=${await v(`${S}.lives`)}`);
  check('respawn at checkpoint', Math.abs((await v(`${G}.player.x`)) - (251 * 32 + 16)) < 40, `x=${await v(`${G}.player.x`)}`);
  // 8. game over on last life, then retry from checkpoint with 3 lives
  await v(`${S}.lives=1`);
  await tp(239 * 32, 500); await v(`${G}.platforms.forEach(p=>p.body.enable=false)`); await sleep(3800);
  check('game over when lives run out', (await scenes()).includes('GameOver'));
  await b.shot('game_over');
  await b.press('Enter'); await sleep(1500);
  check('retry from checkpoint restores 3 lives', (await scenes()).includes('Game') && (await v(`${S}.lives`)) === 3);
  check('retry spawns at checkpoint', Math.abs((await v(`${G}.player.x`)) - (251 * 32 + 16)) < 40);
  // 9. debug mode: freezes nearby bug, reveals hidden block
  await tp(140 * 32, 640); await sleep(400);
  await b.press('Shift'); await sleep(100);
  const frozen = await v(`${G}.enemies.getChildren().filter(e=>e.texture.key==='bug'&&e.disabled()).length`);
  check('debug mode disables nearby bugs', frozen > 0, `frozen=${frozen}`);
  check('debug mode cooldown running', (await v(`${G}.player.ability.cooldown.remainingMs(${G}.gameTime)`)) > 7000);
  await b.press('Shift'); await sleep(100);
  check('debug mode cannot re-activate during cooldown', (await v(`${G}.player.ability.cooldown.remainingMs(${G}.gameTime)`)) < 7900);
  await v(`${G}.player.starUntil=${G}.gameTime+1e6`); await tp(157 * 32 + 16, 640); await sleep(8200); await tp(157 * 32 + 16, 640); await sleep(400); await b.press('Shift'); await sleep(200);
  check('debug mode reveals hidden block hint', (await v(`${G}.hintImages.filter(i=>i.active).length`)) > 0);
  await v(`(()=>{const g=${G};const p=g.player;window.__miny=9999;window.__st=[];g.events.on('postupdate',()=>{window.__miny=Math.min(window.__miny,p.y);if(window.__st.length<6)window.__st.push(p.pstate+':'+p.grounded)})})()`);
  await b.down(' '); await sleep(350); await b.up(' '); await sleep(800);
  console.log('  jump min y', await v('window.__miny'), await v('window.__st'));
  const ht = await v(`(()=>{const t=${G}.layer.getTileAt(157,16);return t?t.index:null})()`);
  check('hidden block can be hit and becomes solid', ht === 4, `tile=${ht} x=${await v(`${G}.player.x`)} y=${await v(`${G}.player.y`)}`);

  // 10. Mohit: coffee rush raises top speed
  await startAs('mohit');
  await v(`${G}.enemies.clear(true,true)`); await tp(60 * 32, 640); await sleep(300);
  await b.down('ArrowRight'); await sleep(900);
  const vNormal = await v(`${G}.player.body.velocity.x`);
  await b.press('Shift'); await sleep(900);
  const vRush = await v(`${G}.player.body.velocity.x`);
  await b.up('ArrowRight');
  check('coffee rush increases speed', vRush > vNormal * 1.4, `normal=${Math.round(vNormal)} rush=${Math.round(vRush)}`);
  await sleep(4000);
  check('coffee rush ends after duration', !(await v(`${G}.player.ability.isActive(${G}.gameTime)`)));
} catch (e) { ok = false; console.log('ERROR', e.message); }
finally {
  const errs = b.logs.filter(l => !l.startsWith('WARNING')); check('no console errors', errs.length === 0);
  if (b.logs.length) console.log('LOGS', b.logs);
  b.close(); console.log(ok ? 'SYSTEMS: ALL PASS' : 'SYSTEMS: FAILURES'); process.exit(ok ? 0 : 1);
}
