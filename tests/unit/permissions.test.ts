import { describe, expect, it } from "vitest";
import { isStaffRole, ROLES, type RoleName } from "@/server/auth/permissions";

/** Ask the role map one question: may this role do this action? */
function can(role: RoleName, resource: string, action: string): boolean {
  const result = ROLES[role].authorize({ [resource]: [action] } as never); // authorize is typed per role; the test probes any pair
  return result.success;
}

describe("role permissions match flows.md 'Who uses the system'", () => {
  it("Owner can do everything, including team, security, refunds and payment methods", () => {
    expect(can("owner", "team", "manage")).toBe(true);
    expect(can("owner", "security", "manage")).toBe(true);
    expect(can("owner", "refund", "issue")).toBe(true);
    expect(can("owner", "payment", "configure")).toBe(true);
  });

  it("Manager: orders, products, prices, content, refunds; no team or security", () => {
    expect(can("manager", "order", "update")).toBe(true);
    expect(can("manager", "price", "update")).toBe(true);
    expect(can("manager", "content", "publish")).toBe(true);
    expect(can("manager", "refund", "issue")).toBe(true);
    expect(can("manager", "team", "manage")).toBe(false);
    expect(can("manager", "security", "manage")).toBe(false);
  });

  it("Sales: orders, messages, customers; no prices or refunds (A-03)", () => {
    expect(can("sales", "order", "view")).toBe(true);
    expect(can("sales", "message", "reply")).toBe(true);
    expect(can("sales", "customer", "view")).toBe(true);
    expect(can("sales", "product", "view")).toBe(true);
    expect(can("sales", "price", "update")).toBe(false);
    expect(can("sales", "refund", "issue")).toBe(false);
    expect(can("sales", "quote", "send")).toBe(false);
  });

  it("Stock: packing, products and stock; no prices or refunds", () => {
    expect(can("stock", "order", "pack")).toBe(true);
    expect(can("stock", "product", "stock")).toBe(true);
    expect(can("stock", "price", "update")).toBe(false);
    expect(can("stock", "refund", "issue")).toBe(false);
  });

  it("no role can delete or edit the audit log (A-12)", () => {
    (Object.keys(ROLES) as RoleName[]).forEach((role) => {
      expect(can(role, "audit", "delete")).toBe(false);
      expect(can(role, "audit", "update")).toBe(false);
    });
  });

  it("customers have no admin permissions and are not staff", () => {
    expect(can("customer", "order", "view")).toBe(false);
    expect(isStaffRole("customer")).toBe(false);
    expect(isStaffRole(null)).toBe(false);
    expect(isStaffRole("owner")).toBe(true);
  });
});
