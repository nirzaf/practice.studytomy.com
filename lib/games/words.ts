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

const COUNTED =
  'angles|bags|berries|birds|books|bundles|buttons|centimetres|coins|corners|degrees|edges|faces|grams|groups|hours|hundreds|lines|litres|marks|metres|millilitres|millimetres|minutes|neutrons|notes|ones|packs|pairs|panels|parcels|pictures|pieces|plates|rolls|rows|sides|spaces|squares|stones|tens|ticks|tiles|trees|turns|vertices|weights';
const MANY = new RegExp(
  // A minus sign, a decimal point or another digit before the 1 is a different
  // number, and "1 kg weights" are many weights of one size.
  String.raw`(^|[^\d.,/^−-])1 ((?:active|blackbird|cubic|date|equal|flat|large|medium|oat|right|robin|single|small|sparrow|symmetry) )?(${COUNTED})\b`,
  'g',
);
const single = (word: string) =>
  word === 'vertices'
    ? 'vertex'
    : word.endsWith('ies')
      ? `${word.slice(0, -3)}y`
      : word.replace(/s$/, '');

/** "1 rows" becomes "1 row", wherever a number is put into a sentence. */
export const agree = (text: string): string =>
  // Many screen readers skip a hyphen, so "-2" would be heard as "2".
  minus(text)
    .replace(
      MANY,
      (_, before: string, kind: string | undefined, word: string) =>
        `${before}1 ${kind ?? ''}${single(word)}`,
    )
    .replace(
      /\ba (?=(?:isosceles|equilateral|octagon|8|11|18|8\d|8\d\d)\b)/gi,
      (article) => (article[0] === 'A' ? 'An ' : 'an '),
    );

/** A hyphen before a number becomes a true minus sign: "x > -4" to "x > −4". */
export const minus = (text: string | number): string =>
  String(text).replace(/(^|[\s(,=·:])-(?=\d)/g, '$1−');

const raised = (n: number) =>
  minus(n).replace(/[−\d]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['−0123456789'.indexOf(c)]);

/** "2⁻³" */
export const power = (base: number, exponent: number): string =>
  `${base}${raised(exponent)}`;

/** "log₂" */
export const logBase = (base: number): string =>
  `log${String(base).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)])}`;

/** A label such as "Half turn", ready to use in the middle of a sentence. */
export const mid = (label: string): string =>
  label.charAt(0).toLowerCase() + label.slice(1);
