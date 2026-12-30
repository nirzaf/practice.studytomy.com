import { expect, test } from '@playwright/test';
import { GAME_IDS } from '../../lib/games/ids';
import { svgBounds } from './svg-bounds';

for (const id of GAME_IDS) {
  test(
    id + ' · scene labels stay inside the picture without crowding',
    async ({ page }) => {
      expect(await svgBounds(page, id)).toEqual([]);
    },
  );
}
