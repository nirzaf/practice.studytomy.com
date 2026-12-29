import { expect, test } from '@playwright/test';
import { GAME_IDS } from '../../lib/games/ids';
test('public discovery combines filters and plays a game with no login', async ({
  page,
}) => {
  await page.goto('/?q=electricity&subject=Science');
  await expect(
    page.getByRole('heading', { name: /activities found/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Clear search and filters' }).click();
  const box = page.getByRole('combobox', { name: /Search topics/ });
  await box.fill('fractiOns');
  await box.press('ArrowDown');
  await expect(box).toHaveAttribute('aria-activedescendant', 'option-0');
  await box.press('Escape');
  await expect(page.locator('.activity').first()).toBeVisible();
  await page.goto('/discover/type-game');
  await expect(page.getByRole('link', { name: 'Play now' })).toHaveCount(
    GAME_IDS.length,
  );
  await page.getByRole('link', { name: 'Play now' }).first().click();
  await expect(
    page.getByRole('button', { name: 'Play', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});
test('daily guest challenge is unlimited, with feedback and no persistent learner ID', async ({
  page,
}) => {
  await page.goto('/daily');
  for (let i = 0; i < 5; i++) {
    await expect(
      page.getByText('Question ' + (i + 1) + ' of 5', { exact: false }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Hint', exact: true }).click();
    await page.locator('.play-panel button[aria-pressed]').first().click();
    await page
      .getByRole('button', { name: i === 4 ? 'See results' : 'Next question' })
      .click();
  }
  await expect(page.getByText(/Great work!/)).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Practise again' }),
  ).toHaveAttribute('href', '/daily');
  await page.reload();
  await expect(page.getByText(/Great work!/)).toBeVisible();
  await page.getByRole('link', { name: 'Practise again' }).click();
  await expect(page.getByText(/Question 1 of 5/)).toBeVisible();
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => /studytomy|just-maths/.test(k)),
    ),
  ).toEqual([]);
});
test('guest dashboard is private and narrow screens do not overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/progress');
  await expect(page.getByText(/preview only/i)).toBeVisible();
  for (const path of [
    '/',
    '/daily',
    '/discover/type-game',
    '/practice/L01?round=quick',
  ]) {
    await page.goto(path);
    await expect(page.locator('main h1').first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  }
});
