import { expect, test } from 'bun:test';
import { GAME_IDS } from '../games/ids';
import { fileLearningRepository } from './files';
import {
  filterGamePagesByBoards,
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
    'Sri Lanka · Grade 6 English',
    'Sri Lanka · Grade 6 Maths',
    'Sri Lanka · Grade 6 Science',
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

test('games can be filtered by Edexcel, Cambridge, and Sri Lankan National Syllabus', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const pages = gamePages(catalogue);
  expect(filterGamePagesByBoards(pages, [])).toHaveLength(GAME_IDS.length);

  const edexcel = filterGamePagesByBoards(pages, ['edexcel-iprimary']);
  const cambridge = filterGamePagesByBoards(pages, ['cambridge-primary']);
  const sriLanka = filterGamePagesByBoards(pages, ['sri-lanka-national']);

  expect(edexcel).toHaveLength(25);
  expect(cambridge).toHaveLength(24);
  expect(sriLanka).toHaveLength(25);
  expect(cambridge.some((page) => page.gameId === 'life-nursery')).toBe(false);
  expect(sriLanka.some((page) => page.gameId === 'key-keepers')).toBe(false);
  expect(sriLanka.some((page) => page.gameId === 'life-nursery')).toBe(true);
  expect(sriLanka.some((page) => page.gameId === 'mosaic-ferry')).toBe(true);
  expect(sriLanka.some((page) => page.gameId === 'rainline-radio')).toBe(true);

  const combined = filterGamePagesByBoards(pages, [
    'cambridge-primary',
    'sri-lanka-national',
  ]);
  expect(combined).toHaveLength(29);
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
