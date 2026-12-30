import { use, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Award, Lightbulb, Volume2, VolumeX } from 'lucide-react';
import type { GameId } from '@/lib/games/ids';
import {
  SUPPORT_AFTER,
  currentLevel,
  earnedBadges,
  levelById,
  newSession,
  reduce,
  sessionXp,
  skillStatus,
  type Action,
  type Session,
  type SkillStatus,
} from '@/lib/games/engine';
import { capturedEnding, successLine } from '@/lib/games/ending';
import { finishGame, loadSave, storeSave } from '@/lib/games/save';
import { STAGE_NAMES, type Setup, type Value } from '@/lib/games/types';
import { LearningButton, LearningCallout, LearningCard } from '../primitives';
import { useLocalSpeech } from '../local-speech';
import { GuidePicture } from './guides';
import { loadGame, type LoadedGame } from './load';
import { playNote, playTone } from './sound';
import { ControlInput, SceneFigure, use3DView } from './player-parts';
import { EndingOffer, EndingPractice } from './ending-practice';
import { useGuideTask } from '../../guide/guide-provider';
import { audienceForGame } from '@/lib/guide/copy';
import './game.css';

const statusLabels: Record<SkillStatus, string> = {
  new: 'Not started',
  growing: 'Growing: we will practise this again next time',
  secure: 'Secure: you did this by yourself more than once',
};

interface PlayerProps {
  /** False while another learning mode is on screen. */
  active: boolean;
}

/** Waits for one game to load. Render it inside a Suspense boundary. */
export function GamePlayer({
  gameId,
  active,
}: PlayerProps & { gameId: GameId }) {
  const { game, Scene, model } = use(loadGame(gameId));
  return (
    <LoadedPlayer game={game} Scene={Scene} model={model} active={active} />
  );
}

