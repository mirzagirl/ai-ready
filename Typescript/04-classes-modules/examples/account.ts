/** Module 04A: the public Account module and its protected invariants. */

// Exported type: callers may read transaction fields but not assign to them.
export type Transaction = Readonly<{ amount: number; description: string; at: Date }>;

// A runtime class lets callers narrow caught values with instanceof.
export class InsufficientFundsError extends Error {
  readonly requested: number;
  readonly available: number;

  constructor(requested: number, available: number) {
    super(`Requested ${requested}; only ${available} available`);
    this.name = "InsufficientFundsError";
    this.requested = requested;
    this.available = available;
  }
}

export class Account {
  // # makes this field private at JavaScript runtime, not just during checking.
  #transactions: Transaction[] = [];
  readonly id: string;

  constructor(id: string, openingBalance = 0) {
    this.id = id;
    if (openingBalance) this.deposit(openingBalance, "Opening balance");
  }

  // Balance is derived from the ledger, leaving one source of truth.
  get balance(): number { return this.#transactions.reduce((sum, entry) => sum + entry.amount, 0); }
  // Return copies so a caller cannot mutate private transaction objects.
  get history(): readonly Transaction[] { return this.#transactions.map((entry) => ({ ...entry })); }

  deposit(amount: number, description: string): void { this.record(Math.abs(amount), description); }
  withdraw(amount: number, description: string): void {
    if (amount > this.balance) throw new InsufficientFundsError(amount, this.balance);
    this.record(-Math.abs(amount), description);
  }

  private record(amount: number, description: string): void {
    this.#transactions.push({ amount, description, at: new Date() });
  }
}
