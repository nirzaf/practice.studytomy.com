import { expect, test } from '@playwright/test';
import { idleHelpLine } from '../../lib/guide/copy';
import { clipUrl } from '../../lib/guide/voice';

test('Tomy plays a recording on tap, remembers mute and lets a learner replay', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/audio/tomy/')) requests.push(path);
  });
  const dock = page.locator('.tg-dock');
  const button = (name: string) =>
    dock.getByRole('button', { name, exact: true });
  const ask = button('Tomy, your helper: ask for help');
  await page.goto('/');
  await expect(ask).toBeVisible();
  expect(requests).toEqual([]);
  await ask.click();
  await expect.poll(() => requests).toEqual([clipUrl(idleHelpLine)]);
  await expect(button('Stop')).toBeVisible();
  await button('Mute Tomy').click();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await page.reload();
  await ask.click();
  await expect(button('Unmute Tomy')).toBeVisible();
  await expect(button('Read to me')).toBeVisible();
  expect(requests).toHaveLength(1);
  await button('Read to me').click();
  await button('Stop').click();
  await expect(button('Read to me')).toBeVisible();
  await button('Unmute Tomy').click();
  await expect(button('Stop')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await expect(dock.locator('.tg-bubble')).toBeHidden();
});

test('when a recording is unavailable the hint remains readable and can be retried', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined });
  });
  const url = '**/audio/tomy/*.mp3';
  await page.route(url, (route) => route.fulfill({ status: 503 }), {
    times: 1,
  });
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  const failed = page.waitForResponse((response) => response.status() === 503);
  await dock.locator('.tg-avatar').click();
  await failed;
  await expect(dock).toContainText(idleHelpLine);
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  const retry = page.waitForResponse(
    (response) =>
      response.url().endsWith(clipUrl(idleHelpLine)) && response.ok(),
  );
  await dock.getByRole('button', { name: 'Read to me' }).click();
  await retry;
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await expect(dock).toHaveAttribute('data-speaking', 'false', {
    timeout: 10_000,
  });
});
