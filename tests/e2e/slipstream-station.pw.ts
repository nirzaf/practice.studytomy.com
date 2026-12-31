import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { join } from 'node:path';
import {
  slipstreamStation as game,
  observation,
} from '../../lib/games/slipstream-station';
import { arrange } from '../arrange-game';

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 960 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/games/slipstream-station');
  await expect(page.locator('[data-learning-ready]')).toBeVisible();
  const viewer = page.getByRole('region', { name: 'Lesson viewer' });
  const button = (name: string) =>
    viewer.getByRole('button', { name, exact: true });
  await button('Play').click();
  await button('Start the game').press('Enter');
  await button('Sound').click();
  await expect(button('Sound')).toHaveAttribute('aria-pressed', 'false');
  const avatar = page.locator('.tg-avatar');
  await expect(avatar).toBeVisible();
  await page.keyboard.press('Escape');
  return {
    viewer,
    button,
    picture: viewer.locator('svg.ls-game-scene'),
    caption: viewer.locator('figcaption').first(),
  };
}
for (const width of [320, 390, 768, 1024, 1440]) {
  test(`Slipstream force instruments, contact feedback and responsive geometry · ${width}px`, async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const { viewer, button, picture, caption } = await open(page, width);
    const capture = async (name: string) => {
      await picture.scrollIntoViewIfNeeded();
      await expect(picture).toBeInViewport({ ratio: 0.9 });
      await picture.screenshot({
        path: process.env.GAME_REVIEW_DIR
          ? join(
              process.env.GAME_REVIEW_DIR,
              'slipstream-station',
              `${name}-${width}.png`,
            )
          : info.outputPath(`${name}-${width}.png`),
        animations: 'disabled',
      });
    };
    const first = game.levels[0];
    await expect(picture.locator('[data-scale-reading="4"]')).toHaveCount(1);
    await arrange(viewer, game, first, { payload: 3, arrow: 'up', unit: 'N' });
    await expect(picture.locator('[data-scale-reading="6"]')).toHaveCount(1);
    await capture('gravity-proposal');
    await button(game.testLabel).press('Enter');
    await expect(
      viewer.getByText(game.misconceptions.gravity, { exact: true }),
    ).toBeVisible();
    await expect(caption).toContainText(
      'Gravity pulls the payload towards Earth.',
    );
    await arrange(viewer, game, first, first.solution);
    await button(game.testLabel).press('Enter');
    await expect(button('Next level')).toBeVisible();
    await capture('weight-correct');
    await button('Next level').press('Enter');
    const balance = game.levels[1];
    await arrange(viewer, game, balance, {
      left: 2,
      right: 4,
      predict: 'steady',
    });
    await expect(picture.locator('[data-left-force="2"]')).toHaveCount(1);
    await expect(picture.locator('[data-right-force="4"]')).toHaveCount(1);
    const lengths = await picture
      .locator('[data-left-force] line, [data-right-force] line')
      .evaluateAll((lines) =>
        lines.map((line) =>
          Math.abs(
            Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
          ),
        ),
      );
    expect(lengths).toEqual([24, 48]);
    await button(game.testLabel).press('Enter');
    await expect(
      viewer.getByText(game.misconceptions.resultant, { exact: true }),
    ).toBeVisible();
    await expect(caption).toContainText('2 N to the right');
    await arrange(viewer, game, balance, balance.solution);
    await button(game.testLabel).press('Enter');
    await expect(caption).toContainText(observation(balance, balance.solution));
    await capture('balanced-trolley');
    const scan = await new AxeBuilder({ page })
      .include('.ls-game')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(scan.violations).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}
test('Slipstream moves the actual winch sliders by dragging the diagram; touch and keyboard equivalents remain', async ({
  page,
}) => {
  const { viewer, button, picture } = await open(page, 1024);
  const first = game.levels[0];
  await arrange(viewer, game, first, first.solution);
  await button(game.testLabel).click();
  await button('Next level').click();
  await picture.scrollIntoViewIfNeeded();
  const box = await picture.boundingBox();
  if (!box) throw Error('Missing diagram');
  const at = (x: number, y: number) =>
    [box.x + (x / 480) * box.width, box.y + (y / 260) * box.height] as const;
  await page.mouse.move(...at(185, 108));
  await page.mouse.down();
  await page.mouse.move(...at(208, 108), { steps: 8 });
  await page.mouse.up();
  const left = viewer.getByRole('slider', { name: 'Left pull', exact: true });
  await expect(left).toHaveValue('2');
  await left.press('ArrowRight');
  await expect(left).toHaveValue('4');
  await expect(picture.locator('[data-left-force="4"]')).toHaveCount(1);
});
test('Slipstream makes controlled trial states visible and supports actual optional 3D at 390px', async ({
  page,
}, info) => {
  const { viewer, button, picture, caption } = await open(page, 390);
  await button('3D model').click();
  const stage = viewer.getByRole('img', { name: /turn the 3D model/ });
  await expect(stage.locator('canvas')).toBeVisible();
  await stage.focus();
  await stage.press('ArrowRight');
  await stage.screenshot({ path: info.outputPath('3d-instrument.png') });
  await button('Flat picture').click();
  await expect(picture).toBeVisible();
  for (const l of game.levels.slice(0, 7)) {
    await expect(
      viewer.getByRole('heading', { name: l.name, exact: true }),
    ).toBeVisible();
    await arrange(viewer, game, l, l.solution);
    await button(game.testLabel).click();
    await button('Next level').click();
  }
  const final = game.levels[7];
  await arrange(viewer, game, final, { ...final.solution, medium: 'air' });
  await button(game.testLabel).click();
  await expect(
    viewer.getByText(game.misconceptions.controlled, { exact: true }),
  ).toBeVisible();
  await arrange(viewer, game, final, { ...final.solution, predict: 'more' });
  await button(game.testLabel).click();
  await expect(
    viewer.getByText(game.misconceptions.prediction, { exact: true }),
  ).toBeVisible();
  await arrange(viewer, game, final, { ...final.solution, shape: 'tapered' });
  await expect(
    picture.locator('[data-bay="Your test"] [data-test-shape="tapered"]'),
  ).toHaveCount(1);
  await button(game.testLabel).click();
  await expect(caption).toContainText('Less model resistance');
  await expect(
    picture.locator(
      '[data-resistance-direction="left"][data-magnitude="not-to-scale"]',
    ),
  ).toHaveCount(2);
  await picture.scrollIntoViewIfNeeded();
  await picture.screenshot({ path: info.outputPath('tapered-solution.png') });
  // 3D remains optional; it uses the same solved rather than predicted state.
  await button('3D model').click();
  await expect(stage.locator('canvas')).toBeVisible();
  await stage.screenshot({ path: info.outputPath('3d-tunnel.png') });
  await button('Flat picture').click();
  await expect(picture).toBeVisible();
});
test('Slipstream flat apparatus works when WebGL2 is unavailable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', {
      value: undefined,
      configurable: true,
    });
    const draw = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof draw>
    ) {
      if (args[0] === 'webgl2') return null;
      return draw.apply(this, args);
    } as typeof draw;
  });
  const { viewer, button, picture } = await open(page, 390);
  await expect(button('3D model')).toHaveCount(0);
  const l = game.levels[0];
  await arrange(viewer, game, l, l.solution);
  await button(game.testLabel).click();
  await expect(picture.locator('[data-trial-result="shown"]')).toHaveCount(1);
});
