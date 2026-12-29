import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useProfile, login } from '@/lib/progress/account';

/** The site’s main sections. The logo already leads home, so home has no second link. */
export const NAV_LINKS: readonly { href: string; label: string }[] = [
  { href: '/learn', label: 'Library' },
  { href: '/#subjects', label: 'Subjects' },
  { href: '/discover/type-game', label: 'Games' },
  { href: '/#challenges', label: 'Challenges' },
  { href: '/progress', label: 'My progress' },
];

/** Which link names the page a learner is on, so it can be marked as current. */
export function currentLink(
  pathname: string,
  hash: string,
): string | undefined {
  if (pathname === '/')
    return hash === '#subjects' || hash === '#challenges'
      ? '/' + hash
      : undefined;
  return NAV_LINKS.find(
    ({ href }) =>
      !href.includes('#') &&
      (pathname === href || pathname.startsWith(href + '/')),
  )?.href;
}

export function PlayNav() {
  const [open, set] = useState(false),
    [current, setCurrent] = useState<string>(),
    p = useProfile();
  useEffect(() => {
    const update = () =>
      setCurrent(currentLink(location.pathname, location.hash));
    update();
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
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
          {NAV_LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              aria-current={current === href ? 'page' : undefined}
              // A link to a section of this page does not reload, so close the menu.
              onClick={() => set(false)}
            >
              {label}
            </a>
          ))}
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
