import { useId } from 'react';
import type { GuideMood } from '@/lib/guide/pose';

/**
 * Tomy drawn flat, for browsers without WebGL and while the 3D view loads.
 * The same crown, swirls and forked stem as the 3D character.
 */
export function TomySvg({ mood, dir }: { mood: GuideMood; dir: -1 | 1 }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 100 100"
      className="tg-svg"
      data-mood={mood}
      data-dir={dir}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-crown`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d52927" />
          <stop offset="0.5" stopColor="#c43a28" />
          <stop offset="1" stopColor="#e85e23" />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="50" cy="40" r="20" />
          <circle cx="32" cy="33" r="14" />
          <circle cx="44" cy="22" r="14" />
          <circle cx="60" cy="23" r="14" />
          <circle cx="70" cy="37" r="13" />
          <circle cx="28" cy="47" r="10" />
          <circle cx="70" cy="50" r="9" />
        </clipPath>
      </defs>
      <ellipse className="tg-svg-shadow" cx="51" cy="95" rx="15" ry="2.6" />
      <g className="tg-svg-body">
        <g className="tg-svg-arm tg-svg-arm-l">
          <path d="M48 68 L36 82" />
          <circle cx="36" cy="82" r="3" />
        </g>
        <g className="tg-svg-arm tg-svg-arm-r">
          <path d="M52 68 L64 82" />
          <circle cx="64" cy="82" r="3" />
        </g>
        <path className="tg-svg-stem" d="M50 56 L51.5 89" />
        <ellipse className="tg-svg-foot" cx="51.5" cy="91" rx="7.5" ry="3.4" />
        <g clipPath={`url(#${id}-clip)`}>
          <rect
            x="10"
            y="4"
            width="80"
            height="62"
            fill={`url(#${id}-crown)`}
          />
          <ellipse cx="49" cy="14" rx="12" ry="9" fill="#5b1e3a" />
          <path
            className="tg-svg-swirl"
            d="M20 40 C 28 30, 34 34, 38 22 M 62 14 C 70 20, 72 28, 82 30 M 64 54 C 72 50, 76 46, 84 46"
          />
          <rect
            x="10"
            y="4"
            width="80"
            height="62"
            fill={`url(#${id}-shine)`}
          />
        </g>
        <circle className="tg-svg-cheek" cx="35" cy="47" r="4" />
        <circle className="tg-svg-cheek" cx="65" cy="47" r="4" />
        <g className="tg-svg-eyes">
          <circle cx="42" cy="38" r="6.5" fill="#f3f5f7" />
          <circle cx="58" cy="38" r="6.5" fill="#f3f5f7" />
          <circle className="tg-svg-pupil" cx="42.5" cy="38.5" r="3.4" />
          <circle className="tg-svg-pupil" cx="58.5" cy="38.5" r="3.4" />
        </g>
        <path className="tg-svg-smile" d="M44 47 Q50 52 56 47" />
        <ellipse className="tg-svg-mouth" cx="50" cy="48.5" rx="4" ry="3" />
      </g>
    </svg>
  );
}
