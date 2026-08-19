/**
 * GUIDED EXAMPLE 02
 * Goal: make a login use case independent of time, logging, and storage technology.
 * Run with: npm run learn -- 02
 */

// 1. SMALL CAPABILITY INTERFACES
// Each interface describes only what the consumer needs.
interface Clock { now(): Date }
interface Logger { info(message: string, context?: Readonly<Record<string, unknown>>): void }
interface Repository<Entity, Id> {
  find(id: Id): Promise<Entity | undefined>;
  save(entity: Entity): Promise<void>;
}

// 2. DOMAIN TYPES
// The brand prevents an arbitrary string from being used accidentally as a UserId.
type UserId = string & { readonly __brand: "UserId" };
type User = Readonly<{ id: UserId; email: string; lastLoginAt?: Date }>;
type Dependencies = Readonly<{ clock: Clock; logger: Logger; users: Repository<User, UserId> }>;

// 3. DEPENDENCY INJECTION
// This factory receives capabilities once and returns the focused use-case function.
function createRecordLogin({ clock, logger, users }: Dependencies) {
  return async (id: UserId): Promise<User | undefined> => {
    const user = await users.find(id);
    if (!user) return undefined;
    const updated = { ...user, lastLoginAt: clock.now() };
    await users.save(updated);
    logger.info("login recorded", { userId: id });
    return updated;
  };
}

// 4. IN-MEMORY ADAPTER
// A Map is enough for this example because structural typing cares about behavior.
const memory = new Map<UserId, User>();
// In production, construct a branded ID only after validating external input.
const id = "user-1" as UserId;
memory.set(id, { id, email: "learner@example.com" });

const recordLogin = createRecordLogin({
  // Fixed time makes this example deterministic and makes tests reliable.
  clock: { now: () => new Date("2026-01-01T00:00:00Z") },
  logger: { info: (message, context) => console.log(message, context) },
  users: { find: async (key) => memory.get(key), save: async (user) => void memory.set(user.id, user) }
});

// 5. EXECUTE THE USE CASE
console.log(await recordLogin(id));

// TRY IT:
// - Replace the logger with one that stores messages in an array.
// - Return undefined from users.find and predict which dependencies are called.
// - Add an AuditPublisher capability without changing the repository.
