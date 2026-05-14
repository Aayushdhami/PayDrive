# Enterprise Payment System: Technical Design & System Flow

This document provides a deep-dive analysis of the system architecture and the end-to-end lifecycle of a payment transaction.

---

## 1. High-Level Architecture

The system is built on **NestJS** and follows a **Modular Monolith** pattern with **Domain-Driven Design (DDD)** principles. It leverages **Redis** for asynchronous processing (via BullMQ) and **PostgreSQL** for persistent state.

```mermaid
graph TD
    Client[Client / Mobile App] --> API[NestJS Gateway]
    API --> Auth[Auth Module]
    API --> Payments[Payments Module]
    
    subgraph "Core Domain"
        Payments --> Cards[Cards Module]
        Payments --> Bank[Mock Bank Simulator]
        Payments --> Retry[Retry Engine]
    end
    
    subgraph "Infrastructure"
        Payments --> DB[(PostgreSQL)]
        Retry --> Redis[(Redis / BullMQ)]
        Payments --> Kafka[Kafka Events]
    end
```

---

## 2. Core Payment Lifecycle

The payment flow is designed for **Atomic Reliability**. Every step is logged, and state transitions are strictly controlled.

### Step 1: Initiation
The user submits a payment request with a `cardToken`.
- **Validation**: NestJS Pipes validate the payload.
- **Idempotency**: The system checks if the `idempotencyKey` has already been processed to prevent double-charging.

### Step 2: State Initialization (`INITIATED`)
A new record is created in the `Transaction` table.
- **State History**: An entry is created in `TransactionStateHistory` to track the transition from `null` to `INITIATED`.

### Step 3: Bank Communication (`PROCESSING`)
The system attempts to charge the card.
- **Decryption**: The `EncryptionService` decrypts the PII (Sensitive Card Data) just before the external call.
- **Mock Bank**: The request is routed to `MockBankService` which simulates various network and business outcomes (Success, Insufficient Funds, Timeout).

### Step 4: Outcome Handling
The system handles the bank's response based on the status:

| Bank Status | Action | Final Transaction Status |
| :--- | :--- | :--- |
| `SUCCESS` | Record success, update metrics. | `CAPTURED` |
| `DECLINED` | Logic failure (e.g., No Funds). | `FAILED` |
| `TIMEOUT` | Transient failure. Schedule Retry. | `RETRYING` |
| `RATE_LIMIT` | Infrastructure failure. Schedule Retry. | `RETRYING` |

---

## 3. Asynchronous Retry Mechanism

When a "Retryable" error occurs (e.g., Network Timeout), the system doesn't block the user. It hands off the task to the **Retry Engine**.

```mermaid
sequenceDiagram
    participant P as PaymentsService
    participant R as RetryService (BullMQ)
    participant W as RetryProcessor (Worker)
    participant B as MockBank

    P->>B: Call Bank (Result: Timeout)
    P->>R: scheduleRetry(transactionId, attempt=1)
    R-->>P: Acknowledged
    Note over R: Exponential Backoff (Wait 2^attempt sec)
    R->>W: Trigger Job
    W->>B: Re-attempt Payment
    B-->>W: Result: Success
    W->>P: updateStatus(CAPTURED)
```

**Key Features of the Retry Engine:**
- **Exponential Backoff**: Prevents hammering external APIs during outages (e.g., 2s, 4s, 8s delay).
- **Jitter**: Adds random noise to the delay to prevent "thundering herd" problems.
- **Durability**: Since BullMQ uses Redis, retries survive application restarts.

---

## 4. Security & Compliance (PCI-DSS Context)

1.  **Tokenization**: PANs (Card Numbers) are never stored in plain text. They are encrypted at rest using `AES-256-GCM`.
2.  **Audit Trail**: The `TransactionStateHistory` table provides an immutable record of every status change, who changed it, and why.
3.  **Scoped Access**: Services only have access to the modules they need (e.g., `Payments` can access `Cards`, but `Users` cannot).

---

## 5. Observability Stack

The system is instrumented for enterprise-level monitoring:
- **Metrics**: Real-time counters for `payment_success_total`, `payment_failure_total`, and histograms for `payment_latency_seconds`.
- **Structured Logging**: Using `Winston/Pino` with context-aware tags (e.g., `transactionId`, `userId`).
- **Smoke Testing**: A dedicated `smoke-test.sh` script validates that all core paths (Auth -> Card -> Pay) are functional in any environment.

---

## 6. Data Model Overview

| Entity | Purpose |
| :--- | :--- |
| **User** | Identity and profile information. |
| **Card** | Tokenized card data (encrypted). |
| **Transaction** | Current state, amount, and reference keys. |
| **StateHistory** | The "Log of Truth" for transaction progression. |
| **RetryLogs** | Tracks attempt counts and error reasons for the Retry Engine. |


