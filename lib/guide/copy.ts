/** Everything Tomy says, in two reading levels. */

export type Audience = 'young' | 'older';
export type ActivityKind = 'game' | 'question';

/** Year 1 gets the simplest wording; everyone else the standard one. */
export function audienceFor(gradeLevel?: number): Audience {
  return gradeLevel === 1 ? 'young' : 'older';
}

/** The Year 1 games, which get the simplest wording wherever they live. */
const YEAR_1_GAMES: ReadonlySet<string> = new Set([
  'garden-of-discovery',
  'travelling-workshop',
  'lighthouse-letter',
  'toy-parade',
]);

export function audienceForGame(gameId: string): Audience {
  return YEAR_1_GAMES.has(gameId) ? 'young' : 'older';
}

export const GUIDE_NAME = 'Tomy';

interface Context {
  readonly audience: Audience;
  readonly kind: ActivityKind;
  /** The button that tests or checks an idea, such as "Test the bridge". */
  readonly action: string;
  /** True after a test or check that did not work. */
  readonly afterMistake: boolean;
}

/** Names a button the way it reads on screen. */
const press = (action: string) => `press “${action}”`;

export function nudgeLine({ audience, kind, action, afterMistake }: Context) {
  if (kind === 'game') {
    if (audience === 'young')
      return afterMistake
        ? `Look at the picture again. Change one thing. Then ${press(action)}.`
        : `Look at the picture. Try one thing. Then ${press(action)}.`;
    return afterMistake
      ? `Your last test told you something useful. Change one thing, then ${press(action)} again.`
      : `Take your time. Read the task again, change one thing, then ${press(action)}.`;
  }
  if (audience === 'young')
    return afterMistake
      ? 'That’s OK! Look again and try a new answer.'
      : 'Read it again slowly. Look at each answer.';
  return afterMistake
    ? 'Read the feedback again. What could you change?'
    : 'Read the question slowly. Which words tell you what to do?';
}

export function offerClueLine(audience: Audience, stuckAfterMistakes: boolean) {
  if (audience === 'young') return 'Want a clue?';
  return stuckAfterMistakes
    ? 'Tricky one! Mistakes help us learn. Want a small clue?'
    : 'Thinking hard? Want a small clue?';
}

export function noCluesLine(
  audience: Audience,
  action: string,
  kind: ActivityKind = 'game',
) {
  const then = kind === 'game' ? press(action) : 'check your answer';
  return audience === 'young'
    ? `Try a new idea. Then ${then}.`
    : `You’ve seen all my clues for this one. Try a new idea, then ${then}.`;
}

export const praiseLines: Readonly<Record<Audience, readonly string[]>> = {
  young: ['Yay! You did it!', 'Well done!', 'Super job!'],
  older: ['You worked it out!', 'Great thinking!', 'Brilliant testing!'],
};

/** Picks a stable line for a task, so the same level praises the same way. */
export function praiseLine(audience: Audience, key: string) {
  const lines = praiseLines[audience];
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return lines[hash % lines.length];
}

export function greetLine(audience: Audience) {
  return audience === 'young'
    ? `Hi! I’m ${GUIDE_NAME}. Tap me for help.`
    : `Hi, I’m ${GUIDE_NAME}! If you get stuck, tap me for a clue.`;
}

/** Said when the learner taps Tomy away from any activity. */
export const idleHelpLine =
  'Pick a lesson and press Play or Practise. I’ll be here if you get stuck.';

export function clueTitle(audience: Audience, number: number, total: number) {
  return audience === 'young' ? `Clue ${number}` : `Clue ${number} of ${total}`;
}

export function buttonLabels(audience: Audience) {
  return audience === 'young'
    ? {
        showClue: 'Yes, a clue',
        nextClue: 'One more clue',
        close: 'OK',
        read: 'Read to me',
      }
    : {
        showClue: 'Show a clue',
        nextClue: 'Another clue',
        close: 'Close',
        read: 'Read to me',
      };
}
