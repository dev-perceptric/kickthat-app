/* A word check that runs on the phone. It misses things, so crisis lines are always one tap away too. */
const SIGNS = [
  /\bsuicid/i,
  /\bkill(ing)? my ?self\b/i,
  /\b(hurt|harm|cut|cutting|hurting|harming)(ing)? my ?self\b/i,
  /\bself[- ]?harm/i,
  /\bend (it all|my life)\b/i,
  /\b(want|wanna|going) (to )?die\b/i,
  /\b(don'?t|do not) want to (live|be alive|be here)\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\bno reason to live\b/i,
];

export const mentionsCrisis = (text: string): boolean => {
  const plain = text.replace(/[\u2018\u2019]/g, "'");
  return SIGNS.some((sign) => sign.test(plain));
};
