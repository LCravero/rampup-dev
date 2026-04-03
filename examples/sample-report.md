# Onboarding Report — payments-api

> Generated on 2026-03-31 · `/rampup` skill · Claude Code

---

## 1. Project Overview

| Field | Value |
|---|---|
| **Project Type** | Backend |
| **Primary Language(s)** | TypeScript 5.4 |
| **Framework(s)** | NestJS 10 |
| **Package Manager** | pnpm |
| **Runtime Version(s)** | Node.js 20 LTS |
| **Repository** | github.com/acme/payments-api |
| **Analyzed Path** | `.` |

A RESTful API that handles payment processing, subscription management, and billing for the ACME platform. It integrates with Stripe for payment intents and webhooks, uses PostgreSQL as its primary data store, and sends transactional emails through SendGrid. The service exposes a REST API consumed by the ACME web and mobile clients.

---

## 2. Technology Stack

### Languages & Runtimes
- TypeScript 5.4
- Node.js 20 LTS

### Frameworks & Libraries

**Core Framework**
- NestJS 10 — modular, decorator-based architecture with dependency injection

**Database / ORM**
- PostgreSQL 15 + Prisma 5

**Authentication**
- JWT with `passport-jwt` and `@nestjs/passport`

**HTTP Client**
- Axios (via `@nestjs/axios`) for external service calls

**Testing**
- Jest 29 + Supertest for integration tests

**Build & Tooling**
- TypeScript compiler (`tsc`) + `ts-node` for local dev
- `@nestjs/cli` for code generation

**Linting & Formatting**
- ESLint + Prettier

### Infrastructure & DevOps
- Docker + docker-compose for local development
- GitHub Actions for CI/CD
- Deployed on AWS ECS (Fargate) behind an Application Load Balancer

---

## 3. Architecture

**Pattern**: Feature-Based / Vertical Slices

The codebase is organized around business capabilities rather than technical layers. Each feature module (`auth`, `orders`, `payments`, `subscriptions`, `notifications`) is self-contained and exposes its own controller, service, and repository. Cross-cutting concerns live in `common/` (guards, interceptors, pipes, decorators) and `config/` (environment loading, database connection).

NestJS modules enforce explicit dependency declarations — each feature module imports only what it needs. This keeps coupling visible and intentional. The `AppModule` at the root wires everything together and registers global middleware.

Data access uses Prisma as both the ORM and the migration tool. The `PrismaService` is a global singleton shared across all feature modules, injected wherever database access is needed.

### High-Level Layer Diagram

```mermaid
graph TD
    Client(["Client (Web / Mobile)"]) --> Controllers["Controllers\n(auth, orders, payments)"]
    Controllers --> Services["Services\n(business logic)"]
    Services --> Repositories["Repositories\n(Prisma queries)"]
    Repositories --> DB[("PostgreSQL")]
    Services --> Stripe(["Stripe API"])
    Services --> SendGrid(["SendGrid API"])
    Services --> S3(["AWS S3"])
    Controllers --> Guards["Guards\n(JWT, Roles)"]
    Controllers --> Interceptors["Interceptors\n(logging, transform)"]
```

---

## 4. Folder Structure

```
payments-api/
  src/
    modules/
      auth/               — JWT authentication and user session management
      orders/             — Order lifecycle (create, update, fulfil, cancel)
      payments/           — Stripe integration, payment intents, webhook handling
      subscriptions/      — Subscription plans and billing cycles
      notifications/      — Email delivery via SendGrid
      users/              — User profile CRUD
    common/
      guards/             — JWT and role-based access guards
      interceptors/       — Logging and response transform interceptors
      pipes/              — Validation pipes (class-validator)
      decorators/         — @CurrentUser, @Roles, and other custom decorators
      filters/            — Global exception filter
    config/               — Environment variable loading and validation (Zod)
    prisma/               — Prisma schema, migrations, and seed script
    app.module.ts         — Root module: registers all feature modules and globals
    main.ts               — Bootstrap: Fastify adapter, global pipes, Swagger
  test/
    integration/          — Supertest integration tests per feature module
    e2e/                  — End-to-end happy-path tests
  prisma/
    schema.prisma         — Database schema
    migrations/           — Prisma migration history
  .github/
    workflows/            — CI/CD pipeline definitions
  docker-compose.yml      — Local development services (PostgreSQL, Redis)
  Dockerfile              — Multi-stage production image
```

### Key Directories

