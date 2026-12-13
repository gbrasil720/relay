import type { InviteRules } from "@relay/db/invite-rules";

export {
  DEFAULT_RULES,
  type InviteRules,
  inviteRules,
} from "@relay/db/invite-rules";

/** Next occurrence of the rules' weekday and time, São Paulo is always GMT-3. */
export function nextBatchAt(rules: InviteRules, now = new Date()) {
  const [hour = 10, minute = 0] = rules.time.split(":").map(Number);
  const next = new Date(now);
  next.setUTCHours(hour + 3, minute, 0, 0);
  while (next.getUTCDay() !== rules.weekday || next <= now) {
    next.setUTCDate(next.getUTCDate() + 1);
  }
  return next;
}
