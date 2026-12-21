"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { type ActionResult, fail, firstFieldErrors, OK } from "@/lib/action-result";
import { type CountryCode, toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { addressSchema, codeSchema, garageVehicleSchema, deleteAccountSchema, passwordSchema, phoneSchema, profileSchema } from "@/lib/schemas/account";
import { type Customer, getCustomer, requireCustomer } from "@/server/auth/customer";
import { authErrorCode, authErrorMessage } from "@/server/auth/errors";
import { ipAllowed, sendPhoneCode, TOO_MANY_REQUESTS, verifyPhoneCode } from "@/server/auth/guard";
import { getAuth } from "@/server/auth/index";
import { getSignInMethods } from "@/server/account/queries";
import { getDb } from "@/server/db";
import { anonymiseOrders, deletionBlockedBy } from "@/server/orders/anonymise";
import { deletePartRequestsBy } from "@/server/part-requests/create";
import { PENDING_PHONE_COOKIE, pendingPhoneCookie } from "../../sign-in/pending-phone";

/**
 * My account actions. Each one starts from the session (requireCustomer / getCustomer) and only
 * touches rows of that customer: ids from the browser are always matched with the user id too.
 */

const CHECK_FIELDS = "Check the highlighted fields.";

function invalid(error: z.ZodError): ActionResult {
  return fail(CHECK_FIELDS, firstFieldErrors(error.flatten().fieldErrors as Record<string, string[] | undefined>));
}

async function customerFor(country: string, page: keyof ReturnType<typeof paths>): Promise<{ customer: Customer; country: CountryCode }> {
  const code = toCountryCode(country);
  const target = paths(code)[page];
  return { customer: await requireCustomer(code, typeof target === "string" ? target : paths(code).account), country: code };
}

function refresh(country: CountryCode): void {
  revalidatePath(paths(country).account, "layout");
}

// ---------- Wishlist (D-77) ----------

const productId = z.string().uuid();

export type WishlistResult = { readonly saved: boolean } | { readonly signIn: true } | { readonly error: string };

/** Heart on cards and the product page. Signed-out visitors are asked to sign in first. */
export async function toggleWishlist(id: unknown): Promise<WishlistResult> {
  const customer = await getCustomer();
  if (!customer) return { signIn: true };
  const parsed = productId.safeParse(id);
  if (!parsed.success) return { error: "This product cannot be saved." };
  const db = getDb();
  const key = { userId_productId: { userId: customer.id, productId: parsed.data } };
  const existing = await db.wishlistItem.findUnique({ where: key });
  if (existing) {
    await db.wishlistItem.delete({ where: key });
    return { saved: false };
  }
  const product = await db.product.findFirst({ where: { id: parsed.data, hidden: false }, select: { id: true } });
  if (!product) return { error: "This product is no longer available." };
  await db.wishlistItem.create({ data: { userId: customer.id, productId: product.id } });
  return { saved: true };
}

// ---------- My garage (flows.md, Find a part step 4) ----------

/** "2016" -> 2016; "" or missing -> any year. */
function yearOf(year: string | undefined): number | undefined {
  return year ? Number(year) : undefined;
}

async function saveVehicle(userId: string, vehicleSlug: string, year: number | undefined): Promise<ActionResult> {
  const db = getDb();
  const vehicle = await db.vehicle.findUnique({ where: { slug: vehicleSlug }, select: { id: true, yearFrom: true, yearTo: true } });
  if (!vehicle) return fail("Choose a model from the list.", { vehicle: "Choose a model from the list" });
  const fits = year === undefined || (year >= vehicle.yearFrom && year <= vehicle.yearTo);
  if (!fits) return fail(CHECK_FIELDS, { year: `Choose a year from ${vehicle.yearFrom} to ${vehicle.yearTo}` });
  await db.garageVehicle.upsert({
    where: { userId_vehicleId: { userId, vehicleId: vehicle.id } },
    create: { userId, vehicleId: vehicle.id, year: year ?? null },
    update: { year: year ?? null },
  });
  return OK;
}

export async function addGarageVehicle(country: string, input: unknown): Promise<ActionResult> {
  const { customer, country: code } = await customerFor(country, "garage");
  const parsed = garageVehicleSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const result = await saveVehicle(customer.id, parsed.data.vehicle, yearOf(parsed.data.year));
  if (result.ok) refresh(code);
  return result.ok ? { ok: true, message: "Vehicle saved to your garage." } : result;
}

/** The vehicle chosen in "Find parts" is saved for signed-in customers, so My garage and the finder agree. */
export async function syncSelectedVehicle(input: unknown): Promise<void> {
  const customer = await getCustomer();
  const parsed = garageVehicleSchema.safeParse(input);
  if (!customer || !parsed.success) return;
  await saveVehicle(customer.id, parsed.data.vehicle, yearOf(parsed.data.year));
}

export async function removeGarageVehicle(country: string, id: string): Promise<void> {
  const { customer, country: code } = await customerFor(country, "garage");
  await getDb().garageVehicle.deleteMany({ where: { id, userId: customer.id } });
  refresh(code);
}

// ---------- Addresses ----------

export async function saveAddress(country: string, id: string | null, input: unknown): Promise<ActionResult> {
  const { customer, country: code } = await customerFor(country, "addresses");
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { phone, landmark, isDefault, ...rest } = parsed.data;
  const db = getDb();
  const data = { ...rest, phoneNumber: phone, landmark: landmark || null, countryCode: code };
  if (id && !(await db.address.findFirst({ where: { id, userId: customer.id }, select: { id: true } }))) return fail("This address no longer exists.");
  const count = await db.address.count({ where: { userId: customer.id, countryCode: code } });
  // The first address is the default; making another the default clears the old one.
  const makeDefault = Boolean(isDefault) || count === 0;
  await db.$transaction(async (tx) => {
    if (makeDefault) await tx.address.updateMany({ where: { userId: customer.id, countryCode: code }, data: { isDefault: false } });
    if (id) {
      await tx.address.updateMany({ where: { id, userId: customer.id }, data: { ...data, ...(makeDefault ? { isDefault: true } : {}) } });
    } else {
      await tx.address.create({ data: { ...data, userId: customer.id, isDefault: makeDefault } });
    }
  });
  refresh(code);
  return { ok: true, message: "Address saved." };
}

export async function deleteAddress(country: string, id: string): Promise<void> {
  const { customer, country: code } = await customerFor(country, "addresses");
  await getDb().address.deleteMany({ where: { id, userId: customer.id } });
  refresh(code);
}

export async function makeDefaultAddress(country: string, id: string): Promise<void> {
  const { customer, country: code } = await customerFor(country, "addresses");
  const db = getDb();
  const owned = await db.address.findFirst({ where: { id, userId: customer.id }, select: { id: true } });
  if (!owned) return;
  await db.$transaction([
    db.address.updateMany({ where: { userId: customer.id, countryCode: code }, data: { isDefault: false } }),
    db.address.update({ where: { id: owned.id }, data: { isDefault: true } }),
  ]);
  refresh(code);
}

// ---------- Login & security (D-76) ----------

export async function savePassword(country: string, input: unknown): Promise<ActionResult> {
  const { customer, country: code } = await customerFor(country, "security");
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  if (!(await ipAllowed("password"))) return fail(TOO_MANY_REQUESTS);
  const { password: hasPassword } = await getSignInMethods(customer.id);
  const auth = await getAuth();
  try {
    if (hasPassword) {
      if (!parsed.data.current) return fail(CHECK_FIELDS, { current: "Enter your current password" });
      // Other devices are signed out when the password changes.
      await auth.api.changePassword({ body: { currentPassword: parsed.data.current, newPassword: parsed.data.password, revokeOtherSessions: true }, headers: await headers() });
    } else {
      await auth.api.setPassword({ body: { newPassword: parsed.data.password }, headers: await headers() });
    }
  } catch (error) {
    const reason = authErrorCode(error);
    if (reason === "INVALID_PASSWORD") return fail(authErrorMessage(error), { current: authErrorMessage(error) });
    if (reason === "PASSWORD_COMPROMISED") return fail(authErrorMessage(error), { password: authErrorMessage(error) });
    return fail(authErrorMessage(error));
  }
  refresh(code);
  return { ok: true, message: hasPassword ? "Password changed. Your other devices have been signed out." : "Password set. You can now sign in with your email and password." };
}

export async function sendPhoneChangeCode(country: string, input: unknown): Promise<ActionResult> {
  await customerFor(country, "security");
  const parsed = phoneSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const taken = await getDb().user.findFirst({ where: { phoneNumber: parsed.data.phone }, select: { id: true } });
  if (taken) return fail(CHECK_FIELDS, { phone: "This number is already used by another account." });
  const problem = await sendPhoneCode(parsed.data.phone);
  if (problem) return problem;
  (await cookies()).set(PENDING_PHONE_COOKIE, parsed.data.phone, pendingPhoneCookie());
  return { ok: true, message: "We have sent a 6-digit code to this number." };
}

export async function confirmPhoneChange(country: string, input: unknown): Promise<ActionResult> {
  const { country: code } = await customerFor(country, "security");
  const parsed = codeSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const phone = (await cookies()).get(PENDING_PHONE_COOKIE)?.value;
  if (!phone) return fail("Your code has expired. Enter the number again.");
  const problem = await verifyPhoneCode(phone, parsed.data.code, true);
  if (problem) return problem;
  (await cookies()).delete(PENDING_PHONE_COOKIE);
  refresh(code);
  return { ok: true, message: "Phone number saved. You can sign in with an SMS code to this number." };
}

export async function connectGoogle(country: string): Promise<void> {
  const { country: code } = await customerFor(country, "security");
  const auth = await getAuth();
  const { url } = await auth.api.linkSocialAccount({ body: { provider: "google", callbackURL: paths(code).security }, headers: await headers() });
  redirect(url);
}

/** Signs out one device; the id is matched with the customer, so nobody can end another person's session. */
export async function signOutDevice(country: string, sessionId: string): Promise<void> {
  const { customer, country: code } = await customerFor(country, "security");
  await getDb().session.deleteMany({ where: { id: sessionId, userId: customer.id, NOT: { token: customer.sessionToken } } });
  refresh(code);
}

/** "Sign out everywhere" (flows.md, Customer accounts): every other device. */
export async function signOutOtherDevices(country: string): Promise<void> {
  const { country: code } = await customerFor(country, "security");
  const auth = await getAuth();
  await auth.api.revokeOtherSessions({ headers: await headers() });
  refresh(code);
}

export async function signOut(country: string): Promise<void> {
  const code = toCountryCode(country);
  const auth = await getAuth();
  await auth.api.signOut({ headers: await headers() });
  redirect(paths(code).home);
}

// ---------- Privacy (flows.md, Data protection duties) ----------

export async function updateProfile(country: string, input: unknown): Promise<ActionResult> {
  const { country: code } = await customerFor(country, "privacy");
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const auth = await getAuth();
  await auth.api.updateUser({ body: { name: parsed.data.name }, headers: await headers() });
  refresh(code);
  return { ok: true, message: "Your details are saved." };
}

const DELETION_BLOCKED = {
  order: "You have a paid order that is not delivered yet. We need your details to deliver it. You can delete your account once it arrives.",
  payment: "A payment is in progress. Wait 30 minutes, then try again.",
} as const;

/** Delete my account: the customer, their garage, wishlist, addresses, sessions, part requests and newsletter signup. Orders are kept without personal details (Q-14). */
export async function deleteAccount(country: string, input: unknown): Promise<ActionResult> {
  const { customer, country: code } = await customerFor(country, "privacy");
  const parsed = deleteAccountSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const db = getDb();
  const blocked = await deletionBlockedBy(db, customer.id);
  if (blocked) return fail(DELETION_BLOCKED[blocked]);
  // First, so that a storage problem stops here with the account still intact.
  if (customer.phoneNumber) await deletePartRequestsBy(customer.phoneNumber);
  const auth = await getAuth();
  await auth.api.signOut({ headers: await headers() });
  await db.$transaction(async (tx) => {
    await anonymiseOrders(tx, customer.id);
    if (customer.email) await tx.newsletterSubscriber.deleteMany({ where: { email: customer.email } });
    await tx.signInLock.deleteMany({ where: { key: { in: [customer.email ? `email:${customer.email}` : "", customer.phoneNumber ? `phone:${customer.phoneNumber}` : ""] } } });
    await tx.user.delete({ where: { id: customer.id } });
  });
  redirect(`${paths(code).home}?account=deleted`);
}
