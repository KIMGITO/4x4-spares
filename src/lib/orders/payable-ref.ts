import { z } from "zod";

const MAX_TOKEN_LENGTH = 64;

/** What the Pay button is for: the signed-in customer's own order, or the quote behind a private link. */
export const payableRefSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("order"), id: z.uuid() }),
  z.object({ kind: z.literal("quote"), token: z.string().min(1).max(MAX_TOKEN_LENGTH) }),
]);
export type PayableRef = z.output<typeof payableRefSchema>;
