import { createDb } from "@relay/db";
import * as schema from "@relay/db/schema/auth";
import { sendEmail } from "@relay/email";
import { env } from "@relay/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { magicLink } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { findInvite, inviteCodeFrom, redeemInvite } from "./invite";
import { magicLinkEmail } from "./magic-link-email";

type HookContext = { headers?: Headers; request?: Request } | null | undefined;
const headersOf = (ctx: HookContext) => ctx?.headers ?? ctx?.request?.headers;

export function createAuth() {
  const db = createDb();

  // Only an existing account, an admin or an open invite gets in.
  async function mayEnter(email: string, headers?: Headers) {
    if (env.ADMIN_EMAILS.includes(email)) return true;
    const [account] = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, email))
      .limit(1);
    return Boolean(account ?? (await findInvite(email, inviteCodeFrom(headers))));
  }

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",

      schema: schema,
    }),
    trustedOrigins: [env.CORS_ORIGIN],
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    // GitHub App's user-to-server OAuth. Unset, the GitHub button says so.
    socialProviders:
      env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
        ? {
            github: {
              clientId: env.GITHUB_CLIENT_ID,
              clientSecret: env.GITHUB_CLIENT_SECRET,
            },
          }
        : {},
    databaseHooks: {
      user: {
        create: {
          // Accounts open with invites; until then nobody signs up on their own.
          before: async (user, ctx) => {
            const email = user.email.toLowerCase();
            if (env.ADMIN_EMAILS.includes(email)) return;
            const code = inviteCodeFrom(headersOf(ctx));
            if (!(await findInvite(email, code))) return false;
          },
          after: async (user, ctx) => {
            await redeemInvite(
              user.email.toLowerCase(),
              inviteCodeFrom(headersOf(ctx)),
            );
          },
        },
      },
    },
    advanced: {
      defaultCookieAttributes: {
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
      },
    },
    plugins: [
      magicLink({
        expiresIn: 15 * 60,
        sendMagicLink: async ({ email, url }, ctx) => {
          if (!(await mayEnter(email.toLowerCase(), headersOf(ctx)))) {
            throw new APIError("FORBIDDEN", {
              message: "Não encontramos conta nem convite para este e-mail.",
            });
          }
          if (!env.AWS_ACCESS_KEY_ID && env.NODE_ENV !== "production") {
            console.log(`Magic link for ${email}: ${url}`);
            return;
          }
          await sendEmail({
            to: email,
            ...magicLinkEmail({ url, siteUrl: env.CORS_ORIGIN }),
          });
        },
      }),
    ],
  });
}

export const auth = createAuth();
