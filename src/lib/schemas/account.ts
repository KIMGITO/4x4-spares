import { z } from "zod";
import { normaliseKenyanPhone, SMS_CODE_LENGTH } from "@/lib/sign-in";

/**
 * One Zod schema per form, shared by the browser form and the server action (CLAUDE.md 6).
 * Password limits match Better Auth (src/server/auth/index.ts).
 */
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 64;
const MAX_NAME_LENGTH = 80;
const MAX_EMAIL_LENGTH = 254;
const MAX_LINE_LENGTH = 200;

const email = z.string().trim().toLowerCase().min(1, "Enter your email").max(MAX_EMAIL_LENGTH).email("Enter a valid email, like you@example.com");

const newPassword = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters`)
  .max(MAX_PASSWORD_LENGTH, `Use at most ${MAX_PASSWORD_LENGTH} characters`);

const name = z.string().trim().min(1, "Enter your name").max(MAX_NAME_LENGTH);

/** Kenyan mobile number, stored as +2547XXXXXXXX. */
export const kenyanPhone = z
  .string()
  .trim()
  .transform((value, ctx) => {
    const phone = normaliseKenyanPhone(value);
    if (!phone) {
      ctx.addIssue({ code: "custom", message: "Enter a Kenyan mobile number, like 0712 345 678" });
      return z.NEVER;
    }
    return phone;
  });

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(MAX_PASSWORD_LENGTH),
});
export type SignInInput = z.input<typeof signInSchema>;

export const signUpSchema = z.object({ name, email, password: newPassword });
export type SignUpInput = z.input<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordInput = z.input<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ password: newPassword, confirm: z.string() })
  .refine((value) => value.password === value.confirm, { message: "The passwords do not match", path: ["confirm"] });
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;

export const phoneSchema = z.object({ phone: kenyanPhone });
export type PhoneInput = z.input<typeof phoneSchema>;

/** The number comes from the server's pending-sign-in cookie, never from this form. */
export const codeSchema = z.object({
  // Exactly six digits: "482913" matches; "48291" and "48a913" do not.
  // https://regex101.com/?regex=%5E%5Cd%7B6%7D%24&testString=482913
  code: z.string().trim().regex(new RegExp(`^\\d{${SMS_CODE_LENGTH}}$`), `Enter the ${SMS_CODE_LENGTH}-digit code`),
});
export type CodeInput = z.input<typeof codeSchema>;

/** Change (has a password) or set (signed up with Google or phone) a password in Login & security. */
export const passwordSchema = z
  .object({ current: z.string().max(MAX_PASSWORD_LENGTH).optional(), password: newPassword, confirm: z.string() })
  .refine((value) => value.password === value.confirm, { message: "The passwords do not match", path: ["confirm"] });
export type PasswordInput = z.input<typeof passwordSchema>;

/** Privacy, correct my data. */
export const profileSchema = z.object({ name });
export type ProfileInput = z.input<typeof profileSchema>;

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Give the address a name, like Home").max(MAX_NAME_LENGTH),
  recipientName: name,
  phone: kenyanPhone,
  town: z.string().trim().min(1, "Choose a town").max(MAX_NAME_LENGTH),
  details: z.string().trim().min(1, "Enter the estate, street and house").max(MAX_LINE_LENGTH),
  landmark: z.string().trim().max(MAX_LINE_LENGTH).optional(),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.input<typeof addressSchema>;

/** Typed in the delete-account box, so the account is never deleted by one stray click. */
export const DELETE_CONFIRMATION = "DELETE";
export const deleteAccountSchema = z.object({
  confirm: z.literal(DELETE_CONFIRMATION, { error: `Type ${DELETE_CONFIRMATION} to confirm` }),
});
export type DeleteAccountInput = z.input<typeof deleteAccountSchema>;

/** My garage: a model from the vehicle list and, optionally, its year ("" = any year). */
export const garageVehicleSchema = z.object({
  vehicle: z.string().trim().min(1, "Choose a model"),
  // Four digits or nothing: "2016" and "" match; "16" does not.
  // https://regex101.com/?regex=%5E%28%5Cd%7B4%7D%29%3F%24&testString=2016
  year: z.string().regex(/^(\d{4})?$/, "Choose a year").optional(),
});
export type GarageVehicleInput = z.input<typeof garageVehicleSchema>;
