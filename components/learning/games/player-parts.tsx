/**
 * Pieces shared by the scored game player and the unscored ending practice,
 * so both draw the same picture, 3D view and controls.
 */
import {
  Suspense,
  lazy,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentType,
} from 'react';
import { Minus, Plus } from 'lucide-react';
import type {
  Control,
  GameDefinition,
  Level,
  Setup,
  Value,
} from '@/lib/games/types';
import type { Session } from '@/lib/games/engine';
import type { Model3D } from '@/lib/three-d/model';
import { LearningButton } from '../primitives';
import { canShow3D } from './can-show-3d';
import type { ModelProps, SceneProps } from './scene-kit';

const Stage3D = lazy(() =>
  import('./stage-3d').then(({ Stage3D }) => ({ default: Stage3D })),
);

export function ControlInput({
  control,
  value,
  disabled,
  onSet,
}: {
  control: Control;
  value: Value;
  disabled: boolean;
  onSet: (value: Value) => void;
}) {
  const label = useId();
  if (control.kind === 'choice')
    return (
      <div className="ls-game-control" role="group" aria-labelledby={label}>
        <strong id={label}>{control.label}</strong>
        <div className="ls-viewer-controls">
          {control.options.map((option) => (
            <LearningButton
              key={option.value}
              variant="secondary"
              aria-pressed={value === option.value}
              disabled={disabled}
              onClick={() => onSet(option.value)}
            >
              {option.label}
            </LearningButton>
          ))}
        </div>
      </div>
    );
  const current = Number(value);
  const move = (by: number) =>
    onSet(Math.min(control.max, Math.max(control.min, current + by)));
  return (
    <div className="ls-game-control">
      <label htmlFor={label}>
        <strong>
          {control.label}: {current}
          {control.unit}
        </strong>
      </label>
      <div className="ls-game-range">
        <LearningButton
          variant="secondary"
          aria-label={`${control.label}: less`}
          disabled={disabled || current <= control.min}
          onClick={() => move(-control.step)}
        >
          <Minus size={20} aria-hidden="true" />
        </LearningButton>
        <input
          id={label}
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={current}
          aria-valuetext={`${current}${control.unit}`}
          disabled={disabled}
          onChange={(event) => onSet(Number(event.currentTarget.value))}
        />
        <LearningButton
          variant="secondary"
          aria-label={`${control.label}: more`}
          disabled={disabled || current >= control.max}
          onClick={() => move(control.step)}
        >
          <Plus size={20} aria-hidden="true" />
        </LearningButton>
      </div>
    </div>
  );
}

const VIEW_KEY = 'studytomy:game-view';

/** Remembers whether the learner prefers the 3D view, where it is offered. */
export function use3DView(offered: boolean) {
  const [state, setState] = useState<{
    possible: boolean;
    on: boolean;
    problem: string | null;
  }>({ possible: false, on: false, problem: null });
  useEffect(() => {
    if (!offered || !canShow3D()) return;
    let on = false;
    try {
      on = localStorage.getItem(VIEW_KEY) === '3d';
    } catch {
      on = false;
    }
    // The browser is only known after the first render.
    setState({ possible: true, on, problem: null });
  }, [offered]);
  const choose = (on: boolean) => {
    try {
      localStorage.setItem(VIEW_KEY, on ? '3d' : 'flat');
    } catch {
      // The choice still applies to this visit.
    }
    setState((now) => ({ ...now, on, problem: null }));
  };
  const fail = (problem: string) =>
    setState((now) => ({ ...now, on: false, problem }));
  return { ...state, choose, fail };
}

export type View3D = ReturnType<typeof use3DView>;

/** The level’s picture: the flat scene, or the 3D model when it is on. */
export function SceneFigure({
  game,
  Scene,
  model,
  view,
  level,
  setup,
  outcome,
  misconception,
  supported,
  runs,
  onSet,
}: {
  game: GameDefinition;
  Scene: ComponentType<SceneProps>;
  model?: (props: ModelProps) => Model3D;
  view: View3D;
  level: Level;
  setup: Setup;
  outcome: Session['outcome'];
  misconception: string | null;
  supported: boolean;
  runs: number;
  onSet: (key: string, value: Value) => void;
}) {
  const shape = useMemo(
    () => (model ? model({ level, setup, outcome }) : null),
    [model, level, setup, outcome],
  );
  const description = game.describe(level, setup);
  return (
    <figure>
      {view.possible && (
        <div className="ls-game-view" role="group" aria-label="Picture">
          <LearningButton
            variant="secondary"
            aria-pressed={!view.on}
            onClick={() => view.choose(false)}
          >
            Flat picture
          </LearningButton>
          <LearningButton
            variant="secondary"
            aria-pressed={view.on}
            onClick={() => view.choose(true)}
          >
            3D model
          </LearningButton>
        </div>
      )}
      {view.problem && (
        <p className="ls-game-3d-status" role="status">
          {view.problem} Showing the flat picture instead.
        </p>
      )}
      {view.on && shape && (
        <Suspense
          fallback={<p className="ls-game-3d-status">Loading the 3D view…</p>}
        >
          <Stage3D model={shape} label={description} onFail={view.fail} />
        </Suspense>
      )}
      <svg
        key={level.id}
        viewBox="0 0 480 260"
        className="ls-game-scene"
        aria-hidden="true"
        style={view.on && shape ? { display: 'none' } : undefined}
      >
        <Scene
          level={level}
          setup={setup}
          outcome={outcome}
          misconception={misconception}
          onSet={onSet}
          supported={supported}
          runs={runs}
        />
      </svg>
      <figcaption>{description}</figcaption>
    </figure>
  );
}
