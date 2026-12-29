import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useProfile, login } from '@/lib/progress/account';
export function PlayNav() {
  const [open, set] = useState(false),
    p = useProfile();
  return (
    <header className="play-head">
      <div>
        <a href="/" className="play-brand">
          <img src="/studytomy-logo.png" width="40" height="40" alt="" />
          Studytomy <strong>Practice</strong>
        </a>
        <button
          aria-label="Toggle navigation"
          aria-controls="play-nav"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="play-nav" aria-label="Primary navigation" data-open={open}>
          <a href="/">Explore</a>
          <a href="/#subjects">Subjects</a>
          <a href="/discover/type-game">Games</a>
          <a href="/#challenges">Challenges</a>
          <a href="/progress">My progress</a>
          {p.account ? (
            <details>
              <summary>★ {p.xp} XP · Account</summary>
              <div>
                <a href="/progress">My dashboard</a>
                <a href="https://lms.studytomy.com/">Manage LMS account</a>
              </div>
            </details>
          ) : (
            <a className="login" href={login}>
              Sign in
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
