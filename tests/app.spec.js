// @ts-check
// End-to-end tests for Die Brüche-Show. Every test starts in a fresh browser profile,
// so progress from one test never leaks into another.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

// Answer key in fully reduced form, as a learner would type it (task id -> answer).
const KEY = {
  1: '5/7', 2: '2/3', 3: '3/5', 4: '1/2',
  5: '7/8', 6: '5/6', 7: '7/12', 8: '13/24',
  9: '3/14', 10: '3/2', 11: '3/4', 12: '3/8',
  13: '5/12', 14: '5/4', 15: '5/2', 16: '6',
};
const roundOf = id => Math.floor((id - 1) / 4);

const openRound = (page, r) => page.click(`#tabs [data-r="${r}"]`);
const msg = (page, id) => page.locator(`#m${id}`);
const task = (page, id) => page.locator(`#t${id}`);

async function answer(page, id, value) {
  const [n, d = ''] = value.split('/');
  await page.fill(`#n${id}`, n);
  await page.fill(`#d${id}`, d);
  await page.click(`[data-a="check"][data-t="${id}"]`);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('start', () => {
  test('opens round 1 in German without errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.reload();
    await expect(page).toHaveTitle('Die Brüche-Show');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.locator('.rh h2')).toContainText('Gleichnamige Brüche');
    await expect(page.locator('.task')).toHaveCount(4);
    await expect(page.locator('.box')).toContainText('SO GEHST DU VOR');
    await expect(page.locator('#pts')).toHaveText('0');
    expect(errors).toEqual([]);
  });

  test('shows the explanation and example of each round', async ({ page }) => {
    const titles = ['Gleichnamige Brüche', 'Ungleichnamige Brüche', 'Brüche multiplizieren', 'Brüche dividieren'];
    for (let r = 0; r < 4; r++) {
      await openRound(page, r);
      await expect(page.locator('.rh h2')).toContainText(titles[r]);
      await expect(page.locator('.ex')).toContainText('BEISPIEL');
      await expect(page.locator('.steps li')).toHaveCount(4);
    }
  });

  test('contains no personal names and loads nothing but fonts from outside', async ({ page }) => {
    const hosts = new Set();
    page.on('request', r => hosts.add(new URL(r.url()).hostname));
    await page.reload();
    await page.waitForLoadState('networkidle');
    const outside = [...hosts].filter(h => !['127.0.0.1', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(h));
    expect(outside).toEqual([]);
    await expect(page.locator('body')).not.toContainText('Isabella');
  });
});

