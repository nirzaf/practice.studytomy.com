import type { GameId } from './ids';
import type { GameDefinition } from './types';
import { beamKeeper } from './beam-keeper';
import { dropletJourney } from './droplet-journey';
import { greenhouseRescue } from './greenhouse-rescue';
import { plankBridge } from './plank-bridge';
import { slidingLab } from './sliding-lab';

export const games: Readonly<Record<GameId, GameDefinition>> = {
  'plank-bridge': plankBridge,
  'droplet-journey': dropletJourney,
  'beam-keeper': beamKeeper,
  'greenhouse-rescue': greenhouseRescue,
  'sliding-lab': slidingLab,
};
