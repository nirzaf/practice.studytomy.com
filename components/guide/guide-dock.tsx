import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  Bell,
  BellOff,
  Eye,
  Lightbulb,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GUIDE_NAME, buttonLabels } from '@/lib/guide/copy';
import type { GuideMood } from '@/lib/guide/pose';
import {
  pickTrick,
  TRICK_MS,
  type Reaction,
  type Trick,
} from '@/lib/guide/reaction';
import { useTomyPosition } from './tomy-position';
import { useTomyVoice } from './tomy-voice';
import type { GuideDockProps } from './guide-provider';
import { TomyFigure } from './tomy-figure';
import { NarrationTools, SpokenText } from '@/packages/tomy/narration';
import { NextIdeas } from './guide-next';
import { useClearance, useIdleTime } from '@/packages/tomy/clearance';
import { register, expression, moods } from '@/packages/tomy/core';
import './guide.css';

const FLIGHT_MS = 700;
/** Tomy never lands on anything a learner could press, type in or drag. */
const INTERACTIVE =
  'a[href], button, input, select, textarea, [role="slider"], [tabindex]:not([tabindex="-1"])';
const EDGE = 16;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

interface Flight {
  readonly x: number;
  readonly y: number;
  readonly dir: -1 | 1;
}

/**
 * Finds a spot up the right-hand side of the screen, level with the activity,
 * where Tomy and its message cover nothing the learner might use. Returns
 * null when the best spot is home.
 */
function flightTarget(
  anchor: HTMLElement,
  dock: HTMLElement,
  avatar: HTMLElement,
  bubble: HTMLElement | null,
): Flight | null {
  if (window.innerWidth < 1024) return null;
  const spot = anchor.getBoundingClientRect();
  if (spot.bottom < 0 || spot.top > window.innerHeight) return null;
  const size = avatar.offsetWidth;
  const width = Math.max(size, bubble?.offsetWidth ?? 0);
  const height = size + 8 + (bubble?.offsetHeight ?? 0);
  const home = window.innerHeight - EDGE;
  const right = window.innerWidth - EDGE;
  const blockers = [...document.querySelectorAll(INTERACTIVE)]
    .filter((element) => !dock.contains(element))
    .map((element) => element.getBoundingClientRect())
    .filter((box) => box.width > 0 && box.height > 0);
  // Candidate places for the bottom of Tomy: level with the activity's
  // middle, just above it, then just below it.
  const bottoms = [
    spot.top + Math.min(spot.height, 240) / 2 + size / 2,
    spot.top - 8,
    spot.bottom + 8 + height,
  ];
  for (const bottom of bottoms) {
    const top = bottom - height;
    if (top < EDGE || bottom > home) continue;
    const covers = blockers.some(
      (box) =>
        box.left < right &&
        box.right > right - width &&
        box.top < bottom &&
        box.bottom > top,
    );
    if (covers) continue;
    return Math.abs(bottom - home) < 24
      ? null
      : { x: 0, y: bottom - home, dir: -1 };
  }
  return null;
}

