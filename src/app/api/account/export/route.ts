import { NextResponse } from "next/server";
import { orderNumber } from "@/lib/orders/status";
import { deviceLabel } from "@/lib/sign-in";
import { getCustomer } from "@/server/auth/customer";
import { getDb } from "@/server/db";

const MINOR_PER_SHILLING = 100;

function toKes(minor: number | null): number | null {
  return minor === null ? null : minor / MINOR_PER_SHILLING;
}

/**
 * Download my data (flows.md, Data protection duties: My account, Privacy). Everything the store
 * keeps about the signed-in customer, as a JSON file. Passwords, tokens and session keys are never included.
 */
export async function GET(): Promise<NextResponse> {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in to download your data." }, { status: 401 });
  const db = getDb();
  const [user, accounts, sessions, garage, wishlist, addresses, newsletter, orders] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: customer.id }, select: { name: true, emailVerified: true, phoneNumberVerified: true, createdAt: true } }),
    db.account.findMany({ where: { userId: customer.id }, select: { providerId: true, createdAt: true } }),
    db.session.findMany({ where: { userId: customer.id }, select: { createdAt: true, updatedAt: true, ipAddress: true, userAgent: true } }),
    db.garageVehicle.findMany({ where: { userId: customer.id }, select: { year: true, createdAt: true, vehicle: { select: { make: true, model: true } } } }),
    db.wishlistItem.findMany({ where: { userId: customer.id }, select: { createdAt: true, product: { select: { name: true, sku: true } } } }),
    db.address.findMany({ where: { userId: customer.id }, select: { label: true, recipientName: true, phoneNumber: true, town: true, details: true, landmark: true, isDefault: true, createdAt: true } }),
    customer.email ? db.newsletterSubscriber.findUnique({ where: { email: customer.email }, select: { consentText: true, consentAt: true, confirmedAt: true, unsubscribedAt: true } }) : null,
    db.order.findMany({ where: { userId: customer.id }, orderBy: { createdAt: "desc" }, include: { lines: true, events: true, payments: true, shipment: true } }),
  ]);
  const data = {
    exportedAt: new Date().toISOString(),
    profile: { name: user.name, email: customer.email ?? null, emailConfirmed: user.emailVerified, phoneNumber: customer.phoneNumber ?? null, phoneConfirmed: user.phoneNumberVerified, createdAt: user.createdAt },
    signInMethods: accounts.map((account) => ({ method: account.providerId === "credential" ? "email and password" : account.providerId, addedAt: account.createdAt })),
    devices: sessions.map((session) => ({ device: deviceLabel(session.userAgent), ipAddress: session.ipAddress, signedInAt: session.createdAt, lastActive: session.updatedAt })),
    garage: garage.map((entry) => ({ vehicle: `${entry.vehicle.make} ${entry.vehicle.model}`, year: entry.year, savedAt: entry.createdAt })),
    wishlist: wishlist.map((entry) => ({ product: entry.product.name, sku: entry.product.sku, savedAt: entry.createdAt })),
    addresses,
    newsletter,
    orders: orders.map((order) => ({
      number: orderNumber(order.seq),
      status: order.status,
      placedAt: order.createdAt,
      deliverTo: { name: order.contactName, phoneNumber: order.phoneNumber, email: order.email, address: order.addressDetails, landmark: order.landmark, town: order.town, pickup: order.isPickup },
      items: order.lines.map((line) => ({ name: line.name, quantity: line.quantity, unitPriceKes: toKes(line.unitPriceMinor) })),
      chargesKes: {
        items: toKes(order.itemsMinor),
        shipping: toKes(order.shippingMinor),
        dutyAndVat: toKes(order.dutyVatMinor),
        clearing: toKes(order.clearingMinor),
        delivery: toKes(order.deliveryMinor),
        discount: toKes(order.discountMinor),
        total: toKes(order.totalMinor),
      },
      payments: order.payments.map((payment) => ({ method: payment.channel, status: payment.status, amountKes: toKes(payment.amountMinor), receipt: payment.receipt, startedAt: payment.createdAt })),
      shipment: order.shipment && { carrier: order.shipment.carrier, trackingNumber: order.shipment.trackingNumber },
      history: order.events.map((event) => ({ status: event.toStatus, at: event.at })),
      updates: { sms: order.notifySms, email: order.notifyEmail },
    })),
    // Reviews are added here when they are built (Phase 6).
  };
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="4x4-parts-connect-my-data.json"',
      "Cache-Control": "private, no-store",
    },
  });
}
