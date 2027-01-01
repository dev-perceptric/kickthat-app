/* Pure, so node tests can load it. */
import type { Language } from './language';
import vi from './vi.json';

type Pattern = { test: RegExp; parts: number[]; result: string; fixed: number };
type Book = { exact: Map<string, string>; loose: Map<string, string>; patterns: Pattern[]; seen: Map<string, string> };

const PLACE = /\{(\d+)(n?)\}/g;
const ANY_NUMBER = '(-?\\d[\\d.,]*)';
const MAX_SEEN = 2000;
const NOON = 12;
/** Letters with no Vietnamese accents. Dates arrive already in Vietnamese, so they have some. */
const PLAIN_LETTERS = /^(?=.*[a-z])[ -~]*$/i;
const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

/** Turns "{0n} of {1}" into a pattern that finds the changing parts again. */
const toPattern = (key: string, result: string): Pattern => {
  const parts: number[] = [];
  let source = '';
  let from = 0;
  for (const match of key.matchAll(PLACE)) {
    source += escape(key.slice(from, match.index)) + (match[2] ? ANY_NUMBER : '([\\s\\S]*?)');
    parts.push(Number(match[1]));
    from = match.index + match[0].length;
  }
  return { test: new RegExp(`^${source}${escape(key.slice(from))}$`), parts, result, fixed: key.replace(PLACE, '').length };
};

const makeBook = (words: Record<string, string>): Book => {
  const entries = Object.entries(words);
  const plain = entries.filter(([key]) => !key.includes('{0'));
  return {
    exact: new Map(plain),
    loose: new Map(plain.map(([key, value]) => [key.toLowerCase(), value])),
    // The most specific sentence wins, so "{0n} days to {1n}" is tried before "{0n} days".
    patterns: entries.filter(([key]) => key.includes('{0')).map(([key, value]) => toPattern(key, value)).sort((a, b) => b.fixed - a.fixed),
    seen: new Map(),
  };
};

let book: Book | undefined;

const lookUp = (words: Book, text: string): string => {
  const exact = words.exact.get(text);
  if (exact !== undefined) return exact;
  // Habit names and the like are put inside sentences in lower case.
  const loose = text === text.toLowerCase() ? words.loose.get(text) : undefined;
  if (loose !== undefined) return lowerFirst(loose);
  const clock = /^(\d{1,2})(?::(\d\d))? (AM|PM)$/.exec(text);
  if (clock) {
    const hour = (Number(clock[1]) % NOON) + (clock[3] === 'PM' ? NOON : 0);
    return clock[2] && clock[2] !== '00' ? `${hour}:${clock[2]}` : `${hour} giờ`;
  }
  // "3 drinks": a count and a word.
  const count = /^(-?\d[\d.,]*) (\S[^\d]*)$/.exec(text);
  const word = count?.[2] ? (words.exact.get(count[2]) ?? words.loose.get(count[2])) : undefined;
  if (word) return `${count?.[1]} ${word}`;
  // A pattern can fit by accident and leave English inside, so one that turns every part into Vietnamese wins.
  let partly: string | undefined;
  for (const { test, parts, result } of words.patterns) {
    const found = test.exec(text);
    if (!found) continue;
    const values = new Map(parts.map((part, index) => [part, translateWith(words, found[index + 1] ?? '')]));
    const filled = result.replace(/\{(\d+)\}/g, (_, part: string) => values.get(Number(part)) ?? '').replace(/ {2,}/g, ' ').trim();
    const whole = parts.every((part, index) => !PLAIN_LETTERS.test(found[index + 1] ?? '') || values.get(part) !== found[index + 1]);
    if (whole) return filled;
    partly ??= filled;
  }
  if (partly !== undefined) return partly;
  // "vivid, strange": a list where every word is known.
  const items = text.split(', ');
  if (items.length > 1 && items.every((item) => words.exact.has(item) || words.loose.has(item))) return items.map((item) => lookUp(words, item)).join(', ');
  // "Weed · 12": short pieces that each stand alone.
  if (text.includes(' · ')) return text.split(' · ').map((piece) => translateWith(words, piece)).join(' · ');
  return text;
};

const translateWith = (words: Book, text: string): string => {
  if (!/\p{L}/u.test(text)) return text;
  const saved = words.seen.get(text);
  if (saved !== undefined) return saved;
  const key = text.replace(/\s+/g, ' ').trim();
  const result = lookUp(words, key);
  // Keeps the spaces around a piece of a longer line.
  const full = result === key ? text : `${/^\s/.test(text) ? ' ' : ''}${result}${/\s$/.test(text) ? ' ' : ''}`;
  if (words.seen.size > MAX_SEEN) words.seen.clear();
  words.seen.set(text, full);
  return full;
};

/** The text in the chosen language, or the English when there is no translation. */
export const translate = (text: string, language: Language): string => {
  if (language === 'en') return text;
  book ??= makeBook(vi);
  return translateWith(book, text);
};