| Directory | Purpose |
|---|---|
| `src/modules/` | All feature modules — one directory per business capability |
| `src/modules/auth/` | JWT issuance, refresh, and guard logic |
| `src/modules/payments/` | Stripe payment intents and webhook processing |
| `src/common/` | Shared infrastructure: guards, interceptors, pipes, decorators |
| `src/config/` | Environment variable schema and validation |
| `src/prisma/` | Prisma client singleton and helper utilities |
| `test/integration/` | Feature-level integration tests hitting a real test DB |
| `prisma/` | Database schema and migration history |

---

## 5. External Services & APIs

| Service | Type | Used For | Config Location |
|---|---|---|---|
| PostgreSQL 15 | Database | Primary data store | `docker-compose.yml` / `DATABASE_URL` |
| Redis 7 | Cache | Session tokens, rate limiting, job queue | `docker-compose.yml` / `REDIS_URL` |
| Stripe | REST API | Payment intents, subscription billing, webhooks | `src/modules/payments/stripe.service.ts` / `STRIPE_SECRET_KEY` |
| SendGrid | REST API | Transactional emails (welcome, receipt, password reset) | `src/modules/notifications/email.service.ts` / `SENDGRID_API_KEY` |
| AWS S3 | Object Storage | Invoice PDF storage and user avatar uploads | `src/common/storage/s3.service.ts` / `AWS_S3_BUCKET` |
| BullMQ | Job Queue | Async email delivery, scheduled billing jobs | `src/modules/notifications/` / `REDIS_URL` |

---

## 6. Core Services / Modules

| Module | Location | Responsibility | Key Dependencies | Key Dependents |
|---|---|---|---|---|
| `AuthService` | `src/modules/auth/auth.service.ts` | JWT issuance and refresh, login/logout, password hashing | `UserRepository`, `TokenService` | `AuthController`, `JwtStrategy` |
| `UserRepository` | `src/modules/users/user.repository.ts` | All Prisma queries for the `User` model | `PrismaService` | `AuthService`, `UserService` |
| `OrderService` | `src/modules/orders/order.service.ts` | Order creation, status transitions, fulfilment logic | `OrderRepository`, `PaymentService`, `NotificationService` | `OrderController` |
| `PaymentService` | `src/modules/payments/payment.service.ts` | Stripe payment intent creation, webhook signature verification, refund processing | `StripeClient`, `OrderRepository` | `OrderService`, `WebhookController` |
| `SubscriptionService` | `src/modules/subscriptions/subscription.service.ts` | Subscription plan management, renewal scheduling via BullMQ | `StripeClient`, `UserRepository`, `NotificationService` | `SubscriptionController` |
| `NotificationService` | `src/modules/notifications/notification.service.ts` | Queues email jobs in BullMQ, delegates to `EmailService` for SendGrid delivery | `EmailService`, `BullMQ` | `OrderService`, `AuthService`, `SubscriptionService` |
| `EmailService` | `src/modules/notifications/email.service.ts` | Builds SendGrid payloads, sends transactional emails | SendGrid SDK | `NotificationService` |
| `PrismaService` | `src/prisma/prisma.service.ts` | Prisma client singleton with connection lifecycle management | PostgreSQL | All repositories |

### Module Dependency Map

```mermaid
graph LR
    AuthCtrl[AuthController] --> AuthSvc[AuthService]
    OrderCtrl[OrderController] --> OrderSvc[OrderService]
    PayCtrl[PaymentController] --> PaySvc[PaymentService]
    SubCtrl[SubscriptionController] --> SubSvc[SubscriptionService]
    WebhookCtrl[WebhookController] --> PaySvc

    AuthSvc --> UserRepo[UserRepository]
    AuthSvc --> TokenSvc[TokenService]
    OrderSvc --> OrderRepo[OrderRepository]
    OrderSvc --> PaySvc
    OrderSvc --> NotifSvc[NotificationService]
    PaySvc --> Stripe[(Stripe API)]
    SubSvc --> Stripe
    SubSvc --> NotifSvc
    NotifSvc --> EmailSvc[EmailService]
    EmailSvc --> SendGrid[(SendGrid API)]

    UserRepo --> Prisma[(PrismaService)]
    OrderRepo --> Prisma
```

---

## 7. Core Flows & Use Cases

---

### 7.1 — User Registration

