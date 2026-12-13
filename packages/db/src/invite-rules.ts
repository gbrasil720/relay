import { eq } from "drizzle-orm";
import { db } from "./index";
import { adminSetting } from "./schema/waitlist";

export type InviteRules = {
  size: number;
  /** 0 = Sunday … 5 = Friday */
  weekday: number;
  /** America/Sao_Paulo local time */
  time: string;
  validityDays: number;
  reminderDay: number;
};

export const DEFAULT_RULES: InviteRules = {
  size: 25,
  weekday: 5,
  time: "10:00",
  validityDays: 7,
  reminderDay: 5,
};

export async function inviteRules() {
  const [row] = await db
    .select({ value: adminSetting.value })
    .from(adminSetting)
    .where(eq(adminSetting.key, "invite_rules"));
  return { ...DEFAULT_RULES, ...(row?.value as Partial<InviteRules>) };
}
