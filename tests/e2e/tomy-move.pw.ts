import { expect, test, type Page } from '@playwright/test';
import { tricks } from '../../lib/guide/reaction';

async function drag(page: Page, x: number, y: number) {
  const avatar = page.locator('.tg-avatar');
  await expect(avatar).toBeVisible();
  // Tomy first glides clear of the page. Wait until he rests, or the press misses him.
  await avatar.click({ trial: true });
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

test('scrolling defers obstacle reads and help keeps the cleared spot', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1120, height: 720 });
  // This page leaves both edges free, so only the test’s obstacle moves Tomy.
  await page.goto('/progress');
  const avatar = page.locator('.tg-avatar'),
    dock = page.locator('.tg-dock');
  await expect(avatar).toBeVisible();
  await page.evaluate(() => {
    const obstacle = document.createElement('div');
    obstacle.dataset.tomyAvoid = '';
    obstacle.style.cssText =
      'position:absolute;right:10px;top:630px;width:130px;height:2900px;pointer-events:none';
    const bounds = obstacle.getBoundingClientRect.bind(obstacle);
    obstacle.getBoundingClientRect = () => {
      obstacle.dataset.reads = String(Number(obstacle.dataset.reads ?? 0) + 1);
      return bounds();
    };
    document.body.appendChild(obstacle);
  });
  await expect
    .poll(async () => (await dock.boundingBox())?.y)
    .toBeCloseTo(510, 0);
  await dock.evaluate(async (node) => {
    await Promise.all(node.getAnimations().map((a) => a.finished));
  });
  const samples = await page.evaluate(async () => {
    const obstacle = document.querySelector<HTMLElement>(
      '[data-tomy-avoid][data-reads]',
    )!;
    const dock = document.querySelector('.tg-dock')!;
    const reads = Number(obstacle.dataset.reads);
    const spots = new Set<number>();
    for (let i = 0; i <= 30; i++) {
      scrollTo({
        top: Math.round(550 * (1 - Math.cos((i * Math.PI) / 15))),
        behavior: 'instant',
      });
      await new Promise(requestAnimationFrame);
      spots.add(Math.round(dock.getBoundingClientRect().top));
    }
    return { spots: spots.size, reads: Number(obstacle.dataset.reads) - reads };
  });
  expect(samples.spots).toBe(1);
  expect(samples.reads).toBeLessThanOrEqual(1);
  const before = await dock.boundingBox();
  await avatar.click();
  await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
  expect(await dock.boundingBox()).toEqual(before);
  await page.keyboard.press('Escape');
  await expect(dock.locator('.tg-bubble')).toBeHidden();
  expect(await dock.boundingBox()).toEqual(before);
  await expect(avatar).toHaveCSS('translate', 'none');
});

test('the pinned companion stays mounted across navigation during speech', async ({
  page,
}) => {
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  await drag(page, 250, 290);
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  const before = await dock.boundingBox();
  const avatar = await page.locator('.tg-avatar').elementHandle();
  await page.locator('.tg-avatar').click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await page.locator('#play-nav a[href="/games"]').click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await expect(dock.locator('.tg-bubble')).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  expect(
    await avatar!.evaluate(
      (node) => node === document.querySelector('.tg-avatar'),
    ),
  ).toBe(true);
  expect(await dock.boundingBox()).toEqual(before);
});

