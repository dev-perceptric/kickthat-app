/** The same letters as invite codes: no I, O, 0 or 1, so nothing looks alike on paper. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const GROUP = 4;

export const RECOVERY_LENGTH = 24;
export const INVITE_LENGTH = 8;

/** Turns random bytes into a code. 32 letters divide 256 evenly, so every letter is equally likely. */
export const codeFromBytes = (bytes: Uint8Array): string => [...bytes].map((byte) => ALPHABET[byte % ALPHABET.length]).join('');

/** What someone typed or pasted, without spaces, dashes or small letters. */
export const cleanCode = (typed: string): string => typed.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Groups of four, so it's easy to read and copy by hand. */
export const showCode = (code: string): string => (code.match(new RegExp(`.{1,${GROUP}}`, 'g')) ?? []).join('-');
