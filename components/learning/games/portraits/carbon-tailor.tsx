// Devi pins offcuts in a pinwheel and keeps the measuring tape near.
export const portrait = (
  <g>
    <circle cx="40" cy="40" r="39" fill="#fae2bd" />
    <path d="M10 53Q6 8 40 8Q72 7 69 53L60 64H21Z" fill="#20203b" />
    <path d="M14 71Q22 56 40 56Q62 57 66 71Q41 87 14 71Z" fill="#33458a" />
    <path d="M23 61L28 75M57 61L52 75" stroke="#f8c05b" strokeWidth="8" />
    <path
      d="M23 61L28 75M57 61L52 75"
      stroke="#252452"
      strokeDasharray="1 3"
      strokeWidth="5"
    />
    <ellipse cx="40" cy="42" rx="28" ry="8" fill="#b97757" />
    <rect x="17" y="16" width="46" height="48" rx="20" fill="#d49365" />
    <path d="M13 41Q7 11 40 10T67 39Q50 32 44 20Q34 30 13 41Z" fill="#22223d" />
    <path d="M16 29Q41 9 64 29" fill="none" stroke="#ef794f" strokeWidth="5" />
    <path
      d="M16 29Q41 9 64 29"
      fill="none"
      stroke="#fff7ce"
      strokeWidth="2"
      strokeDasharray="3 3"
    />
    <g transform="translate(59 18) rotate(25)">
      {[0, 90, 180, 270].map((turn) => (
        <path
          key={turn}
          d="M0 0L-11-4 0-13Z"
          transform={'rotate(' + turn + ')'}
          fill={turn % 180 ? '#e35343' : '#ff965c'}
          stroke="#fff0ca"
        />
      ))}
      <circle r="3" fill="#ffe69c" />
    </g>
    <path
      d="M25 34h8m14 0h8"
      stroke="#462c41"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M20 48l5 2m30 0 5-2"
      stroke="#ea765f"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <circle cx="15" cy="51" r="3" fill="#ffe29e" />
    <circle cx="65" cy="51" r="3" fill="#ffe29e" />
  </g>
);
