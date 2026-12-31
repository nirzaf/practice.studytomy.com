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

/**
 * The same Cartesian product and settle operation as everySetup, lazily.
 * Exhaustive feedback checks need not retain millions of temporary objects.
 */
export function* iterateSetups(
  game: GameDefinition,
  level: Level,
): Generator<Setup> {
  const controls = game.controls(level, level.start).map((control) => ({
    key: control.key,
    values:
      control.kind === 'choice'
        ? control.options.map((o) => o.value)
        : Array.from(
            { length: (control.max - control.min) / control.step + 1 },
            (_, i) => control.min + i * control.step,
          ),
  }));
  const setup = { ...level.start };
  function* walk(index: number): Generator<Setup> {
    if (index === controls.length) {
      const value = { ...setup };
      yield game.settle?.(level, value) ?? value;
      return;
    }
    const { key, values } = controls[index];
    for (const v of values) {
      setup[key] = v;
      yield* walk(index + 1);
    }
  }
  yield* walk(0);
}
