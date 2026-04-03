# Onboarding Report — {project-name}

> Generated on {date} · `/rampup` skill · Claude Code

---

## 1. Project Overview

| Field | Value |
|---|---|
| **Project Type** | {Frontend / Backend / Fullstack / Library / CLI / Mobile / Infrastructure / Browser Extension / IDE Extension / Design System / Monorepo} |
| **Primary Language(s)** | {languages} |
| **Framework(s)** | {frameworks} |
| **Package Manager** | {npm / yarn / pnpm / pip / cargo / go modules / maven / bundler / hex} |
| **Runtime Version(s)** | {e.g., Node 20.x, Python 3.11, Go 1.22} |
| **Repository** | {git remote URL, or "local only"} |
| **Analyzed Path** | {path that was analyzed} |

{One-paragraph summary of what the project does. Derived from the README or manifest description. If no description is available, infer from the tech stack and folder structure.}

---

## 2. Technology Stack

### Languages & Runtimes
- {e.g., TypeScript 5.x}
- {e.g., Node.js 20 LTS}

### Frameworks & Libraries

**Core Framework**
- {e.g., Next.js 14 — fullstack React framework with App Router}

**Database / ORM**
- {e.g., PostgreSQL 15 + Prisma 5}

**Authentication**
- {e.g., NextAuth.js / Auth0 / JWT with jsonwebtoken}

**HTTP Client**
- {e.g., axios / fetch}

**State Management** *(frontend only)*
- {e.g., Zustand / Redux Toolkit / TanStack Query}

**Extension APIs** *(extensions only)*
- {e.g., Chrome Extensions Manifest V3 / WebExtensions API / VS Code Extension API / IntelliJ Platform SDK}

**Design Tokens** *(design systems only)*
- {e.g., Style Dictionary / Tokens Studio / CSS custom properties / JS theme object}

**Testing**
- {e.g., Jest + Testing Library / Vitest / pytest}

**Build & Tooling**
- {e.g., Vite / Webpack / esbuild / tsc}

**Linting & Formatting**
- {e.g., ESLint + Prettier / Ruff / golangci-lint}

### Infrastructure & DevOps
- {e.g., Docker + docker-compose}
- {e.g., GitHub Actions for CI/CD}
- {e.g., Deployed on Railway / Vercel / AWS ECS / GCP Cloud Run}

---

## 3. Architecture

**Pattern**: {MVC / Clean Architecture / Hexagonal / Feature-based / Layered / Microservices / Serverless / Event-Driven / CQRS / Monolith / Browser Extension Architecture / IDE Extension Architecture / Design System}

{2-3 paragraph description of how the architecture is organized: which layers exist, their responsibilities, and how data/control flows between them. Reference actual directory names.}

### High-Level Layer Diagram

```mermaid
graph TD
    A["Entry Point<br/>(routes / pages)"] --> B["Controllers / Handlers"]
    B --> C["Services / Use Cases"]
    C --> D["Repositories / Data Access"]
    D --> E[("Database")]
    C --> F["External Services"]
    F --> G["Third-party APIs"]
```

*Replace with actual layers found in the project.*

*For Browser Extension or IDE Extension projects, use this template instead:*

```mermaid
graph TD
    A["Popup / Sidebar UI"] --> B["Background Service Worker"]
    B --> C["Content Scripts"]
    C --> D["Web Page / Host App"]
    B --> E["Browser / IDE APIs"]
    B --> F[("Extension Storage")]
```

*For Design System projects, use this template instead:*

```mermaid
graph TD
    T["Design Tokens"] --> TH["Theme Provider"]
    TH --> P["Primitive Components"]
    P --> C["Composite Components"]
    S["Storybook"] --> P
    S --> C
```

---

## 4. Folder Structure

```
{project-root}/
  {dir-1}/          — {description of what lives here}
  {dir-2}/          — {description}
  {dir-3}/          — {description}
  ...
```

### Key Directories

| Directory | Purpose |
|---|---|
| `{src/}` | {Main application source code} |
| `{src/controllers/}` | {HTTP request handlers — thin layer that delegates to services} |
| `{src/services/}` | {Business logic — the core of the application} |
| `{src/repositories/}` | {Data access layer — all database queries live here} |
| `{tests/}` | {Test suite} |
| `{docs/}` | {Project documentation} |

*Fill in with actual directories discovered.*

---

## 5. External Services & APIs

| Service | Type | Used For | Config Location |
|---|---|---|---|
| {e.g., PostgreSQL} | Database | Primary data store | `docker-compose.yml` / `.env` |
| {e.g., Redis} | Cache | Session storage, job queues | `docker-compose.yml` / `.env` |
| {e.g., Stripe} | REST API | Payment processing | `src/lib/stripe.ts` |
| {e.g., SendGrid} | REST API | Transactional emails | `src/services/email.ts` |
| {e.g., AWS S3} | Object Storage | File uploads | `src/lib/storage.ts` |
| {e.g., RabbitMQ} | Message Queue | Async job processing | `src/queue/` |

*If no external services found, write: "No external services detected."*

---

## 6. Core Services / Modules

| Module | Location | Responsibility | Key Dependencies | Key Dependents |
|---|---|---|---|---|
| {e.g., AuthService} | `src/services/auth.ts` | Handles registration, login, token refresh, and logout | UserRepository, TokenService | AuthController |
| {e.g., UserRepository} | `src/repositories/user.ts` | All database queries for the User entity | PostgreSQL (via ORM) | AuthService, UserService |
| {e.g., OrderService} | `src/services/order.ts` | Order creation, validation, status transitions | OrderRepository, PaymentService | OrderController |
| {e.g., PaymentService} | `src/services/payment.ts` | Stripe integration, payment intent creation, webhook handling | StripeClient | OrderService |