test.describe('checking answers', () => {
  test('every task accepts its correct answer and the whole show can be finished', async ({ page }) => {
    for (const [id, value] of Object.entries(KEY)) {
      await openRound(page, roundOf(+id));
      await answer(page, +id, value);
      await expect(task(page, +id)).toHaveClass(/done/);
    }
    await expect(page.locator('#pts')).toHaveText('160');
    await expect(page.locator('#badges .badge.got')).toHaveCount(7); // all except "Dranbleiber"
    await expect(page.locator('#unlocks .u.got')).toHaveCount(4);
    await expect(page.locator('#next')).toHaveText('Alles freigeschaltet!');
  });

  test('solving all 16 tasks unlocks the finale even when tips and mistakes were used', async ({ page }) => {
    for (const [id, value] of Object.entries(KEY)) {
      await openRound(page, roundOf(+id));
      if (+id % 3 === 0) await page.click(`[data-a="tip"][data-t="${id}"]`);
      if (+id % 5 === 0) await answer(page, +id, '1/9');
      await answer(page, +id, value);
    }
    expect(Number(await page.locator('#pts').textContent())).toBeLessThan(150);
    await expect(page.locator('#unlocks .u.got', { hasText: 'Finale-Fanfare' })).toHaveCount(1);
    await expect(page.locator('#badges .badge.got', { hasText: 'Show-Finale' })).toHaveCount(1);
    await expect(page.locator('#next')).toHaveText('Alles freigeschaltet!');
  });

  test('a first-try answer earns three stars and ten points', async ({ page }) => {
    await answer(page, 1, '5/7');
    await expect(task(page, 1).locator('.stars svg path[fill="#f6b25e"]')).toHaveCount(3);
    await expect(page.locator('#pts')).toHaveText('10');
    await expect(task(page, 1)).toContainText('Geschafft!');
  });

  test('an unreduced answer asks for reducing and is not counted as a mistake', async ({ page }) => {
    await answer(page, 2, '6/9');
    await expect(msg(page, 2)).toContainText('Jetzt noch kürzen');
    await answer(page, 2, '2/3');
    await expect(page.locator('#pts')).toHaveText('10');
  });

  test('a fraction typed into the top box as "a/b" is understood', async ({ page }) => {
    await page.fill('#n2', '6/9');
    await page.click('[data-a="check"][data-t="2"]');
    await expect(msg(page, 2)).toContainText('Jetzt noch kürzen');
    await page.fill('#n2', '2/3');
    await page.fill('#d2', '');
    await page.press('#n2', 'Enter');
    await expect(task(page, 2)).toHaveClass(/done/);
  });

  test('a whole-number answer needs only the top box', async ({ page }) => {
    await openRound(page, 3);
    await answer(page, 16, '6');
    await expect(task(page, 16)).toHaveClass(/done/);
    await expect(task(page, 16)).toContainText('6 volle Gläser');
  });

  test('an improper fraction is accepted and the mixed number is shown', async ({ page }) => {
    await openRound(page, 2);
    await answer(page, 10, '3/2');
    await expect(task(page, 10)).toHaveClass(/done/);
    await expect(msg(page, 10)).toContainText('gemischte Zahl');
  });

  test('empty or incomplete input gets a friendly hint and costs nothing', async ({ page }) => {
    await page.click('[data-a="check"][data-t="1"]');
    await expect(msg(page, 1)).toContainText('Schreibe zuerst dein Ergebnis');
    await answer(page, 1, '5');
    await expect(msg(page, 1)).toContainText('Unten fehlt noch der Nenner');
    await answer(page, 1, '5/0');
    await expect(msg(page, 1)).toContainText('darf nicht 0 sein');
    await answer(page, 1, '5/7');
    await expect(page.locator('#pts')).toHaveText('10');
  });
});

test.describe('feedback on typical mistakes', () => {
  const cases = [
    { r: 0, id: 1, wrong: '5/14', text: 'Den Nenner behältst du bei' },
    { r: 1, id: 5, wrong: '4/10', text: 'Die Nenner werden nicht zusammengezählt' },
    { r: 1, id: 7, wrong: '4/12', text: 'Zähler nicht mit erweitert' },
    { r: 2, id: 10, wrong: '12/32', text: 'Der Nenner von 4 ist 1' },
    { r: 3, id: 13, wrong: '10/6', text: 'ohne den Kehrwert' },
    { r: 3, id: 14, wrong: '12/15', text: 'ersten Bruch umgedreht' },
  ];
  for (const c of cases) {
    test(`task ${c.id}: ${c.wrong} is explained`, async ({ page }) => {
      await openRound(page, c.r);
      await answer(page, c.id, c.wrong);
      await expect(msg(page, c.id)).toContainText('Versuchen gehört dazu');
      await expect(msg(page, c.id)).toContainText(c.text);
      await expect(page.locator(`#n${c.id}`)).toHaveValue(c.wrong.split('/')[0]);
    });
  }
});

test.describe('help and retry', () => {
  test('two tips can be opened and a tip lowers the reward to two stars', async ({ page }) => {
    await page.click('[data-a="tip"][data-t="1"]');
    await expect(msg(page, 1)).toContainText('Tipp 1');
    await page.click('[data-a="tip"][data-t="1"]');
    await expect(msg(page, 1)).toContainText('Tipp 2');
    await answer(page, 1, '5/7');
    await expect(task(page, 1).locator('.stars svg path[fill="#f6b25e"]')).toHaveCount(2);
    await expect(page.locator('#pts')).toHaveText('6');
  });

  test('a solved task after a mistake earns a persistence bonus', async ({ page }) => {
    await answer(page, 1, '5/14');
    await answer(page, 1, '5/7');
    await expect(page.locator('#pts')).toHaveText('8');
  });

  test('a task solved with help can be repeated for three stars', async ({ page }) => {
    await answer(page, 1, '5/14');
    await answer(page, 1, '5/7');
    await page.click('[data-a="redo"][data-t="1"]');
    await answer(page, 1, '5/7');
    await expect(page.locator('#pts')).toHaveText('10');
    await expect(task(page, 1).locator('[data-a="redo"]')).toContainText('Nochmal üben');
  });

  test('after two mistakes the solution can be shown, and the task can be practiced again', async ({ page }) => {
    await expect(page.locator('[data-a="way"][data-t="1"]')).toHaveCount(0);
    await answer(page, 1, '1/2');
    await answer(page, 1, '1/3');
    await page.click('[data-a="way"][data-t="1"]');
    await expect(task(page, 1)).toHaveClass(/shown/);
    await expect(task(page, 1)).toContainText('Lösungsweg:');
    await expect(page.locator('#pts')).toHaveText('0');
    await page.click('[data-a="redo"][data-t="1"]');
    await expect(page.locator('#n1')).toBeVisible();
    await expect(page.locator('#n1')).toBeFocused();
  });
});

