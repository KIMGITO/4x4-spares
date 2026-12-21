import { createServer, type IncomingMessage } from "node:http";
import { FAKE_PAYSTACK_PORT } from "./fake-paystack-config";

/**
 * Stand-in for Paystack's API in browser tests: remembers each transaction and lets a test decide
 * its result with POST /test/settle. Started by playwright.config.ts. The app only talks to it
 * outside production (src/server/payments/paystack.ts).
 */
interface Transaction {
  readonly id: number;
  readonly reference: string;
  readonly amount: number;
  readonly currency: string;
  readonly email: string;
  readonly channels: readonly string[];
  readonly status: string;
  readonly receipt_number: string | null;
}

const transactions = new Map<string, Transaction>();
const NOT_FOUND = 404;
const OK = 200;

async function readJson(request: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = await Array.fromAsync(request);
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>;
}

async function answer(request: IncomingMessage): Promise<readonly [number, unknown]> {
  const path = request.url ?? "/";
  if (path === "/transaction/initialize") {
    const body = (await readJson(request)) as unknown as Pick<Transaction, "reference" | "amount" | "currency" | "email" | "channels">;
    transactions.set(body.reference, { ...body, id: transactions.size + 1, status: "abandoned", receipt_number: null });
    return [OK, { status: true, data: { access_code: `ac_${body.reference}`, reference: body.reference } }];
  }
  if (path === "/test/settle") {
    const { reference, ...change } = await readJson(request);
    const transaction = transactions.get(String(reference));
    if (!transaction) return [NOT_FOUND, { status: false }];
    const settled = { ...transaction, ...change } as Transaction;
    transactions.set(transaction.reference, settled);
    return [OK, settled];
  }
  const transaction = transactions.get(decodeURIComponent(path.split("/").pop() ?? ""));
  return transaction ? [OK, { status: true, data: transaction }] : [NOT_FOUND, { status: false, message: "Transaction reference not found" }];
}

createServer((request, response) => {
  void answer(request).then(([status, body]) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(body));
  });
}).listen(FAKE_PAYSTACK_PORT, () => console.log(`Fake Paystack on ${FAKE_PAYSTACK_PORT}`));