### Module Dependency Map

```mermaid
graph LR
    AuthController --> AuthService
    AuthService --> UserRepository
    AuthService --> TokenService
    OrderController --> OrderService
    OrderService --> PaymentService
    OrderService --> InventoryService
    PaymentService --> StripeClient
```

*Replace with actual module dependencies found in the project.*

---

## 7. Core Flows & Use Cases

{Repeat the following block for each confirmed flow.}

---

### 7.{N} — {Flow Name, e.g., User Registration}

**Trigger**: {e.g., `POST /api/auth/register` · HTTP}
**Primary Actors**: {e.g., Client, AuthController, AuthService, UserRepository, EmailService}
**Summary**: {One paragraph describing what happens end-to-end: the request comes in, validation occurs, business rules are applied, data is persisted, response is returned.}

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant Client
    participant Controller as AuthController
    participant Service as AuthService
    participant Repo as UserRepository
    participant Email as EmailService

    Client->>Controller: POST /register {email, password}
    Controller->>Service: register(dto)
    Service->>Repo: findByEmail(email)
    Repo-->>Service: null (user not found)
    Service->>Service: hashPassword(password)
    Service->>Repo: create(user)
    Repo-->>Service: User
    Service->>Email: sendVerification(email)
    Email-->>Service: ok
    Service-->>Controller: User
    Controller-->>Client: 201 Created {userId}
```

*Replace with actual sequence traced from the codebase.*

---

## 8. CI/CD & Deployment

### Pipeline Overview

{Describe the CI/CD pipeline: what platform (GitHub Actions / GitLab CI / Jenkins / etc.), what stages it has, and what triggers each stage.}

| Stage | Trigger | Actions |
|---|---|---|
| {Lint & Test} | {Every push / PR} | {Run linter, run test suite} |
| {Build} | {Merge to main} | {Build Docker image, push to registry} |
| {Deploy Staging} | {Merge to develop} | {Deploy to staging environment} |
| {Deploy Production} | {Manual approval / tag} | {Deploy to production} |

### Environments

| Environment | Branch | Deploy Method | URL/Host |
|---|---|---|---|
| Local | any | `docker-compose up` | `localhost:3000` |
| Staging | `develop` | Auto on merge | `staging.example.com` |
| Production | `main` | Manual approval | `example.com` |

### Docker

{Describe the Dockerfile: base image, multi-stage builds if present, exposed ports, volumes.}

```
Base image: {e.g., node:20-alpine}
Exposed port: {e.g., 3000}
Build stages: {e.g., deps → builder → runner}
```

*If no Docker or CI/CD configuration found, write: "No CI/CD configuration detected."*

---

## 9. Testing Strategy

### Overview

| Type | Framework | Location | Run Command |
|---|---|---|---|
| Unit | {Jest / Vitest / pytest / go test} | `{src/**/*.test.ts}` | `{npm test}` |
| Integration | {Supertest / pytest / etc.} | `{tests/integration/}` | `{npm run test:int}` |
| E2E | {Cypress / Playwright / etc.} | `{e2e/}` | `{npm run test:e2e}` |

### Coverage

{Describe the coverage configuration: tool used (Istanbul/nyc, coverage.py, etc.), thresholds configured, where reports are generated.}

*If no coverage configured, write: "No coverage configuration found."*

### Key Testing Patterns

- **Mocking strategy**: {e.g., Jest mocks for external services, real database for integration tests}
- **Test data**: {e.g., Factories with faker, fixtures in `tests/fixtures/`, seeded DB}
- **Test database**: {e.g., Separate `test` DB, in-memory SQLite, Docker service in CI}

---

## 10. Quick Reference

### Key Commands

| Action | Command |
|---|---|
| Install dependencies | `{npm install / pip install -r requirements.txt / go mod tidy}` |
| Start dev server | `{npm run dev / python manage.py runserver / go run .}` |
| Run all tests | `{npm test / pytest / go test ./...}` |
| Run E2E tests | `{npm run test:e2e / npx playwright test}` |
| Build for production | `{npm run build / cargo build --release}` |
| Lint | `{npm run lint / ruff check . / golangci-lint run}` |
| Format | `{npm run format / ruff format . / gofmt -w .}` |
| Start with Docker | `{docker-compose up}` |
| Database migrations | `{npx prisma migrate dev / alembic upgrade head}` |

### Key Files

| File | Purpose |
|---|---|
| `{src/app.ts}` | Application bootstrap — registers middleware, routes, and plugins |
| `{src/config/}` | Configuration management — loads environment variables |
| `{src/services/}` | Business logic layer |
| `{src/repositories/}` | Data access layer |
| `{docker-compose.yml}` | Local development service topology |
| `{.env.example}` | Reference for required environment variables |
| `{tests/}` | Test suite root |

### Environment Variables

{List the required environment variables from `.env.example` / `.env.sample`, grouped by service.}

```bash
# Database
DATABASE_URL=

# Auth
JWT_SECRET=
JWT_EXPIRES_IN=

# External Services
STRIPE_SECRET_KEY=
SENDGRID_API_KEY=
```

---

*Report generated with `/rampup` — Claude Code skill*
