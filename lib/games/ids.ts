/** Kept separate so the content schema does not load any game content. */
export const GAME_IDS = [
  'plank-bridge',
  'droplet-journey',
  'beam-keeper',
  'greenhouse-rescue',
  'sliding-lab',
  'key-keepers',
  'bone-workshop',
  'sunny-patch',
  'meadow-web',
  'weather-workshop',
  'circuit-town',
  'sound-studio',
  'bloom-valley',
  'life-nursery',
  'salvage-lab',
  'undo-machine',
  'sky-sea-rescue',
  'orbit-station',
  'mixture-mission',
  'skykeepers',
] as const;
export type GameId = (typeof GAME_IDS)[number];
