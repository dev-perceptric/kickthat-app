/** Messages between buddies. They're ready-made, so a reply takes one tap. */
export const PINGS = {
  help: { label: 'I need you', sent: 'You asked for help', got: 'could use you right now' },
  call: { label: 'Call me', sent: 'You asked for a call', got: 'asked you to call' },
  here: { label: "I'm here", sent: "You said you're here", got: 'is here for you' },
  strong: { label: 'Hang in there', sent: 'You said hang in there', got: 'says hang in there. This will pass' },
  proud: { label: 'Proud of you', sent: "You said you're proud", got: 'is proud of you' },
  thanks: { label: 'Thank you', sent: 'You said thank you', got: 'says thank you' },
} as const;

export type PingKind = keyof typeof PINGS;
/** What to answer when a buddy asks for help. */
export const REPLIES = ['here', 'call', 'strong'] as const satisfies readonly PingKind[];
/** What to send on a normal day. */
export const CHEERS = ['proud', 'strong', 'call', 'thanks'] as const satisfies readonly PingKind[];

export const POST_KINDS = {
  win: { label: 'A win', hint: 'What went well?' },
  hard: { label: 'A hard time', hint: "What's going on?" },
  note: { label: 'A thought', hint: "What's on your mind?" },
} as const;
export type PostKind = keyof typeof POST_KINDS;

export const MAX_POST = 500;
export const MAX_NAME = 40;
export const MAX_MEMBERS = 12;