**Trigger**: `POST /auth/register` · HTTP
**Primary Actors**: Client, AuthController, AuthService, UserRepository, NotificationService, EmailService
**Summary**: The client submits email and password. The controller delegates to `AuthService`, which checks for an existing user, hashes the password with bcrypt, persists the new user via `UserRepository`, enqueues a welcome email through `NotificationService`, and returns a signed JWT pair.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant Ctrl as AuthController
    participant Svc as AuthService
    participant Repo as UserRepository
    participant Notif as NotificationService
    participant Email as EmailService

    C->>Ctrl: POST /auth/register {email, password}
    Ctrl->>Svc: register(dto)
    Svc->>Repo: findByEmail(email)
    Repo-->>Svc: null (user not found)
    Svc->>Svc: hashPassword(password)
    Svc->>Repo: create({email, passwordHash})
    Repo-->>Svc: User
    Svc->>Notif: sendWelcome(user)
    Notif->>Email: enqueue(WelcomeEmail, user)
    Email-->>Notif: jobId
    Notif-->>Svc: ok
    Svc-->>Ctrl: {accessToken, refreshToken}
    Ctrl-->>C: 201 Created {accessToken, refreshToken}
```

---

### 7.2 — Process Payment

**Trigger**: `POST /payments/checkout` · HTTP
**Primary Actors**: Client, PaymentController, PaymentService, OrderRepository, StripeClient
**Summary**: An authenticated client submits an order ID and payment method. The controller passes the DTO to `PaymentService`, which retrieves the order from the database, creates a Stripe payment intent for the order total, updates the order status to `pending`, and returns the Stripe `clientSecret` for the client to confirm the payment on the frontend.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant Ctrl as PaymentController
    participant Svc as PaymentService
    participant Repo as OrderRepository
    participant Stripe as Stripe API

    C->>Ctrl: POST /payments/checkout {orderId, paymentMethodId}
    Ctrl->>Svc: processPayment(dto)
    Svc->>Repo: findById(orderId)
    Repo-->>Svc: Order
    Svc->>Stripe: createPaymentIntent({amount, currency, metadata})
    Stripe-->>Svc: PaymentIntent {id, clientSecret}
    Svc->>Repo: updateStatus(orderId, "pending", {stripeIntentId})
    Repo-->>Svc: Order
    Svc-->>Ctrl: {clientSecret}
    Ctrl-->>C: 200 OK {clientSecret}
```

---

### 7.3 — Stripe Webhook Processing

**Trigger**: `POST /webhooks/stripe` · HTTP (called by Stripe)
**Primary Actors**: Stripe, WebhookController, PaymentService, OrderService, NotificationService
**Summary**: Stripe delivers an event to the webhook endpoint. The controller verifies the signature using the Stripe webhook secret, then routes the event to `PaymentService`. For `payment_intent.succeeded`, the payment service marks the order as `paid` and triggers a confirmation email. For `payment_intent.payment_failed`, it marks the order as `failed` and notifies the user.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant Stripe as Stripe
    participant Ctrl as WebhookController
    participant PaySvc as PaymentService
    participant OrderSvc as OrderService
    participant Notif as NotificationService

    Stripe->>Ctrl: POST /webhooks/stripe {payload, stripe-signature}
    Ctrl->>Ctrl: verifySignature(payload, secret)
    alt invalid signature
        Ctrl-->>Stripe: 400 Bad Request
    else valid signature
        Ctrl->>PaySvc: handleEvent(event)
        alt event = payment_intent.succeeded
            PaySvc->>OrderSvc: markPaid(orderId)
            OrderSvc-->>PaySvc: Order
            PaySvc->>Notif: sendPaymentConfirmation(order)
            Notif-->>PaySvc: ok
        else event = payment_intent.payment_failed
            PaySvc->>OrderSvc: markFailed(orderId)
            OrderSvc-->>PaySvc: Order
            PaySvc->>Notif: sendPaymentFailed(order)
            Notif-->>PaySvc: ok
        end
        PaySvc-->>Ctrl: void
        Ctrl-->>Stripe: 200 OK
    end
