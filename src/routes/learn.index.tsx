import { createFileRoute, redirect } from '@tanstack/react-router';

/** The learning library has closed; its games now live under /games. */
export const Route = createFileRoute('/learn/')({
  beforeLoad: () => {
    throw redirect({ href: '/games', statusCode: 301 });
  },
});
