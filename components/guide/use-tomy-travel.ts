import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  planTravel,
  travelAnimation,
  type Travel,
} from '@/packages/tomy/locomotion';
import type { Position, Viewport } from '@/packages/tomy/position';

/** FLIP across auto, pin and reset layouts without reading DOM on animation
 * frames: a single composited translation carries the dock and its hit area. */
export function useTomyTravel(
  ref: RefObject<HTMLElement | null>,
  view: Viewport | undefined,
  x: number,
  y: number,
  pinned: boolean,
  dragging: boolean,
  disabled: boolean,
  panelOpen: boolean,
) {
  const last = useRef<{ target: Position; view: Viewport } | null>(null);
  const active = useRef<Animation | null>(null);
  const [travel, setTravel] = useState<Travel | null>(null);
  useLayoutEffect(() => {
    const dock = ref.current;
    const old = last.current;
    const anim = active.current;
    if (!dock || !view) return;
    const [tx = 0, ty = 0] = anim
      ? getComputedStyle(dock)
          .translate.split(' ')
          .map((v) => parseFloat(v) || 0)
      : [];
    anim?.cancel();
    active.current = null;
    const rect = dock.getBoundingClientRect();
    const target = { x: rect.left, y: rect.top };
    last.current = { target, view };
    // While a panel is open on rotation, accessibility takes precedence:
    // keep the panel at its reachable new layout rather than sweeping it off-screen.
    const turning =
      old && (old.view.width !== view.width || old.view.height !== view.height);
    const plan =
      !disabled &&
      !document.hidden &&
      !dragging &&
      !(turning && panelOpen) &&
      old &&
      planTravel({ x: old.target.x + tx, y: old.target.y + ty }, target, view);
    if (!plan || !dock.animate) {
      setTravel(null);
      return;
    }
    const animation = dock.animate(plan.frames, { duration: plan.duration });
    animation.id = travelAnimation;
    active.current = animation;
    setTravel({ ...plan, animation });
    animation.onfinish = () => {
      if (active.current !== animation) return;
      active.current = null;
      setTravel(null);
    };
  }, [ref, view, x, y, pinned, dragging, disabled, panelOpen]);
  useLayoutEffect(
    () => () => {
      active.current?.cancel();
      active.current = null;
      last.current = null;
    },
    [],
  );
  return travel;
}