export default function GuideDock({
  task,
  message,
  cheers,
  prefs,
  dockRef,
  onTap,
  onClose,
  onClue,
  onPrefs,
}: GuideDockProps) {
  const reduced = useReducedMotion();
  const avatar = useRef<HTMLButtonElement>(null);
  const bubbleId = useId();
  const moveId = useId();
  const position = useTomyPosition(avatar, prefs.hidden);
  const pinned = !!position.pinned;
  useClearance(
    avatar,
    pinned || prefs.hidden || !!message || position.dragging,
  );
  const idleMs = useIdleTime();
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const lastTrick = useRef<Trick | undefined>(undefined);
  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(null), TRICK_MS);
    return () => window.clearTimeout(timer);
  }, [reaction]);
  const voice = useTomyVoice(!prefs.muted && !prefs.hidden);
  const { speaking, stop } = voice;
  const lines = message
    ? message.title
      ? [message.title, message.text]
      : [message.text]
    : [];
  const [flight, setFlight] = useState<Flight | null>(null);
  const [moving, setMoving] = useState(false);
  const [cheering, setCheering] = useState(false);
  const labels = buttonLabels(message?.audience ?? task?.audience ?? 'older');

  // A cheer for each solved task, even when Tomy is quiet.
  const seenCheers = useRef(cheers);
  useEffect(() => {
    if (cheers === seenCheers.current) return;
    seenCheers.current = cheers;
    setCheering(true);
    const timer = window.setTimeout(() => setCheering(false), 2_400);
    return () => window.clearTimeout(timer);
  }, [cheers]);

  // Flies up beside the activity to point at it, then comes home.
  const anchor = !pinned && message?.anchored ? task?.anchor?.current : null;
  const bubble = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const button = avatar.current;
    const dock = dockRef.current;
    if (!anchor || !button || !dock || reduced) {
      setFlight(null);
      setMoving(false);
      return;
    }
    const target = flightTarget(anchor, dock, button, bubble.current);
    setFlight(target);
    // Tomy shuffles toward the activity even when it has no room to fly.
    setMoving(true);
    const timer = window.setTimeout(() => setMoving(false), FLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [anchor, message?.id, reduced, dockRef]);

  // Scrolling or resizing sends Tomy home, so it never covers the page.
  useEffect(() => {
    if (!flight) return;
    const home = () => setFlight(null);
    window.addEventListener('scroll', home, { passive: true });
    window.addEventListener('resize', home);
    return () => {
      window.removeEventListener('scroll', home);
      window.removeEventListener('resize', home);
    };
  }, [flight]);

  // Auto-read each new message once, even if the device voice list changes.
  const readMessage = useEffectEvent(() => {
    if (message && !prefs.muted && !prefs.hidden && !document.hidden)
      voice.sayUnprompted(lines, message.asked);
  });
  useEffect(() => {
    readMessage();
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      stop();
    };
  }, [message?.id, prefs.muted, prefs.hidden, stop]);

  // Keep greetings and cheers open during a replay.
  useEffect(() => {
    if (
      speaking ||
      !message ||
      message.asked ||
      (message.kind !== 'praise' && message.kind !== 'greet')
    )
      return;
    const timer = window.setTimeout(
      onClose,
      message.kind === 'praise' ? 4_000 : 9_000,
    );
    return () => window.clearTimeout(timer);
  }, [message, speaking, onClose]);

  useEffect(() => {
    if (!message) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', escape);
    const outside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !dockRef.current?.contains(event.target)
      )
        onClose();
    };
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('focusin', outside);
    };
  }, [message, onClose, dockRef]);

  if (prefs.hidden)
    return (
      <div className="tg-dock" ref={dockRef}>
        <button
          type="button"
          className="tg-show"
          onClick={() => onPrefs({ ...prefs, hidden: false })}
        >
          <Eye size={18} aria-hidden="true" />
          Show {GUIDE_NAME}
        </button>
      </div>
    );

  const dir: -1 | 1 =
    position.pinned && position.pinned.dock.left < window.innerWidth / 2
      ? 1
      : (flight?.dir ?? -1);
  const hintAction = {
    capability: 'hint' as const,
    label: message?.clueLabel ?? 'Hint',
    disabled: !task || task.solved || !message?.offerClue,
    run: onClue,
  };
  const guide = register(
    {
      platform: 'practice',
      role: 'visitor',
      assessment: false,
      page: task?.support?.daily ? 'daily' : (task?.kind ?? 'landing'),
      hintsLeft: task ? task.clues.length - task.cluesShown : 0,
    },
    [hintAction],
  );
  const state = expression({
    talking: speaking && !voice.paused,
    loading: voice.loading,
    cheer: cheering,
    help: message?.kind === 'clue',
    mistake: !!message && task?.afterMistake,
    question: message?.kind === 'offer-clue',
    open: !!message,
    idleMs,
    quiet: prefs.quiet,
  });
  const mood: GuideMood =
    position.dragging || moving
      ? 'move'
      : message?.kind === 'greet'
        ? 'wave'
        : message?.kind === 'praise'
          ? 'celebrate'
          : moods[state];
  const spoken = lines.join('. ');

  return (
    <div
      className="tg-dock"
      data-clarity-mask="true"
      data-expression={state}
      data-speaking={speaking}
      ref={dockRef}
      data-flying={!!flight && !pinned}
      data-pinned={pinned}
      data-dragging={position.dragging}
      style={
        position.pinned?.dock ??
        (flight
          ? { transform: `translate(${flight.x}px, ${flight.y}px)` }
          : undefined)
      }
    >
      <button
        ref={avatar}
        type="button"
        className="tg-avatar"
        aria-label={`${GUIDE_NAME}, your helper: ask for help`}
        aria-expanded={!!message}
        aria-controls={bubbleId}
        aria-describedby={moveId}
        title="Tap for a trick and help, or drag to move Tomy"
        data-trick={!reduced ? reaction?.trick : undefined}
        style={{ animationDuration: TRICK_MS + 'ms' }}
        {...position.controls}
        onClick={(event) => {
          if (event.detail && position.wasDragged()) return;
          const trick = pickTrick(lastTrick.current);
          lastTrick.current = trick;
          if (!reduced) setReaction({ trick, start: performance.now() });
          voice.react(trick);
          onTap();
        }}
      >
        <TomyFigure
          mood={mood}
          dir={dir}
          still={reduced}
          active={!reduced}
          mouth={voice.mouth}
          speaking={speaking && !voice.paused}
          reaction={reaction}
        />
        {reaction && !reduced && (
          <span className="tg-sparks" aria-hidden="true" key={reaction.trick}>
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
      </button>
      <span className="sr-only" id={moveId}>
        Drag or use the arrow keys to move Tomy. Press Home to reset.
      </span>
      <div
        style={position.pinned?.bubble}
        ref={bubble}
        id={bubbleId}
        className="tg-bubble"
        hidden={!message}
        data-kind={message?.kind}
      >
        {message && (
          <>
            <p className="tg-name">
              {GUIDE_NAME}
              {message.title && <span>{message.title}</span>}
              <button
                type="button"
                className="tg-link tg-voice"
                aria-label={prefs.muted ? 'Unmute Tomy' : 'Mute Tomy'}
                onClick={() => onPrefs({ ...prefs, muted: !prefs.muted })}
              >
                {prefs.muted ? (
                  <VolumeX size={18} aria-hidden="true" />
                ) : (
                  <Volume2 size={18} aria-hidden="true" />
                )}
                {prefs.muted ? 'Unmute' : 'Mute'}
              </button>
              {pinned && (
                <button
                  type="button"
                  className="tg-link tg-reset"
                  onClick={position.reset}
                  aria-label="Reset position"
                  title="Reset position"
                >
                  <RotateCcw size={17} aria-hidden="true" />
                </button>
              )}
            </p>
            <p className="tg-text">
              <SpokenText
                text={message.text}
                voice={voice}
                skip={message.title?.split(/\s+/).length ?? 0}
              />
            </p>
            {(message.asked || speaking) && <NarrationTools voice={voice} />}
            {message.asked && (
              <NextIdeas key={message.id} support={task?.support} />
            )}
            <div className="tg-actions">
              {message.offerClue && (
                <button
                  type="button"
                  className="tg-button tg-primary"
                  onClick={() => guide.select(hintAction)}
                >
                  <Lightbulb size={18} aria-hidden="true" />
                  {message.clueLabel}
                </button>
              )}
              {voice.available(lines) && (
                <button
                  type="button"
                  className={
                    message.offerClue ? 'tg-button' : 'tg-button tg-primary'
                  }
                  onClick={() => (speaking ? stop() : voice.say(lines))}
                >
                  {speaking ? (
                    <Square size={14} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <Volume2 size={18} aria-hidden="true" />
                  )}
                  {speaking ? 'Stop' : labels.read}
                </button>
              )}
              <button
                type="button"
                className="tg-button tg-close"
                aria-label={`${labels.close}: ${GUIDE_NAME}’s message`}
                onClick={onClose}
              >
                <X size={18} aria-hidden="true" />
                {labels.close}
              </button>
            </div>
            {(message.asked || message.kind === 'greet') && (
              <div className="tg-settings">
                <button
                  type="button"
                  className="tg-link"
                  aria-pressed={prefs.quiet}
                  onClick={() => onPrefs({ ...prefs, quiet: !prefs.quiet })}
                >
                  {prefs.quiet ? (
                    <BellOff size={16} aria-hidden="true" />
                  ) : (
                    <Bell size={16} aria-hidden="true" />
                  )}
                  Only help when I tap
                </button>
                <button
                  type="button"
                  className="tg-link"
                  onClick={() => onPrefs({ ...prefs, hidden: true })}
                >
                  Hide {GUIDE_NAME}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {message ? `${GUIDE_NAME} says: ${spoken}` : ''}
      </p>
    </div>
  );
}
