import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Bell, BellOff, Eye, Lightbulb, Volume2, X } from 'lucide-react';
import { GUIDE_NAME, buttonLabels } from '@/lib/guide/copy';
import type { GuideMood } from '@/lib/guide/pose';
import { useLocalSpeech } from '../learning/local-speech';
import type { GuideDockProps } from './guide-provider';
import { TomyFigure } from './tomy-figure';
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
  const speech = useLocalSpeech();
  const { stop } = speech;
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
  const anchor = message?.anchored ? task?.anchor?.current : null;
  const bubble = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const button = avatar.current;
    const dock = dockRef.current;
    if (!anchor || !button || !dock || reduced) {
      setFlight(null);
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

  useEffect(() => {
    if (!message) stop();
  }, [message, stop]);

  useEffect(() => {
    if (!message) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [message, onClose]);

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

  const dir: -1 | 1 = flight?.dir ?? -1;
  const mood: GuideMood = cheering
    ? 'celebrate'
    : moving
      ? 'move'
      : message?.kind === 'greet'
        ? 'wave'
        : message?.kind === 'praise'
          ? 'celebrate'
          : message
            ? message.anchored
              ? 'point'
              : 'talk'
            : prefs.quiet
              ? 'rest'
              : 'idle';
  const spoken = message
    ? [message.title, message.text].filter(Boolean).join('. ')
    : '';

  return (
    <div
      className="tg-dock"
      ref={dockRef}
      data-flying={!!flight}
      style={
        flight
          ? { transform: `translate(${flight.x}px, ${flight.y}px)` }
          : undefined
      }
    >
      <button
        ref={avatar}
        type="button"
        className="tg-avatar"
        aria-label={`${GUIDE_NAME}, your helper: ask for help`}
        aria-expanded={!!message}
        aria-controls={bubbleId}
        onClick={onTap}
      >
        <TomyFigure mood={mood} dir={dir} still={reduced} />
      </button>
      <div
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
            </p>
            <p className="tg-text">{message.text}</p>
            <div className="tg-actions">
              {message.offerClue && (
                <button
                  type="button"
                  className="tg-button tg-primary"
                  onClick={onClue}
                >
                  <Lightbulb size={18} aria-hidden="true" />
                  {message.clueLabel}
                </button>
              )}
              {speech.available && (
                <button
                  type="button"
                  className="tg-button"
                  onClick={() =>
                    speech.speaking
                      ? stop()
                      : speech.speak(
                          spoken,
                          0.95,
                          () => {},
                          () => {},
                        )
                  }
                >
                  <Volume2 size={18} aria-hidden="true" />
                  {speech.speaking ? 'Stop' : labels.read}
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
