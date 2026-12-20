import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";

/**
 * The one map of who may do what (CLAUDE.md 6a). Source: flows.md "Who uses the system".
 * Every admin request is checked against this on the server (security check, section 9).
 * Nothing grants "delete" on the audit log: no role can edit it (test A-12).
 */
export const STATEMENTS = {
  ...defaultStatements,
  order: ["view", "update", "pack", "ship", "cancel"],
  quote: ["send"],
  refund: ["issue"],
  /** Product prices and costs. */
  price: ["update"],
  product: ["view", "create", "update", "stock"],
  message: ["view", "reply", "assign"],
  customer: ["view"],
  payment: ["view", "configure"],
  shipping: ["configure"],
  content: ["edit", "publish"],
  review: ["moderate"],
  analytics: ["view"],
  team: ["manage"],
  security: ["manage"],
  audit: ["view", "export"],
} as const;

export const accessControl = createAccessControl(STATEMENTS);

/** Owner: everything, including team, security, refunds and payment methods. */
const owner = accessControl.newRole({ ...STATEMENTS });

/** Manager: orders, products, prices, content, refunds; no team or security settings. */
const manager = accessControl.newRole({
  order: ["view", "update", "pack", "ship", "cancel"],
  quote: ["send"],
  refund: ["issue"],
  price: ["update"],
  product: ["view", "create", "update", "stock"],
  message: ["view", "reply", "assign"],
  customer: ["view"],
  payment: ["view"],
  shipping: ["configure"],
  content: ["edit", "publish"],
  review: ["moderate"],
  analytics: ["view"],
  audit: ["view"],
});

/** Sales: orders, messages, customers; no prices or refunds (product prices are read-only, test A-03). */
const sales = accessControl.newRole({
  order: ["view", "update"],
  product: ["view"],
  message: ["view", "reply", "assign"],
  customer: ["view"],
});

/** Stock: orders (packing), products and stock; no prices or refunds. */
const stock = accessControl.newRole({
  order: ["view", "pack", "ship"],
  product: ["view", "create", "update", "stock"],
});

/** Shoppers have no admin permissions. */
const customer = accessControl.newRole({});

export const ROLES = { owner, manager, sales, stock, customer } as const;

export type RoleName = keyof typeof ROLES;

export const STAFF_ROLES = ["owner", "manager", "sales", "stock"] as const satisfies readonly RoleName[];
export type StaffRole = (typeof STAFF_ROLES)[number];

export const CUSTOMER_ROLE: RoleName = "customer";

/** Shown in the admin top bar and team list. */
export const ROLE_LABELS: Readonly<Record<RoleName, string>> = {
  owner: "Owner",
  manager: "Manager",
  sales: "Sales",
  stock: "Stock",
  customer: "Customer",
};

export function isStaffRole(role: string | null | undefined): role is StaffRole {
  return STAFF_ROLES.some((staffRole) => staffRole === role);
}
