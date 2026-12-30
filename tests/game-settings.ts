import type { GameDefinition, Level, Setup } from '../lib/games/types';
/** Every setup a learner can reach with the controls. */
export function everySetup(game: GameDefinition, level: Level): Setup[] {
  let setups: Setup[] = [level.start];
  for (const control of game.controls(level, level.start)) {
    const values =
      control.kind === 'choice'
        ? control.options.map(({ value }) => value)
        : Array.from(
            { length: (control.max - control.min) / control.step + 1 },
            (_, i) => control.min + i * control.step,
          );
    setups = setups.flatMap((setup) =>
      values.map((value) => ({ ...setup, [control.key]: value })),
    );
  }
  return setups.map((setup) => game.settle?.(level, setup) ?? setup);
}
