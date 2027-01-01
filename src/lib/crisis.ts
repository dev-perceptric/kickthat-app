/* A word check that runs on the phone. It misses things, so crisis lines are always one tap away too. */
// Vietnamese letters aren't part of \w, so \b can't be used next to them.
const START = '(?<!\\p{L})';
const END = '(?!\\p{L})';
const vietnamese = (words: string): RegExp => new RegExp(`${START}(?:${words})${END}`, 'iu');

const CRISIS = [
  /\bsuicid/i,
  /\bkill(ing)? my ?self\b/i,
  /\b(hurt|harm|cut|cutting|hurting|harming)(ing)? my ?self\b/i,
  /\bself[- ]?harm/i,
  /\bend (it all|my life)\b/i,
  /\b(want|wanna|going) (to )?die\b/i,
  /\b(don'?t|do not) want to (live|be alive|be here)\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\bno reason to live\b/i,
  vietnamese('tự tử|tự sát|tự vẫn|quyên sinh|muốn chết|chết đi cho xong|chết quách|không muốn sống|chẳng muốn sống|chán sống|không thiết sống|kết thúc (?:cuộc đời|cuộc sống|tất cả)|tự làm (?:đau|hại)(?: bản thân| mình)?|tự hại|rạch tay|cắt tay (?:mình|tự tử)|(?:không có|không còn) lý do (?:để )?sống'),
];

/** Signs that can't wait for a chat: dangerous withdrawal, overdose and other emergencies. */
const MEDICAL = [
  /\bseizures?\b/i,
  /\bhallucinat/i,
  /\b(seeing|hearing) things\b/i,
  /\bdelirium\b|\bthe DTs\b/i,
  /\boverdos/i,
  /\bchest pains?\b|\bpain in my chest\b/i,
  /\b(can'?t|cannot|can not|hard to|trouble) breath(e|ing)\b/i,
  /\b(passed|passing|blacked) out\b/i,
  /\b(vomiting|throwing up|coughing up) blood\b/i,
  /\b(can'?t|won'?t) stop (vomiting|throwing up)\b/i,
  vietnamese('co giật|ảo giác|ảo thanh|sảng rượu|quá liều|sốc thuốc|đau (?:thắt )?ngực|khó thở|không thở được|bất tỉnh|ngất xỉu|nôn ra máu|ói ra máu|(?:nôn|ói) không (?:ngừng|dứt)'),
];

const plain = (text: string): string => text.normalize('NFC').replace(/[\u2018\u2019]/g, "'");
const has = (signs: RegExp[], text: string): boolean => signs.some((sign) => sign.test(plain(text)));

export const mentionsCrisis = (text: string): boolean => has(CRISIS, text);

/** What a message needs before anything else. */
export const concernIn = (text: string): 'none' | 'crisis' | 'medical' => {
  if (has(CRISIS, text)) return 'crisis';
  return has(MEDICAL, text) ? 'medical' : 'none';
};
