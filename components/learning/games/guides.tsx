import type { GameId } from '@/lib/games/ids';

/** Original line-drawn characters, one for each game. */
export function GuidePicture({ game }: { game: GameId }) {
  return (
    <svg viewBox="0 0 80 80" className="ls-game-guide" aria-hidden="true">
      {game === 'plank-bridge' && (
        <g>
          <circle cx="20" cy="24" r="8" fill="#7a4a2b" />
          <circle cx="60" cy="24" r="8" fill="#7a4a2b" />
          <ellipse cx="40" cy="42" rx="28" ry="27" fill="#8f5a36" />
          <ellipse cx="40" cy="52" rx="17" ry="13" fill="#f3dcc0" />
          <path d="M14 26a26 18 0 0 1 52 0z" fill="#f2a900" />
          <rect x="10" y="24" width="60" height="6" rx="3" fill="#c98500" />
        </g>
      )}
      {game === 'droplet-journey' && (
        <path
          d="M40 4C54 26 66 36 66 50a26 26 0 0 1-52 0C14 36 26 26 40 4z"
          fill="#4aa8dc"
          stroke="#12628f"
          strokeWidth="2"
        />
      )}
      {game === 'beam-keeper' && (
        <g>
          <path d="M62 46l16-14-4 22z" fill="#6b4a32" />
          <circle cx="38" cy="44" r="28" fill="#95694a" />
          <ellipse cx="38" cy="56" rx="17" ry="14" fill="#f2e1cd" />
          <path d="M14 24h48l-6-14H20z" fill="#01304c" />
          <rect x="10" y="22" width="56" height="6" rx="3" fill="#f2a900" />
        </g>
      )}
      {game === 'greenhouse-rescue' && (
        <g>
          <path d="M40 16V6" stroke="#35506b" strokeWidth="3" />
          <path d="M40 8c8-8 14-4 14-4s-2 10-14 8z" fill="#3f9b57" />
          <rect x="12" y="16" width="56" height="52" rx="14" fill="#a9c4d6" />
          <rect x="18" y="28" width="44" height="28" rx="10" fill="#eef6fb" />
        </g>
      )}
      {game === 'sliding-lab' && (
        <g>
          <circle cx="40" cy="42" r="30" fill="#20303c" />
          <ellipse cx="40" cy="44" rx="22" ry="21" fill="#fff" />
          <circle
            cx="29"
            cy="38"
            r="10"
            fill="none"
            stroke="#b54708"
            strokeWidth="3"
          />
          <circle
            cx="51"
            cy="38"
            r="10"
            fill="none"
            stroke="#b54708"
            strokeWidth="3"
          />
        </g>
      )}
      <circle cx="29" cy="40" r="3.5" fill="#172b3a" />
      <circle cx="51" cy="40" r="3.5" fill="#172b3a" />
      {game === 'beam-keeper' || game === 'sliding-lab' ? (
        <path d="M34 48h12l-6 11z" fill="#e8772e" />
      ) : (
        <path
          d="M32 50q8 7 16 0"
          fill="none"
          stroke="#172b3a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
