import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the games page lists every game by year and opens one with the keyboard', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link', { name: 'Games', exact: true })
    .click();
  await expect(page).toHaveURL(/\/games$/);
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', {
      name: 'Science, maths and English games',
      level: 1,
    }),
  ).toBeVisible();
  for (const group of [
    'Year 1 Science',
    'Year 2 Maths',
    'Year 2 Science',
    'Year 3 Maths',
    'Year 4 English',
    'Year 4 Maths',
    'Year 4 Science',
    'Year 5 Maths',
    'Year 5 Science',
    'Sri Lanka · Grade 6 English',
    'Sri Lanka · Grade 6 Maths',
    'Sri Lanka · Grade 6 Science',
    'Sri Lanka · Grade 7 English',
    'Sri Lanka · Grade 7 Maths',
    'Sri Lanka · Grade 7 Science',
    'Sri Lanka · Grade 8 English',
    'Sri Lanka · Grade 8 Maths',
    'Sri Lanka · Grade 8 Science',
    'Sri Lanka · Grade 9 English',
    'Sri Lanka · Grade 9 Maths',
    'Sri Lanka · Grade 9 Science',
    'Sri Lanka · Grade 10 English',
    'Sri Lanka · Grade 10 Maths',
    'Sri Lanka · Grade 10 Science',
    'Sri Lanka · Grade 11 English',
    'Sri Lanka · Grade 11 Maths',
    'Sri Lanka · Grade 11 Science',
    'Sri Lanka · Grade 12 English',
    'Sri Lanka · Grade 12 Maths',
    'Sri Lanka · Grade 12 Science',
  ])
    await expect(
      main.getByRole('heading', { name: group, level: 2 }),
    ).toBeVisible();
  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(106);
  const play = main.getByRole('link', {
    name: 'Play now: Pip’s Moving Toy Parade',
  });
  await play.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/games\/toy-parade#play$/);
  await expect(
    main.getByRole('heading', { name: 'Pip’s Moving Toy Parade', level: 1 }),
  ).toBeVisible();
  await expect(
    main.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', {
      name: 'Year 1 Science',
    }),
  ).toHaveAttribute('href', '/games#year-1-science');
});

test('old library addresses move to the games, and unknown games return a 404', async ({
  page,
  request,
}) => {
  const moved = await request.get(
    '/learn/year-1/science/pushes-pulls/y1-toy-parade',
    { maxRedirects: 0 },
  );
  expect(moved.status()).toBe(301);
  expect(moved.headers().location).toMatch(/\/games\/toy-parade$/);
  const library = await request.get('/learn/year-4/science', {
    maxRedirects: 0,
  });
  expect(library.status()).toBe(301);
  expect(library.headers().location).toMatch(/\/games$/);
  // The old library's front page says where the games went.
  const front = await page.goto('/learn');
  expect(front?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: 'The Learning Library has moved' }),
  ).toBeVisible();
  expect(
    await page.locator('meta[name="robots"]').getAttribute('content'),
  ).toContain('noindex');
  const response = await page.goto('/games/not-a-game');
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'See all games' }).click();
  await expect(
    page.getByRole('heading', { name: 'Science, maths and English games' }),
  ).toBeVisible();
  expect((await page.goto('/unit/U01'))?.status()).toBe(200);
  expect((await page.goto('/lesson/L01'))?.status()).toBe(200);
});

test('learners can add Edexcel, Cambridge, or Sri Lankan National Syllabus to filter games and persist the choice', async ({
  page,
}) => {
  await page.goto('/games');
  const main = page.getByRole('main');
  const syllabus = main.getByRole('group', { name: 'Syllabus options' });

  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(106);
  await expect(
    syllabus.getByRole('button', { name: /All syllabuses/ }),
  ).toHaveAttribute('aria-pressed', 'true');

  const slButton = syllabus.getByRole('button', {
    name: /Sri Lankan National Syllabus/,
  });
  await slButton.click();
  await expect(slButton).toHaveAttribute('aria-pressed', 'true');
  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(102);
  await expect(
    main.getByRole('link', { name: 'Play now: The Key Keepers' }),
  ).toHaveCount(0);

  // Saved syllabus persists across reloads and also filters the homepage.
  await page.reload();
  await expect(slButton).toHaveAttribute('aria-pressed', 'true');
  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(102);

  // Adding Cambridge alongside Sri Lankan National Syllabus widens the games shown.
  const cambridgeButton = syllabus.getByRole('button', { name: /Cambridge/ });
  await cambridgeButton.click();
  await expect(cambridgeButton).toHaveAttribute('aria-pressed', 'true');
  await expect(main.getByRole('link', { name: /^Play / })).toHaveCount(106);

  await page.goto('/');
  await expect(
    page
      .getByRole('group', { name: 'Syllabus options' })
      .getByRole('button', { name: /Sri Lankan National Syllabus/ }),
  ).toHaveAttribute('aria-pressed', 'true');

  // Clearing returns to all syllabuses and removes saved localStorage state.
  await page
    .getByRole('group', { name: 'Syllabus options' })
    .getByRole('button', { name: /All syllabuses/ })
    .click();
  await expect(
    page
      .getByRole('group', { name: 'Syllabus options' })
      .getByRole('button', { name: /All syllabuses/ }),
  ).toHaveAttribute('aria-pressed', 'true');
  expect(
    await page.evaluate(() => localStorage.getItem('studytomy.syllabuses.v1')),
  ).toBeNull();
});

for (const width of [320, 768, 1024, 1440]) {
  test(`games page layout and axe at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/games');
    await expect(
      page.getByRole('heading', { name: 'Science, maths and English games' }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    for (const anchor of await page.getByRole('main').getByRole('link').all())
      expect((await anchor.boundingBox())?.height).toBeGreaterThanOrEqual(24);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
