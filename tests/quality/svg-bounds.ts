import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import type { GameId } from '../../lib/games/ids';
// Compare glyph bounds after SVG transforms, including tilted scales and
// supported views. DOM overflow on the surrounding page misses clipped text.
export async function svgBounds(page: Page, id: GameId): Promise<string[]> {
  const renderer = fileURLToPath(new URL('./render-game.ts', import.meta.url));
  const frames = execFileSync('bun', [renderer, id], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (!frames.includes('<svg')) throw new Error('Missing frames for ' + id);
  await page.setContent(
    '<style>*{animation:none!important;transition:none!important}body{font-family:Arial}</style>' +
      frames,
  );
  return page.evaluate(() => {
    const issues: string[] = [];
    for (const svg of document.querySelectorAll('body>svg')) {
      const frame = svg.getBoundingClientRect();
      const labels = [...svg.querySelectorAll('text')]
        .filter((label) => {
          for (let el: Element | null = label; el; el = el.parentElement)
            if (getComputedStyle(el).opacity === '0') return false;
          return true;
        })
        .map((label) => ({
          text: label.textContent,
          rect: label.getBoundingClientRect(),
        }));
      for (const [i, { text, rect: b }] of labels.entries()) {
        if (
          b.left < frame.left - 2 ||
          b.right > frame.right + 2 ||
          b.top < frame.top - 3 ||
          b.bottom > frame.bottom + 2
        )
          issues.push(svg.id + ' clips ' + text);
        for (const { text: other, rect: r } of labels.slice(i + 1)) {
          const width = Math.min(b.right, r.right) - Math.max(b.left, r.left);
          const height = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
          // Rotated text and font ascenders can share some empty space.
          if (
            width > 0 &&
            height > 0 &&
            width * height >
              Math.min(b.width * b.height, r.width * r.height) / 3
          )
            issues.push(svg.id + ' overlaps ' + text + ' and ' + other);
        }
      }
    }
    return issues;
  });
}