test.describe('touch input', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('touch cancellation restores the last pin, including after rotation', async ({
    page,
  }) => {
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: 'touchStart' | 'touchMove' | 'touchCancel' | 'touchEnd',
      x?: number,
      y?: number,
    ) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          x === undefined || y === undefined ? [] : [{ x, y, id: 1 }],
      });
    await page.goto('/');
    const dock = page.locator('.tg-dock');
    const avatar = page.locator('.tg-avatar');
    await expect(avatar).toBeVisible();
    // Raw CDP touches don't wait for the initial clearance flight. Hit-test
    // the settled button without tapping it or opening help.
    await avatar.tap({ trial: true });
    const start = await avatar.boundingBox();
    if (!start) throw new Error('Tomy is not visible');
    await touch(
      'touchStart',
      start.x + start.width / 2,
      start.y + start.height / 2,
    );
    await touch('touchMove', 118, 242);
    await expect(dock).toHaveAttribute('data-dragging', 'true');
    await touch('touchEnd');
    await expect(dock).toHaveAttribute('data-dragging', 'false');
    await expect(dock).toHaveAttribute('data-pinned', 'true');
    const saved = await dock.boundingBox();
    const read = () =>
      page.evaluate(() => sessionStorage.getItem('studytomy:guide-position'));
    const pin = await read();
    expect(pin).toBeTruthy();
    await touch('touchStart', 118, 242);
    await touch('touchMove', 275, 512);
    await expect(dock).toHaveAttribute('data-dragging', 'true');
    await touch('touchCancel');
    await expect(dock).toHaveAttribute('data-dragging', 'false');
    await expect.poll(() => dock.boundingBox()).toEqual(saved);
    await expect(dock.locator('.tg-bubble')).toBeHidden();
    await avatar.tap();
    for (const viewport of [
      { width: 844, height: 390 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await expect(dock).toBeInViewport({ ratio: 1 });
      await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
    }
    expect(await read()).toEqual(pin);
    await expect.poll(() => dock.boundingBox()).toEqual(saved);
  });
});

test('a slow device keeps the same button when the drawing context is lost', async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  const avatar = dock.locator('.tg-avatar');
  await expect(avatar).toBeVisible({ timeout: 15000 });
  await expect(
    dock.locator('.tg-figure[data-ready="true"], .tg-figure:not(:has(canvas))'),
  ).toBeVisible({ timeout: 10000 });
  const element = await avatar.elementHandle();
  await page.evaluate(() =>
    document
      .querySelector('.tg-canvas')
      ?.dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
  );
  await expect(dock.locator('.tg-svg')).toBeVisible();
  await expect(dock.locator('canvas')).toHaveCount(0);
  await avatar.click();
  await expect(dock.locator('.tg-bubble')).toBeVisible();
  expect(
    await element!.evaluate(
      (node) => node === document.querySelector('.tg-avatar'),
    ),
  ).toBe(true);
});

test('a full-height obstruction keeps Tomy and help on screen through rotation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1120, height: 720 });
  // This page leaves both edges free, so only the test’s obstacle moves Tomy.
  await page.goto('/progress');
  const dock = page.locator('.tg-dock');
  await expect(dock).toBeVisible();
  await page.evaluate(() => {
    const el = document.body.appendChild(document.createElement('div'));
    el.dataset.tomyAvoid = '';
    el.style.cssText =
      'position:fixed;top:0;bottom:0;right:0;width:150px;pointer-events:none';
  });
  await expect
    .poll(async () => (await dock.boundingBox())?.x)
    .toBeCloseTo(12, 0);
  await dock.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  const left = await dock.evaluate(async (el) => {
    let min = Infinity;
    for (let i = 0; i < 12; i++) {
      await new Promise(requestAnimationFrame);
      min = Math.min(min, el.getBoundingClientRect().left);
    }
    return min;
  });
  expect(left).toBeGreaterThanOrEqual(0);
  await dock.locator('.tg-avatar').click();
  await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
  // Tomy glides with a small bounce, so read his place once he has stopped.
  await expect
    .poll(() =>
      dock.evaluate((el) => ({
        left: Math.round(el.getBoundingClientRect().left),
        gliding: el.getAnimations().length > 0,
      })),
    )
    .toEqual({ left: 12, gliding: false });
});

