// @vitest-environment node
import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { toCharge } from "@/server/payments/charge";
import { validSignature } from "@/server/payments/signature";

const SECRET = "sk_test_unit";
const BODY = JSON.stringify({ event: "charge.success", data: { reference: "4PC-1", amount: 100 } });
const sign = (body: string, secret = SECRET): string => createHmac("sha512", secret).update(body).digest("hex");

describe("Paystack webhook signature (HMAC-SHA512)", () => {
  it("accepts Paystack's signature of the exact body", async () => {
    expect(await validSignature(BODY, sign(BODY), SECRET)).toBe(true);
  });

  it.each([
    ["missing", null],
    ["empty", ""],
    ["not hex", "zz"],
    ["made with another key", sign(BODY, "sk_test_other")],
    ["cut short", sign(BODY).slice(2)],
  ])("refuses a signature that is %s", async (_case, header) => {
    expect(await validSignature(BODY, header, SECRET)).toBe(false);
  });

  it("refuses a body changed after signing", async () => {
    expect(await validSignature(BODY.replace("100", "1"), sign(BODY), SECRET)).toBe(false);
  });

  it("refuses everything when no secret is set", async () => {
    expect(await validSignature(BODY, sign(BODY, ""), "")).toBe(false);
  });
});

describe("reading a Paystack transaction", () => {
  const data = { id: 7, reference: "4PC-1", status: "success", amount: 100_000, currency: "KES", channel: "mobile_money", receipt_number: "SLL7K2ABCD", gateway_response: "Approved" };

  it("keeps the M-Pesa receipt code", () => {
    expect(toCharge(data)).toEqual({ reference: "4PC-1", state: "succeeded", amountMinor: 100_000, currency: "KES", receipt: "SLL7K2ABCD", reason: undefined });
  });

  it("uses Paystack's id as the reference for a card", () => {
    expect(toCharge({ ...data, channel: "card", receipt_number: null })?.receipt).toBe("7");
  });

  it.each([["failed", "failed"], ["abandoned", "open"], ["ongoing", "open"], ["pending", "open"], ["something new", "open"]])("status %s means %s", (status, state) => {
    expect(toCharge({ ...data, status })?.state).toBe(state);
  });

  it("returns nothing for data it cannot read", () => {
    expect(toCharge({ reference: "x" })).toBeNull();
    expect(toCharge(null)).toBeNull();
  });
});