test.describe('working on several tasks', () => {
  test('a tip or check on one task keeps the input and feedback of the others', async ({ page }) => {
    await page.fill('#n2', '6');
    await page.fill('#d2', '9');
    await answer(page, 3, '1/2');
    await page.click('[data-a="tip"][data-t="1"]');
    await answer(page, 4, '1/2');
    await expect(page.locator('#n2')).toHaveValue('6');
    await expect(page.locator('#d2')).toHaveValue('9');
    await expect(msg(page, 3)).toContainText('Versuchen gehört dazu');
    await expect(msg(page, 1)).toContainText('Tipp 1');
  });
});

test.describe('rewards and progress', () => {
  test('a finished round shows a summary, a badge and can be restarted', async ({ page }) => {
    for (const id of [1, 2, 3, 4]) await answer(page, id, KEY[id]);
    await expect(page.locator('.summary')).toContainText('Das kannst du schon richtig gut!');
    await expect(page.locator('.summary')).toContainText('4 von 4');
    await expect(page.locator('#badges .badge.got')).toContainText('Gleichnamig-Star');
    await expect(page.locator('#tabs [data-r="0"] .cnt')).toContainText('4/4');
    await page.click('[data-a="rround"]');
    await expect(page.locator('.task.done')).toHaveCount(0);
    await expect(page.locator('#pts')).toHaveText('0');
  });

  test('reaching 30 points unlocks the first surprise with a toast', async ({ page }) => {
    for (const id of [1, 2, 3]) await answer(page, id, KEY[id]);
    await expect(page.locator('#unlocks .u.got')).toContainText('Bühnenlicht');
    await expect(page.locator('#toast')).toContainText('Bühnenlicht');
  });

  test('both melodies can be played without errors once unlocked', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const [id, value] of Object.entries(KEY)) {
      await openRound(page, roundOf(+id));
      await answer(page, +id, value);
    }
    await expect(page.locator('#unlocks [data-a="play"]')).toHaveCount(2);
    await page.locator('#unlocks [data-a="play"]').nth(0).click();
    await page.locator('#unlocks [data-a="play"]').nth(1).click();
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test('progress survives a reload', async ({ page }) => {
    await answer(page, 1, KEY[1]);
    await page.reload();
    await expect(task(page, 1)).toHaveClass(/done/);
    await expect(page.locator('#pts')).toHaveText('10');
  });

  test('resetting everything needs a second tap', async ({ page }) => {
    await answer(page, 1, KEY[1]);
    await page.click('#resetAll');
    await expect(page.locator('#resetAll')).toContainText('Nochmal tippen');
    await expect(page.locator('#pts')).toHaveText('10');
    await page.click('#resetAll');
    await expect(page.locator('#pts')).toHaveText('0');
    await expect(page.locator('.task.done')).toHaveCount(0);
  });
});

test.describe('robustness and accessibility', () => {
  test('still works when browser storage is blocked', async ({ browser }) => {
    const context = await browser.newContext();
    await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/');
    await answer(page, 1, KEY[1]);
    await expect(task(page, 1)).toHaveClass(/done/);
    expect(errors).toEqual([]);
    await context.close();
  });

  for (const width of [375, 768]) {
    test(`no horizontal scrolling at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (let r = 0; r < 4; r++) {
        await openRound(page, r);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      }
    });
  }

  test('answer boxes and buttons can be used with the keyboard', async ({ page }) => {
    await page.focus('#n1');
    await page.keyboard.type('5');
    await page.keyboard.press('Tab');
    await page.keyboard.type('7');
    await page.keyboard.press('Enter');
    await expect(task(page, 1)).toHaveClass(/done/);
  });

  test('has no automatically detectable WCAG 2 A/AA violations', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map(v => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
