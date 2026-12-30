import { tab } from '@/lib/progress/tab';
import type { GameId } from './ids';
import type { GameDefinition } from './types';
import { earnedBadges, sessionXp, skillStatus, type Session } from './engine';

/** Saved in the tab and optionally projected to the signed-in profile. It never changes lesson completion. */
export interface GameSave {
  readonly schemaVersion: 1;
  readonly bestXp: number;
  readonly finishes: number;
  readonly badges: readonly string[];
  /** Skills to revisit in the next game. */
  readonly revise: readonly string[];
}

export const emptySave: GameSave = {
  schemaVersion: 1,
  bestXp: 0,
  finishes: 0,
  badges: [],
  revise: [],
};

const key = (id: GameId) => `studytomy.games.v1.${id}`;
const count = (value: unknown) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
    ? value
    : 0;

export function decodeSave(input: unknown, game: GameDefinition): GameSave {
  if (input === null || typeof input !== 'object') return emptySave;
  const value: Record<string, unknown> = Object.fromEntries(
    Object.entries(input),
  );
  if (value.schemaVersion !== 1) return emptySave;
  const known = (list: unknown, allowed: readonly string[]) =>
    Array.isArray(list) ? allowed.filter((item) => list.includes(item)) : [];
  return {
    schemaVersion: 1,
    bestXp: count(value.bestXp),
    finishes: count(value.finishes),
    badges: known(value.badges, Object.values(game.badges)),
    revise: known(
      value.revise,
      game.skills.map(({ id }) => id),
    ),
  };
}

export function finishGame(
  game: GameDefinition,
  previous: GameSave,
  session: Session,
  options: { readonly bonus?: boolean } = {},
): GameSave {
  const badges = new Set([...previous.badges, ...earnedBadges(game, session)]);
  return {
    schemaVersion: 1,
    bestXp: Math.max(previous.bestXp, sessionXp(session)),
    // The main mission counts once per run; a bonus return does not add another.
    finishes: previous.finishes + (options.bonus ? 0 : 1),
    badges: Object.values(game.badges).filter((badge) => badges.has(badge)),
    revise: game.skills
      .filter(({ id }) => skillStatus(game, session, id) !== 'secure')
      .map(({ id }) => id),
  };
}

export function loadSave(game: GameDefinition): GameSave {
  try {
    return decodeSave(JSON.parse(tab.getItem(key(game.id)) ?? 'null'), game);
  } catch {
    return emptySave;
  }
}

/** Returns false when the browser will not store anything. */
export function storeSave(id: GameId, save: GameSave): boolean {
  try {
    tab.setItem(key(id), JSON.stringify(save));
    window.dispatchEvent(new Event('studytomy-progress-write'));
    return true;
  } catch {
    return false;
  }
}
