/** Spoken forms for the small whole numbers that Grade 7 games read aloud. */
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
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];

/** “five”, “twenty-eight”: the way the narrator reads a whole number. */
export function spoken(value: number): string {
  if (!Number.isInteger(value) || value < 0 || value >= 60)
    return String(value);
  if (value < 20) return ONES[value];
  const tens = TENS[Math.floor(value / 10)];
  return value % 10 ? `${tens}-${ONES[value % 10]}` : tens;
}

/** A grid address read as words, such as “column two, row five”. */
export const spokenPoint = (column: number, row: number) =>
  `column ${spoken(column)}, row ${spoken(row)}`;

/** “a, b and c”. */
export function spokenList(words: readonly string[]): string {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}