test('dragging an anchored hint takes priority over automatic movement and scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1250 });
  await page.addInitScript(() => {
    sessionStorage.setItem('studytomy:guide-greeted', '1');
    localStorage.setItem('studytomy:guide', JSON.stringify({ muted: true }));
  });
  await page.goto('/daily');
  await expect(page.getByRole('progressbar')).toBeVisible();
  const dock = page.locator('.tg-dock');
  const avatar = dock.locator('.tg-avatar');
  // Keep the flight running, but allow time to send real pointer events
  // before the moving target leaves the coordinates read by Playwright.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.05 });
  await avatar.click();
  await expect(dock).toHaveAttribute('data-flying', 'true');
  const point = await avatar.boundingBox();
  if (!point) throw new Error('Missing avatar during flight');
  await page.mouse.move(point.x + point.width / 2, point.y + point.height / 2);
  await page.mouse.down();
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
  await page.mouse.move(480, 510, { steps: 8 });
  await expect(dock).toHaveAttribute('data-dragging', 'true');
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await page.mouse.up();
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await expect(dock).toHaveAttribute('data-flying', 'false');
  await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
  const pinned = await dock.boundingBox();
  await page.keyboard.press('Escape');
  await dock.locator('.tg-avatar').press('Enter');
  await expect(dock.locator('.tg-bubble')).toBeVisible();
  expect(await dock.boundingBox()).toEqual(pinned);
});

test('keyboard travel, interruption and reset keep one visible Tomy and follow a continuous path', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 720 });
  await page.addInitScript(() => {
    sessionStorage.setItem(
      'studytomy:guide-position',
      JSON.stringify({ x: 0.12, y: 0.55 }),
    );
    sessionStorage.setItem('studytomy:guide-greeted', '1');
  });
  await page.goto('/progress');
  const dock = page.locator('.tg-dock');
  const avatar = dock.locator('.tg-avatar');
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await avatar.focus();
  // Pause the browser's animation clock and sample this exact journey. This
  // checks the rendered geometry without relying on wall time on a busy CI node.
  await (
    await page.context().newCDPSession(page)
  ).send('Animation.setPlaybackRate', { playbackRate: 0 });
  const x = async () => (await dock.boundingBox())!.x;
  const initial = await x();
  await avatar.press('ArrowRight');
  await expect(dock).toHaveAttribute('data-locomotion', 'walk');
  const seek = (p: number) =>
    dock.evaluate((el, t) => {
      const a = el.getAnimations().find((a) => a.id === 'tomy-travel')!;
      a.currentTime = Number(a.effect!.getTiming().duration) * t;
      return el.getBoundingClientRect().left;
    }, p);
  expect(await seek(0)).toBeCloseTo(initial, 0);
  const half = await seek(0.5);
  expect(half).toBeGreaterThan(initial + 4);
  expect(half).toBeLessThan(initial + 21);
  await avatar.press('ArrowRight');
  expect(await seek(0)).toBeCloseTo(half, 0);
  expect(await seek(1)).toBeCloseTo(initial + 48, 0);
  await avatar.press('Shift+ArrowUp');
  await expect(dock).toHaveAttribute('data-locomotion', 'jump');
  const identity = await avatar.elementHandle();
  await seek(0.5);
  const atJump = await dock.boundingBox();
  await avatar.press('Home');
  await expect(dock).toHaveAttribute('data-locomotion', 'run');
  expect(await seek(0)).toBeCloseTo(atJump!.x, 0);
  expect((await dock.boundingBox())!.y).toBeCloseTo(atJump!.y, 0);
  expect(await seek(0.5)).toBeGreaterThan(atJump!.x + 30);
  expect(
    await identity!.evaluate(
      (el) => el.isConnected && el === document.activeElement,
    ),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(dock).not.toHaveAttribute('data-locomotion', /.+/);
  expect(await dock.evaluate((el) => el.getAnimations().length)).toBe(0);
  await avatar.press('Enter');
  await expect(dock.locator('.tg-bubble')).toBeVisible();
});
