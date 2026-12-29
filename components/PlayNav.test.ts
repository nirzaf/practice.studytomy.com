import { expect, test } from 'bun:test';
import { NAV_LINKS, currentLink } from './PlayNav';

test('the top navigation has no dead home link, and marks the section a learner is in', () => {
  expect(NAV_LINKS.map((link) => link.href)).not.toContain('/');
  expect(NAV_LINKS.map((link) => link.label)).toEqual([
    'Library',
    'Subjects',
    'Games',
    'Challenges',
    'My progress',
  ]);
  expect(currentLink('/learn', '')).toBe('/learn');
  expect(currentLink('/learn/year-1/science', '')).toBe('/learn');
  expect(currentLink('/discover/type-game', '')).toBe('/discover/type-game');
  expect(currentLink('/progress', '')).toBe('/progress');
  expect(currentLink('/', '#challenges')).toBe('/#challenges');
  expect(currentLink('/', '')).toBeUndefined();
  expect(currentLink('/learning', '')).toBeUndefined();
});
