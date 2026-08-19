/**
 * GUIDED EXAMPLE 04B
 * Goal: consume a class through its public module boundary.
 * Read account.ts first. Run with: npm run learn -- 04
 */
import { Account, InsufficientFundsError } from "./account.ts";

// 1. Construct a valid object through its constructor.
const account = new Account("acc_1", 10_000);
// 2. Change state only through behavior that protects the invariant.
account.withdraw(2_500, "Course materials");

// 3. Narrow unknown caught values before reading specialized fields.
try {
  account.withdraw(20_000, "Impossible purchase");
} catch (error: unknown) {
  if (error instanceof InsufficientFundsError) console.log(error.message);
  else throw error;
}
// 4. Observe state through readonly public views.
console.log({ balance: account.balance, history: account.history });

// TRY IT:
// - Attempt account.history.push(...); explain why it fails.
// - Add a transferTo method and decide how to avoid a half-completed transfer.