```

---

## 8. CI/CD & Deployment

### Pipeline Overview

GitHub Actions with three workflows: `ci.yml` (runs on every push and PR), `deploy-staging.yml` (runs on merge to `develop`), and `deploy-production.yml` (runs on merge to `main` with a manual approval gate).

| Stage | Trigger | Actions |
|---|---|---|
| Lint & Type-check | Every push / PR | `eslint`, `tsc --noEmit` |
| Unit Tests | Every push / PR | `jest --testPathPattern=src` |
| Integration Tests | Every push / PR | Spin up Postgres via service container, run `jest --testPathPattern=test/integration` |
| Build | Merge to `develop` or `main` | `docker build`, push image to AWS ECR |
| Deploy Staging | Merge to `develop` | Update ECS task definition, rolling deploy |
| Deploy Production | Merge to `main` + manual approval | Update ECS task definition, rolling deploy |

### Environments

| Environment | Branch | Deploy Method | URL/Host |
|---|---|---|---|
| Local | any | `docker-compose up` | `localhost:3000` |
| Staging | `develop` | Auto on merge | `staging-api.acme.com` |
| Production | `main` | Manual approval | `api.acme.com` |

### Docker

Multi-stage build with three stages: `deps` (installs all dependencies), `builder` (compiles TypeScript), `runner` (copies compiled output and production dependencies only).

```
Base image:   node:20-alpine
Exposed port: 3000
Build stages: deps → builder → runner
Final image:  ~180 MB (node:20-alpine + dist/ + node_modules prod only)
```

---

## 9. Testing Strategy

### Overview

| Type | Framework | Location | Run Command |
|---|---|---|---|
| Unit | Jest 29 | `src/**/*.spec.ts` | `pnpm test` |
| Integration | Jest + Supertest | `test/integration/**/*.spec.ts` | `pnpm test:integration` |
| E2E | Jest + Supertest | `test/e2e/**/*.spec.ts` | `pnpm test:e2e` |

**Total test files:** 847 (unit: 620, integration: 195, e2e: 32)

### Coverage

Istanbul (via Jest `--coverage`). Configured in `jest.config.ts`:
- Branches: 80%
- Functions: 85%
- Lines: 85%
- Statements: 85%

Reports generated to `coverage/` (excluded from git). Uploaded to Codecov in CI.

### Key Testing Patterns

- **Mocking strategy**: Unit tests mock all dependencies with `jest.fn()` / `jest.spyOn()`. Integration tests use a real PostgreSQL database (separate `test` database, seeded per suite). Stripe calls are mocked in integration tests using `stripe-mock`.
- **Test data**: Factory functions in `test/factories/` using `@faker-js/faker`. Each integration test suite runs a `beforeEach` that truncates affected tables and re-seeds.
- **Test database**: Separate database `payments_api_test`. Provisioned via `docker-compose.yml` service `db-test`. Migrations run automatically before the test suite via `prisma migrate deploy`.

---

## 10. Quick Reference

### Key Commands

| Action | Command |
|---|---|
| Install dependencies | `pnpm install` |
| Start dev server | `pnpm start:dev` |
| Run unit tests | `pnpm test` |
| Run integration tests | `pnpm test:integration` |
| Run E2E tests | `pnpm test:e2e` |
| Build for production | `pnpm build` |
| Lint | `pnpm lint` |
| Format | `pnpm format` |
| Start with Docker | `docker-compose up` |
| Run DB migrations | `npx prisma migrate dev` |
| Open Prisma Studio | `npx prisma studio` |
| Generate Prisma client | `npx prisma generate` |

### Key Files

| File | Purpose |
|---|---|
| `src/main.ts` | Application bootstrap — Fastify adapter, global pipes, Swagger setup |
| `src/app.module.ts` | Root module — registers all feature modules and global providers |
| `src/config/` | Environment variable schema (Zod) and validation |
| `src/prisma/prisma.service.ts` | Prisma client singleton |
| `src/modules/payments/payment.service.ts` | Core payment logic and Stripe integration |
| `src/common/guards/jwt.guard.ts` | JWT authentication guard applied to protected routes |
| `prisma/schema.prisma` | Database schema — source of truth for all models |
| `docker-compose.yml` | Local development service topology (Postgres, Redis) |
| `.env.example` | Reference for all required environment variables |
| `test/factories/` | Test data factories using faker |

### Environment Variables

```bash
# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/payments_api
DATABASE_TEST_URL=postgresql://postgres:password@localhost:5432/payments_api_test

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Redis
REDIS_URL=redis://localhost:6379

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# SendGrid
SENDGRID_API_KEY=SG....
SENDGRID_FROM_EMAIL=noreply@acme.com

# AWS S3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
AWS_S3_BUCKET=acme-payments-assets
```

---

*Report generated with `/rampup` — Claude Code skill*
