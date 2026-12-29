import { expect, test } from 'bun:test';
import { GAME_IDS } from '../games/ids';
import { fileLearningRepository } from './files';
import {
  gameHref,
  gamePageForPath,
  gamePages,
  groupAnchor,
} from './game-pages';

test('every game has one page, grouped by year then subject, Grade 1 first', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const pages = gamePages(catalogue);
  expect(pages.map((page) => page.gameId).sort()).toEqual([...GAME_IDS].sort());
  expect([...new Set(pages.map((page) => page.group))]).toEqual([
    'Year 1 Science',
    'Year 4 Maths',
    'Year 4 Science',
    'Year 5 Maths',
    'Year 5 Science',
  ]);
  expect(
    pages.filter((page) => page.gradeLevel === 1).map((page) => page.title),
  ).toEqual([
    'The Garden of Discovery',
    'The Travelling Workshop',
    'The Lighthouse Letter',
    'Pip’s Moving Toy Parade',
  ]);
  expect(gameHref('toy-parade')).toBe('/games/toy-parade');
  expect(groupAnchor('Year 1 Science')).toBe('year-1-science');
});

test('old library addresses for a game lesson lead to its game page', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  expect(
    gamePageForPath(catalogue, 'year-1/science/pushes-pulls/y1-toy-parade')
      ?.gameId,
  ).toBe('toy-parade');
  expect(
    gamePageForPath(
      catalogue,
      'edexcel-iprimary/grade-1/science/pushes-pulls/y1-toy-parade',
    )?.gameId,
  ).toBe('toy-parade');
  expect(gamePageForPath(catalogue, 'year-4/science')).toBeUndefined();
  expect(
    gamePageForPath(
      catalogue,
      'stage-4/science/skeleton/s4-cambridge-skeleton-muscles',
    ),
  ).toBeUndefined();
});
