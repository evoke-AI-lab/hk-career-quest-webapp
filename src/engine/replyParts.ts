/**
 * An answer of the AI coach, cut where its bold begins and ends: every second part is bold. The coach is asked for plain text
 * (coach-rules.mjs), and a model writes Markdown now and then all the same. A heading counts as bold, and a star that begins a
 * line becomes the point of a list. Only text comes back: nothing in an answer is ever read as HTML.
 */
export const replyParts = (reply: string): string[] => reply
  .replace(/^#{1,6}[ \t]+(.+)$/gm, (_line, heading: string) => `**${heading.replaceAll('**', '')}**`)
  .replace(/^([ \t]*)\*[ \t]+/gm, '$1• ')
  .split(/\*\*(.+?)\*\*/)
