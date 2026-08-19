/**
 * PRACTICE 02 — NOTIFICATION CONTRACTS
 * Objective: design from consumer needs and keep implementations replaceable.
 *
 * Milestone 1: Define Notification<TPayload>, DeliveryReceipt, and DeliveryError
 * using aliases for closed data and unions.
 * Milestone 2: Define a narrow Transport<TPayload> capability interface.
 * Milestone 3: Implement EmailTransport and SmsTransport behind that contract.
 * Milestone 4: Create NotificationService by injecting transports and Clock.
 * Milestone 5: Add generic middleware that may enrich or reject a notification.
 *
 * Completion checks
 * - An in-memory fake transport can test the service without network calls.
 * - A failed delivery retains a typed reason.
 * - Comments justify interface versus alias at two design points.
 */

export {};
