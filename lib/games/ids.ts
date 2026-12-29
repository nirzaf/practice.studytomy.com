/** Kept separate so the content schema does not load any game content. */
export const GAME_IDS = [
  'plank-bridge',
  'droplet-journey',
  'beam-keeper',
  'greenhouse-rescue',
  'sliding-lab',
] as const;
export type GameId = (typeof GAME_IDS)[number];
