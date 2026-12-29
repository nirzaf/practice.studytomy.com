import { expect, test, type Page } from '@playwright/test';
import { tricks } from '../../lib/guide/reaction';

async function drag(page: Page, x: number, y: number) {
  const avatar = page.locator('.tg-avatar');
  await expect(avatar).toBeVisible();
  const rect = await avatar.boundingBox();
  if (!rect) throw new Error('No avatar');
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 6 });
  await page.mouse.up();
}

test('dragging does not tap, and the bubble stays reachable after moving and rotating', async ({
  page,
}) => {
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  const avatar = dock.locator('.tg-avatar');
  const bubble = dock.locator('.tg-bubble');
  await drag(page, 1, 1);
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await expect(bubble).toBeHidden();
  await expect(avatar).not.toHaveAttribute('data-trick', /.+/);
  await page.reload();
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await expect(avatar).toBeInViewport({ ratio: 1 });
  await avatar.click();
  await expect(bubble).toBeInViewport({ ratio: 1 });
  const origin = await avatar.boundingBox();
  expect(origin?.x).toBeCloseTo(12, 0);
  expect(origin?.y).toBeCloseTo(12, 0);
  await page.setViewportSize({ width: 375, height: 667 });
  await drag(page, 190, 335);
  await expect(bubble).toBeVisible();
  await expect(bubble).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 720, height: 360 });
  await expect(bubble).toBeInViewport({ ratio: 1 });
  await expect(avatar).toBeInViewport({ ratio: 1 });
  await avatar.press('ArrowRight');
  await expect
    .poll(async () => (await avatar.boundingBox())?.x)
    .toBeGreaterThan(320);
  await avatar.press('Home');
  await expect(dock).toHaveAttribute('data-pinned', 'false');
  await expect(bubble).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(bubble).toBeHidden();
});

test('successive taps change tricks, mute silences effects and reduced motion keeps help available', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      document.body.dataset.cues = String(
        Number(document.body.dataset.cues || 0) + 1,
      );
      start.call(this, when);
    };
  });
  await page.goto('/');
  const avatar = page.locator('.tg-avatar');
  const cues = () => page.locator('body').getAttribute('data-cues');
  let previous: string | null = null;
  for (let i = 0; i < 3; i++) {
    const before = Number(await cues());
    await avatar.click();
    const trick = await avatar.getAttribute('data-trick');
    expect(tricks).toContain(trick);
    expect(trick).not.toEqual(previous);
    previous = trick;
    await expect.poll(async () => Number(await cues())).toBeGreaterThan(before);
  }
  await page.getByRole('button', { name: 'Mute Tomy', exact: true }).click();
  const muted = await cues();
  await avatar.click();
  await expect(avatar).not.toHaveAttribute('data-trick', previous!);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await avatar.click();
  await expect(page.locator('.tg-bubble')).toBeVisible();
  await expect(avatar).not.toHaveAttribute('data-trick', /.+/);
  expect(await cues()).toBe(muted);
  expect(errors).toEqual([]);
});
