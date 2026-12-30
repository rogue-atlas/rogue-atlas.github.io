// Run with Playwright installed: node tests/route-views.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    const results = await page.evaluate(() => {
      const failures = [];
      let count = 0;
      for (const mode of ['gear', 'xp']) for (const familyOption of family.options) for (const destination of goal.options) {
        priorityMode.value = mode;
        family.value = familyOption.value;
        goal.value = destination.value;
        loadFamily();
        const check = (ok, msg) => {
          if (!ok) failures.push([family.value, goal.value, mode, msg]);
        };
        const end = $('destinationStep');
        check(end?.innerText.includes(area[2]), 'missing boss');
        check(end?.querySelector('.quick a')?.href.includes('Project-Rogue-Map'), 'missing destination link');
        check(document.body.scrollWidth <= innerWidth, 'horizontal overflow');
        check(rows.length === levels.length, 'unranked destination counted as a camp');
        for (const [i, list] of rows.entries()) {
          const stage = $('s' + i);
          check(stage.innerText.includes(levels[i] + '–' + stageLast(i)), 'wrong stage range');
          if (!guided() || i < 5) continue;
          const n = list[0], loot = huntPlan.camps(i)[0].loot;
          const preferred = routeDrops(n, i).targets.find(w => loot.some(t => t.name === w[0]));
          if (preferred) check(stage.querySelector('.quickLoot').textContent.includes(preferred[0]), n + ' missing ' + preferred[0]);
        }
        if (blunts()) {
            check(levels.length===13&&$('prep').textContent.includes('Blunt Weapons'),'missing blunt stages');
            check(!/Dagger|Trident|Small Blades|Demon Claws|Rune Sword|Nexus Reaver|undefined|Super Duper Blunt/.test($('route').textContent),'wrong blunt advice');
            check(!weapons.some(t=>!t[2]||!Number.isFinite(dps(t))),'invalid blunt weapon');
            check(sources('Glutton Slave',55).join()==='Glutton Shaman'&&!sources('Swashbuckler',55).length,'wrong cold weapon source');
            check(sources('Black Dragon',85).join()==='Black Dragon','wrong Plaguebringer source');
          }
          if (axes()) {
          check(levels.length===13&&$('prep').textContent.includes('Axes'),'missing axe stages');
          check(!/Dagger|Corrosion Shiv|Polearms|Trident|Small Blades|Demon Claws|Grips of Winter|Rune Sword|Sword of Ages|undefined|Super Duper Axe/.test($('route').textContent),'wrong axe advice');
          check(!weapons.some(t=>t[2]===0||!Number.isFinite(dps(t))),'invalid axe');
          check(sources('Black Dragon',85).join()==='Black Dragon','Inferno source');
          check(sources('Death Tyrant',50).length===1&&sources('Death Tyrant',55).length===0,'Earth and Air window');
        }
        if (swords()) {
          check(levels.length === 13 && $('prep').textContent.includes('Large Blades'), 'missing sword stages');
          check(!/Dagger|Corrosion Shiv|Polearms|Trident|Small Blades|Demon Claws|Grips of Winter|undefined/.test($('route').textContent), 'wrong family advice');
          check(!weapons.some(t => t[0] === 'GM Deathbringer' || !Number.isFinite(dps(t))), 'invalid weapon');
          check(weapons.filter(t => t[0] === 'Flaming Sword').length === 1, 'ambiguous weapon');
          check(huntPlan.camps(12).every(t => !t.loot.some(x => x.name === 'Rune Sword')), 'unsupported drop');
        }
        if (abyss()) {
          check(keepStart() === (mode === 'gear' ? 55 : 65), 'incorrect Keep schedule');
          check(stageLast(8) + 1 === keepStart(), 'overlapping farm and destination');
          check(end.innerText.includes('Nether Shield') && end.innerText.includes('Enter Abyss Keep'), 'missing Keep transition');
          check($('s8').innerText.includes('Battlespear of Rage'), 'missing Rage weapon');
          if (mode === 'gear') check($('s7').innerText.includes('Battlespear of Rage'), 'missing early dragon farm');
          check(sources('Black Dragon', 80).join() === 'Black Dragon', 'wrong mixed spawn eligibility');
        }
        count++;
      }
      return { failures, count };
    });
    assert.deepEqual(results.failures, []);
    await page.selectOption('#family', 'Polearm');
    await page.selectOption('#goal', 'Abyss Keep');
    await page.selectOption('#priorityMode', 'gear');
    await page.click('[data-quick="goal"]');
    assert(await page.isVisible('#destinationStep .destinationFull'));
    await page.click('[data-view="detailed"]');
    assert(await page.isVisible('#destinationStep .destinationFull'));
    await page.selectOption('[data-hunt-weapon="8"]', 'Battlespear of Rage');
    await page.click('[data-view="simple"]');
    assert.doesNotMatch(await page.innerText('#s8 .quickLoot'), /Battlespear of Rage/);
    assert.deepEqual(errors, []);
    console.log(results.count + ' route combinations passed');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
