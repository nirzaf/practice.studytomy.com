/** Spoken forms for the whole numbers that the Grade 7 and 8 games read aloud. */
const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];

/** “five”, “twenty-eight”: the way the narrator reads a whole number. */
export function spoken(value: number): string {
  if (!Number.isInteger(value) || value < 0 || value >= 100_000)
    return String(value);
  if (value < 20) return ONES[value];
  if (value < 100) {
    const tens = TENS[Math.floor(value / 10)];
    return value % 10 ? `${tens}-${ONES[value % 10]}` : tens;
  }
  if (value < 1000) {
    const rest = value % 100;
    const head = `${ONES[Math.floor(value / 100)]} hundred`;
    return rest ? `${head} and ${spoken(rest)}` : head;
  }
  const rest = value % 1000;
  const head = `${spoken(Math.floor(value / 1000))} thousand`;
  if (!rest) return head;
  return rest < 100
    ? `${head} and ${spoken(rest)}`
    : `${head}, ${spoken(rest)}`;
}

/** A grid address read as words, such as “column two, row five”. */
export const spokenPoint = (column: number, row: number) =>
  `column ${spoken(column)}, row ${spoken(row)}`;

/** “a, b and c”. */
export function spokenList(words: readonly string[]): string {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}
