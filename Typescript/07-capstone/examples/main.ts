/**
 * GUIDED EXAMPLE 07 — CAPSTONE MAP
 * Goal: show how domain types, a capability port, and a use case connect.
 * This is intentionally small; the practice project supplies the full design.
 * Run with: npm run learn -- 07
 */

// 1. REUSABLE TYPE BUILDING BLOCKS
type Brand<Value, Name extends string> = Value & { readonly __brand: Name };
type OrderId = Brand<string, "OrderId">;
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
type Order = Readonly<{ id: OrderId; status: "submitted"; total: number }>;

// 2. APPLICATION-OWNED CAPABILITY PORT
// The use case specifies exactly what it needs from any payment adapter.
interface PaymentGateway {
  charge(orderId: OrderId, amount: number, signal: AbortSignal): Promise<Result<{ transactionId: string }, "declined" | "unavailable">>;
}

// 3. USE-CASE FACTORY
// Injecting the gateway keeps orchestration independent from HTTP or an SDK.
function createCheckout(gateway: PaymentGateway) {
  return async (order: Order, signal: AbortSignal) => {
    const payment = await gateway.charge(order.id, order.total, signal);
    return payment.ok
      ? { ok: true, value: { ...order, status: "paid" as const, transactionId: payment.value.transactionId } } as const
      : payment;
  };
}

// 4. COMPOSITION ROOT WITH A DETERMINISTIC IN-MEMORY ADAPTER
const checkout = createCheckout({
  charge: async (_orderId, _amount, signal) => {
    signal.throwIfAborted();
    return { ok: true, value: { transactionId: "txn_1" } };
  }
});

// 5. EXECUTE FROM THE OUTSIDE
console.log(await checkout({ id: "ord_1" as OrderId, status: "submitted", total: 7500 }, AbortSignal.timeout(1000)));

// TRY IT:
// - Return a declined payment and inspect the preserved error.
// - Replace number with a Money value object.
// - Add inventory reservation and decide how to release it after a decline.