function LoadedPlayer({
  game,
  Scene,
  model,
  active,
}: PlayerProps & LoadedGame) {
  const [session, dispatch] = useReducer(
    (state: Session, action: Action) => reduce(game, state, action),
    newSession,
  );
  const [save, setSave] = useState(() => loadSave(game));
  const [stored, setStored] = useState(true);
  const [sound, setSound] = useState(true);
  const [finaleSetup, setFinaleSetup] = useState<Setup | null>(null);
  const [compare, setCompare] = useState<{
    active: boolean;
    setup: Setup;
    outcome: 'none' | 'same' | 'try-again' | 'solved';
    misconception: string | null;
  }>({ active: false, setup: {}, outcome: 'none', misconception: null });
  const heading = useRef<HTMLHeadingElement>(null);
  const speech = useLocalSpeech();
  const { stop } = speech;
  const level = currentLevel(game, session);
  const finaleLevel = game.levels.find((item) => item.stage === 7);
  const view = use3DView(!!model);
  // The learner's own solved finale, for the unscored ending comparison at
  // recap. It lives in memory for this run only.
  const [ending, setEnding] = useState<Setup | null>(null);
  const [comparing, setComparing] = useState<'offer' | 'open' | 'closed'>(
    'offer',
  );
  const lastComparing = useRef(comparing);
  const place = `${session.phase}-${session.index}-${compare.active}`;
  const lastPlace = useRef(place);
  const controlsRef = useRef<HTMLDivElement>(null);
  // Tells Tomy, the site's guide, about the level, so it can nudge and
  // offer this level's own hints when the learner seems stuck.
  const guideTask = useMemo(
    () =>
      active && level
        ? {
            key: `${game.id}:${session.index}:${level.id}`,
            kind: 'game' as const,
            audience: audienceForGame(game.id),
            action: game.testLabel,
            solved: session.outcome === 'solved',
            wrongStreak: session.unsuccessful,
            afterMistake: session.outcome === 'try-again',
            clues: level.hints,
            cluesShown: session.hints,
            showClue: () => dispatch({ type: 'hint' }),
            anchor: controlsRef,
            support:
              game.id === 'plank-bridge'
                ? { lesson: 'L17', game: 'bridge' as const }
                : game.id === 'circuit-town'
                  ? {
                      game: 'circuits' as const,
                      note: 'Trace the path back to the battery. Can you spot a gap?',
                    }
                  : {
                      note:
                        session.outcome === 'solved'
                          ? 'Try the next level and predict the result before testing.'
                          : undefined,
                    },
          }
        : null,
    [
      active,
      level,
      game.id,
      game.testLabel,
      session.index,
      session.outcome,
      session.unsuccessful,
      session.hints,
    ],
  );
  useGuideTask(guideTask);

  useEffect(() => {
    if (lastPlace.current === place) return;
    lastPlace.current = place;
    stop();
    heading.current?.focus();
  }, [place, stop]);

  useEffect(() => {
    if (!active) stop();
  }, [active, stop]);

  // Coming back from the ending practice, or closing its offer, returns
  // focus to the results.
  useEffect(() => {
    if (lastComparing.current === comparing) return;
    lastComparing.current = comparing;
    if (comparing !== 'open') heading.current?.focus();
  }, [comparing]);

  const start = () => {
    setEnding(null);
    setComparing('offer');
    setFinaleSetup(null);
    setCompare({
      active: false,
      setup: {},
      outcome: 'none',
      misconception: null,
    });
    dispatch({ type: 'start', revise: save.revise });
  };

  const test = () => {
    const next = reduce(game, session, { type: 'test' });
    // Keep the actual ending now, before a later review replaces the scene.
    const solvedEnding = capturedEnding(game, session, next);
    if (solvedEnding) setEnding(solvedEnding);
    if (sound && (next.outcome === 'solved' || next.outcome === 'try-again')) {
      const note = level && game.tone?.(level, session.setup);
      if (note) playNote(note.frequency, note.volume);
      playTone(next.outcome, note ? 0.8 : 0);
    }
    if (next.outcome === 'solved' && level?.stage === 7) {
      setFinaleSetup(session.setup);
    }
    dispatch({ type: 'test' });
  };
  const next = () => {
    const after = reduce(game, session, { type: 'next' });
    if (after.phase === 'recap') {
      const updated = finishGame(game, save, after, {
        countFinish: level?.stage !== 8,
      });
      setSave(updated);
      setStored(storeSave(game.id, updated));
    }
    dispatch({ type: 'next' });
  };
  const listen = (text: string) =>
    speech.available && (
      <LearningButton
        variant="secondary"
        onClick={() =>
          speech.speaking
            ? stop()
            : speech.speak(
                text,
                0.95,
                () => {},
                () => {},
              )
        }
      >
        {speech.speaking ? 'Stop reading' : 'Read to me'}
      </LearningButton>
    );

  if (session.phase === 'intro') {
    const revise = game.skills.filter(({ id }) => save.revise.includes(id));
    return (
      <LearningCard className="ls-game">
        <h3>{game.title}</h3>
        <div className="ls-game-says">
          <GuidePicture game={game.id} />
          <div className="ls-game-speech">
            <strong>{game.guide.name}</strong>
            {game.intro.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <p className="ls-game-task">Your mission: {game.mission}</p>
        <p>There is no timer. You can test as many ideas as you like.</p>
        {save.finishes > 0 && (
          <p>
            Your personal best is {save.bestXp} XP.
            {revise.length > 0 &&
              ` This time we will practise again: ${revise
                .map(({ label }) => label.toLowerCase())
                .join('; ')}.`}
          </p>
        )}
        {game.invitation && <p className="ls-game-invite">{game.invitation}</p>}
        <div className="ls-viewer-controls">
          <LearningButton onClick={start}>Start the game</LearningButton>
          {listen([...game.intro, game.mission].join(' '))}
        </div>
      </LearningCard>
    );
  }

  if (!level && ending && game.ending && comparing === 'open')
    return (
      <EndingPractice
        game={game}
        Scene={Scene}
        model={model}
        view={view}
        solved={ending}
        sound={sound}
        active={active}
        onBack={() => setComparing('offer')}
      />
    );

  if (!level) {
    const compareConfig = game.compareEndings;
    if (compareConfig && compare.active && finaleLevel && finaleSetup) {
      const locked = new Set(compareConfig.lockedKeys ?? []);
      const compareControls = game.controls(finaleLevel, compare.setup);
      const setCompareValue = (key: string, value: Value) => {
        if (locked.has(key)) return;
        const nextSetup = { ...compare.setup, [key]: value };
        setCompare({
          active: true,
          setup: game.settle ? game.settle(finaleLevel, nextSetup) : nextSetup,
          outcome: 'none',
          misconception: null,
        });
      };
      const testCompare = () => {
        const verdict = game.evaluate(finaleLevel, compare.setup);
        if (!verdict.ok) {
          if (sound) playTone('try-again', 0);
          setCompare((now) => ({
            ...now,
            outcome: 'try-again',
            misconception: verdict.misconception,
          }));
          return;
        }
        if (!compareConfig.isDifferent(finaleSetup, compare.setup)) {
          setCompare((now) => ({
            ...now,
            outcome: 'same',
            misconception: null,
          }));
          return;
        }
        if (sound) playTone('solved', 0);
        setCompare((now) => ({
          ...now,
          outcome: 'solved',
          misconception: null,
        }));
      };
      const firstSummary = compareConfig.describeEnding
        ? compareConfig.describeEnding(finaleLevel, finaleSetup)
        : game.successLine
          ? game.successLine(finaleLevel, finaleSetup)
          : game.describe(finaleLevel, finaleSetup);
      const secondSummary = compareConfig.describeEnding
        ? compareConfig.describeEnding(finaleLevel, compare.setup)
        : game.successLine
          ? game.successLine(finaleLevel, compare.setup)
          : game.describe(finaleLevel, compare.setup);
      return (
        <LearningCard className="ls-game">
          <div className="ls-game-bar">
            <h3>{game.title}</h3>
            <strong>Unscored exploration</strong>
          </div>
          <h4 ref={heading} tabIndex={-1}>
            {compareConfig.buttonLabel}
          </h4>
          <p className="ls-game-task">{compareConfig.prompt}</p>
          <figure>
            <svg
              key={`${finaleLevel.id}-compare`}
              viewBox="0 0 480 260"
              className="ls-game-scene"
              aria-hidden="true"
            >
              <Scene
                level={finaleLevel}
                setup={compare.setup}
                outcome={
                  compare.outcome === 'solved'
                    ? 'solved'
                    : compare.outcome === 'try-again'
                      ? 'try-again'
                      : 'none'
                }
                misconception={compare.misconception}
                onSet={setCompareValue}
                supported={false}
                runs={compare.outcome === 'none' ? 0 : 1}
              />
            </svg>
            <figcaption>{game.describe(finaleLevel, compare.setup)}</figcaption>
          </figure>
          <div className="ls-game-controls">
            {compareControls.map((control) => (
              <ControlInput
                key={`compare-${control.key}`}
                control={control}
                value={compare.setup[control.key]}
                disabled={locked.has(control.key)}
                onSet={(value) => setCompareValue(control.key, value)}
              />
            ))}
          </div>
          <div role="status" className="ls-viewer-stack">
            {compare.outcome === 'solved' && (
              <>
                <LearningCallout
                  tone="success"
                  title="Second valid ending found"
                >
                  {game.successLine
                    ? game.successLine(finaleLevel, compare.setup)
                    : finaleLevel.success}
                </LearningCallout>
                <div className="ls-game-compare-grid">
                  <div className="ls-game-compare-card">
                    <strong>Your first ending</strong>
                    <p>{firstSummary}</p>
                  </div>
                  <div className="ls-game-compare-card">
                    <strong>Another valid ending</strong>
                    <p>{secondSummary}</p>
                  </div>
                </div>
                <LearningCallout title="Think about this">
                  {compareConfig.reflection}
                </LearningCallout>
              </>
            )}
            {compare.outcome === 'same' && (
              <LearningCallout title="Matches your first ending">
                That setup works, and it matches the ending you already found.
                Change the setup to find another valid ending.
              </LearningCallout>
            )}
            {compare.outcome === 'try-again' && compare.misconception && (
              <LearningCallout
                tone="attention"
                title="Good test. Let’s look closer."
              >
                {game.misconceptions[compare.misconception]}
              </LearningCallout>
            )}
          </div>
          <div className="ls-viewer-controls">
            <LearningButton onClick={testCompare}>
              {game.testLabel}
            </LearningButton>
            <LearningButton
              variant="secondary"
              onClick={() => setCompare((now) => ({ ...now, active: false }))}
            >
              Back to summary
            </LearningButton>
          </div>
        </LearningCard>
      );
    }

    const badges = earnedBadges(game, session);
    const secure = badges.includes(game.badges.secure);
    const independentCore = game.levels.filter(
      ({ id }) => session.results[id]?.independent,
    ).length;
    const openCompare = () => {
      if (!compareConfig || !finaleLevel || !finaleSetup) return;
      const startSetup: Record<string, Value> = compareConfig.initialSetup
        ? { ...compareConfig.initialSetup(finaleSetup, finaleLevel) }
        : { ...finaleLevel.start };
      for (const key of compareConfig.lockedKeys ?? []) {
        if (key in finaleSetup) startSetup[key] = finaleSetup[key];
      }
      setCompare({
        active: true,
        setup: startSetup,
        outcome: 'none',
        misconception: null,
      });
    };
    return (
      <LearningCard className="ls-game">
        <h3>{game.title}</h3>
        <h4 ref={heading} tabIndex={-1}>
          Mission complete!
        </h4>
        <p>
          You earned {sessionXp(session)} XP and collected{' '}
          {Object.keys(session.results).length} {game.collectible}s (
          {independentCore} of {game.levels.length} core challenges solved on
          the first try without hints). Your personal best is {save.bestXp} XP.
        </p>
        <div
          className="ls-viewer-controls"
          role="group"
          aria-label="Badges earned"
        >
          {badges.map((badge) => (
            <span key={badge} className="ls-subject">
              <Award aria-hidden="true" />
              {badge}
            </span>
          ))}
        </div>
        {ending && game.ending && comparing === 'offer' && (
          <EndingOffer
            game={game}
            Scene={Scene}
            solved={ending}
            onCompare={() => setComparing('open')}
            onFinish={() => setComparing('closed')}
          />
        )}
        <strong>Your skills</strong>
        <ul className="ls-game-list">
          {game.skills.map((skill) => (
            <li key={skill.id}>
              {skill.label}.{' '}
              {statusLabels[skillStatus(game, session, skill.id)]}.
            </li>
          ))}
        </ul>
        <strong>What we found out</strong>
        <ul className="ls-game-list">
          {game.recap.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {!stored && (
          <p role="status">
            This browser couldn’t save your badges. They will only be kept while
            this page is open.
          </p>
        )}
        <div className="ls-viewer-controls">
          {secure && !session.queue.includes(game.bonus.id) && (
            <LearningButton onClick={() => dispatch({ type: 'bonus' })}>
              Try the bonus mission
            </LearningButton>
          )}
          {compareConfig && finaleLevel && finaleSetup && (
            <LearningButton variant="secondary" onClick={openCompare}>
              {compareConfig.buttonLabel}
            </LearningButton>
          )}
          <LearningButton variant="secondary" onClick={start}>
            Play again
          </LearningButton>
        </div>
      </LearningCard>
    );
  }

  const solved = session.outcome === 'solved';
  const supported = !solved && session.unsuccessful >= SUPPORT_AFTER;
  return (
    <LearningCard className="ls-game">
      <div className="ls-game-bar">
        <h3>{game.title}</h3>
        <div className="ls-viewer-controls">
          <strong>{sessionXp(session)} XP</strong>
          <LearningButton
            variant="secondary"
            aria-pressed={sound}
            onClick={() => setSound((on) => !on)}
          >
            {sound ? (
              <Volume2 size={20} aria-hidden="true" />
            ) : (
              <VolumeX size={20} aria-hidden="true" />
            )}
            Sound
          </LearningButton>
        </div>
      </div>
      <ol className="ls-game-map" aria-label="Progress map">
        {session.queue.map((id, i) => {
          const state =
            id in session.results
              ? 'done'
              : i === session.index
                ? 'now'
                : 'later';
          return (
            <li
              key={id}
              data-state={state}
              aria-current={i === session.index ? 'step' : undefined}
            >
              <span aria-hidden="true">{state === 'done' ? '✓' : i + 1}</span>
              <span className="sr-only">
                {levelById(game, id).name}
                {state === 'done' ? ', complete' : ''}
              </span>
            </li>
          );
        })}
      </ol>
      <div>
        <p>{STAGE_NAMES[level.stage]}</p>
        <h4 ref={heading} tabIndex={-1}>
          {level.name}
        </h4>
      </div>
      <div className="ls-game-says">
        <GuidePicture game={game.id} />
        <div className="ls-game-speech">
          <strong>{game.guide.name}</strong>
          <p>{level.story}</p>
        </div>
      </div>
      <p className="ls-game-task">{level.task}</p>
      <SceneFigure
        game={game}
        Scene={Scene}
        model={model}
        view={view}
        level={level}
        setup={session.setup}
        outcome={session.outcome}
        misconception={session.misconception}
        supported={supported}
        runs={session.runs}
        onSet={(key, value) => dispatch({ type: 'set', key, value })}
      />
      <div className="ls-game-controls" ref={controlsRef}>
        {game.controls(level, session.setup).map((control) => (
          <ControlInput
            key={`${level.id}-${control.key}`}
            control={control}
            value={session.setup[control.key]}
            disabled={solved}
            onSet={(value) =>
              dispatch({ type: 'set', key: control.key, value })
            }
          />
        ))}
      </div>
      <div role="status" className="ls-viewer-stack">
        {solved && (
          <LearningCallout tone="success" title="It works!">
            {successLine(game, level, session.setup)}
          </LearningCallout>
        )}
        {session.outcome === 'try-again' && session.misconception && (
          <LearningCallout
            tone="attention"
            title="Good test. Let’s look closer."
          >
            {game.misconceptions[session.misconception]}
          </LearningCallout>
        )}
        {session.outcome === 'unchanged' && (
          <LearningCallout title="Same setup">
            You’ve just tested this one. Change something, then test again.
          </LearningCallout>
        )}
        {supported && (
          <LearningCallout title="Another way to picture it">
            {level.support}
          </LearningCallout>
        )}
        {session.hints > 0 && !solved && (
          <div>
            <strong>Hints</strong>
            <ol className="ls-game-list">
              {level.hints.slice(0, session.hints).map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <div className="ls-viewer-controls">
        {solved ? (
          <LearningButton onClick={next}>
            {session.index + 1 < session.queue.length
              ? 'Next level'
              : 'Finish the mission'}
          </LearningButton>
        ) : (
          <>
            <LearningButton onClick={test}>{game.testLabel}</LearningButton>
            <LearningButton
              variant="secondary"
              disabled={session.hints >= level.hints.length}
              onClick={() => dispatch({ type: 'hint' })}
            >
              <Lightbulb size={20} aria-hidden="true" />
              Hint
            </LearningButton>
          </>
        )}
        {listen(`${level.story} ${level.task}`)}
      </div>
    </LearningCard>
  );
}
