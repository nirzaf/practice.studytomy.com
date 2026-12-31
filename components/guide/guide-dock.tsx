import {
  memo,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type CSSProperties,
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
import { useClearance } from '@/packages/tomy/clearance';
import { useTomyTravel } from '@/packages/tomy/tomy-travel';
import { register, expression, moods } from '@/packages/tomy/core';
import './guide.css';

const HELPER = `${GUIDE_NAME}, your helper`;

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function GuideDock({
  task,
  message,
  cheers,
  idleMs,
  prefs,
  dockRef,
  onTap,
  onClose,
  onClue,
  onPrefs,
}: GuideDockProps) {
  const reduced = useReducedMotion();
  const avatar = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const bubbleId = useId();
  const moveId = useId();
  const position = useTomyPosition(avatar, prefs.hidden);
  const pinned = !!position.pinned;
  const bubble = useRef<HTMLDivElement>(null);
  const shift = useClearance(avatar, pinned || prefs.hidden, {
    view: position.view,
    grab: position.grab,
    bubble,
    open: !!message,
    anchor: !reduced && message?.anchored ? task?.anchor : undefined,
  });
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

  // Auto-read each new message once, even if the device voice list changes.
  const readMessage = useEffectEvent(() => {
    if (message && !prefs.muted && !prefs.hidden && !document.hidden)
      voice.sayUnprompted(lines);
  });
  useEffect(() => {
    readMessage();
    return stop;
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

  const open = !!message;
  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose, dockRef]);

  const restingDir: -1 | 1 =
    position.pinned && position.pinned.dock.left < window.innerWidth / 2
      ? 1
      : -1;
  // Runs on every render, hidden or not, so hooks keep their order.
  const spot = position.pinned
    ? `${position.pinned.dock.left},${position.pinned.dock.top}`
    : `auto:${shift.x},${shift.y}`;
  const travel = useTomyTravel(dockRef, body, avatar, {
    spot: `${spot}@${position.view?.width}x${position.view?.height}`,
    off: prefs.hidden,
    suspended: position.dragging,
    reduced,
    dir: restingDir,
  });
  const travelling = !!travel && travel.plan.kind !== 'fade';

  if (prefs.hidden)
    return (
      <aside className="tg-dock" aria-label={HELPER} ref={dockRef}>
        <button
          type="button"
          className="tg-show"
          onClick={() => onPrefs({ ...prefs, hidden: false })}
        >
          <Eye size={18} aria-hidden="true" />
          Show {GUIDE_NAME}
        </button>
      </aside>
    );

  const hintAction = {
    capability: 'hint' as const,
    label: message?.clueLabel ?? 'Hint',
    disabled: !task || task.solved || !message?.offerClue,
    run: onClue,
  };
  const requestClue = () => {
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
    guide.select(hintAction);
  };
  const state = expression({
    talking: voice.talking,
    loading: voice.loading,
    cheer: cheering,
    help: message?.kind === 'clue',
    mistake: !!message && task?.afterMistake,
    question: message?.kind === 'offer-clue',
    open: !!message,
    idleMs,
    quiet: prefs.quiet,
  });
  const dir = travelling ? travel.plan.dir : restingDir;
  const mood: GuideMood =
    position.dragging || travelling
      ? 'move'
      : message?.kind === 'greet'
        ? 'wave'
        : message?.kind === 'praise'
          ? 'celebrate'
          : moods[state];
  const spoken = lines.join('. ');
  const autoPosition: CSSProperties & Record<'--tg-x' | '--tg-y', string> = {
    '--tg-x': shift.x + 'px',
    '--tg-y': shift.y + 'px',
  };

  return (
    <aside
      className="tg-dock"
      aria-label={HELPER}
      data-clarity-mask="true"
      data-expression={state}
      data-speaking={voice.talking}
      ref={dockRef}
      data-flying={shift.flying && !pinned}
      data-compact={shift.crowded && !pinned && !message}
      data-pinned={pinned}
      data-dragging={position.dragging}
      data-travel={travel?.plan.kind}
      style={position.pinned?.dock ?? autoPosition}
    >
      <button
        ref={avatar}
        type="button"
        className="tg-avatar"
        aria-label={`${HELPER}: ask for help`}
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
        {/* The body hops and squashes on its own layer, above the shadow. */}
        <span className="tg-body" ref={body}>
          <TomyFigure
            mood={mood}
            dir={dir}
            still={reduced}
            active={!reduced}
            mouth={voice.mouth}
            speaking={voice.talking}
            reaction={reduced ? null : reaction}
            travel={travelling ? travel : null}
          />
          {reaction && !reduced && (
            <span className="tg-sparks" aria-hidden="true" key={reaction.trick}>
              <i />
              <i />
              <i />
              <i />
            </span>
          )}
        </span>
      </button>
      <span className="sr-only" id={moveId}>
        Drag or use the arrow keys to move Tomy. Press Home to reset.
      </span>
      <div
        style={
          position.pinned?.bubble ??
          (shift.x < -12 ? { left: 0, right: 'auto' } : undefined)
        }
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
                  onClick={requestClue}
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
    </aside>
  );
}

export default memo(GuideDock);
