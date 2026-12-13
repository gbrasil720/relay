import { db } from "@relay/db";
import { inviteRules } from "@relay/db/invite-rules";
import { waitlist } from "@relay/db/schema/waitlist";
import { and, eq, gt, isNull, or } from "drizzle-orm";

const DAY = 86_400_000;

/**
 * Set by the /convite page before sign-in. Lets an invite be redeemed by an
 * account whose email is not the invited one (a GitHub login, usually).
 */
export function inviteCodeFrom(headers?: Headers | null) {
  return headers
    ?.get("cookie")
    ?.match(/(?:^|;\s*)relay_invite=([0-9a-f-]{36})(?:;|$)/i)?.[1];
}

/** The open invite for this email, or for the code, if there is one. */
export async function findInvite(email: string, code?: string) {
  const { validityDays } = await inviteRules();
  const [row] = await db
    .select({ id: waitlist.id })
    .from(waitlist)
    .where(
      and(
        isNull(waitlist.redeemedAt),
        gt(waitlist.invitedAt, new Date(Date.now() - validityDays * DAY)),
        code
          ? or(eq(waitlist.email, email), eq(waitlist.inviteCode, code))
          : eq(waitlist.email, email),
      ),
    )
    .limit(1);
  return row;
}

export async function redeemInvite(email: string, code?: string) {
  const invite = await findInvite(email, code);
  if (!invite) return;
  await db
    .update(waitlist)
    .set({ redeemedAt: new Date() })
    .where(eq(waitlist.id, invite.id));
}
