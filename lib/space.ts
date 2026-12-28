import { z } from "zod";
import { locales } from "@/i18n/config";

/** Shared by the composer (client) and the server actions. Limits match the DB checks. */
export const POST_MAX = 2000;
export const REPLY_MAX = 1000;
export const tags = ["share", "lgbtq", "support", "safety", "equality"] as const;
export type Tag = (typeof tags)[number];
export const reportReasons = [
  "identifying_info",
  "hate_harassment",
  "explicit",
  "recruiting",
  "fake_advice",
  "spam",
  "other",
] as const;
export type ReportReason = (typeof reportReasons)[number];

const body = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/\r\n/g, "\n").trim())
    .pipe(z.string().min(1).max(max));

export const postSchema = z.object({ body: body(POST_MAX), tag: z.enum(tags), lang: z.enum(locales) });
export const replySchema = z.object({ parentId: z.uuid(), body: body(REPLY_MAX), lang: z.enum(locales) });
export const reportSchema = z.object({ postId: z.uuid(), reason: z.enum(reportReasons) });
export const idSchema = z.object({ postId: z.uuid() });
export const APPEAL_MAX = 500;
export const appealSchema = z.object({ postId: z.uuid(), message: body(APPEAL_MAX) });

/** Database error codes from migration 2 → message keys in messages/*.json (space.errors). */
export type SpaceError =
  | "signIn"
  | "invalid"
  | "suspended"
  | "cannotReply"
  | "rateLimited"
  | "cannotReport"
  | "ownPost"
  | "alreadyReported"
  | "notFound"
  | "alreadyAppealed"
  | "failed";

export function spaceErrorFor(code: string | undefined): SpaceError {
  switch (code) {
    case "HV001":
      return "signIn";
    case "HV002":
      return "suspended";
    case "HV003":
      return "cannotReply";
    case "HV004":
      return "rateLimited";
    case "HV005":
      return "cannotReport";
    case "HV006":
      return "ownPost";
    case "HV007":
      return "notFound";
    case "23505":
      return "alreadyReported";
    case "23514":
    case "22P02":
      return "invalid";
    case "42501":
      return "signIn";
    default:
      return "failed";
  }
}
