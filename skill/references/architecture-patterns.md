# Architecture Patterns Reference

Use this reference to map filesystem indicators to named architecture patterns.
For each pattern, read 2-3 representative files to confirm before naming it.

---

## MVC (Model-View-Controller)

**Primary indicators:**
- Directories named `controllers/`, `models/`, `views/`
- File naming: `UserController`, `PostModel`, `HomeView`
- Frameworks: Rails, Django, Laravel, Spring MVC, Express with MVC convention

**Confirmation:** Controller files import Model classes directly, no intermediate service layer.

**Description:** Three-layer separation. Controllers handle HTTP, Models hold data and business logic, Views render output. Common in Rails, Django, Laravel.

---

## Layered / N-Tier

**Primary indicators:**
- Directories: `presentation/` or `api/`, `business/` or `services/`, `data/` or `repositories/`, `domain/`
- Controllers exist but also have a services layer that controllers call into

**Confirmation:** Controller → Service → Repository chain is the dominant pattern. Services don't call other services (or do so sparingly).

**Description:** Strict layer hierarchy. Each layer can only call the layer directly below it. Very common in enterprise backends.

---

## Clean Architecture

**Primary indicators:**
- Directories: `domain/` or `core/`, `application/` or `use-cases/`, `infrastructure/` or `adapters/`, `presentation/` or `interface/`
- Entities in `domain/`, use cases in `application/`, framework-specific code in `infrastructure/`
- File naming: `CreateUserUseCase`, `UserEntity`, `UserRepositoryImpl`

**Confirmation:** Domain layer has zero imports from infrastructure or frameworks. Use cases only depend on domain entities and repository interfaces.

**Description:** Dependency inversion — inner layers know nothing about outer layers. Domain is pure business logic with no framework dependencies. Use cases orchestrate domain entities. Infrastructure implements interfaces defined in domain.

---

## Hexagonal Architecture (Ports & Adapters)

**Primary indicators:**
- Directories: `ports/` + `adapters/`, or `core/` + `driven/` + `driving/`
- Interfaces/traits in a `ports/` directory, implementations in `adapters/`
- File naming: `UserRepositoryPort`, `PostgresUserAdapter`, `HttpUserAdapter`

**Confirmation:** Core domain defines interfaces (ports); external implementations (adapters) implement those interfaces. No direct framework imports in core.

**Description:** Application core is surrounded by ports (interfaces) and adapters (implementations). Enables easy swap of infrastructure (e.g., switch from Postgres to MongoDB without touching business logic).

---

## Feature-Based / Vertical Slices

**Primary indicators:**
- Top-level directories named after business domains: `auth/`, `users/`, `orders/`, `payments/`, `notifications/`
- Each feature directory contains its own controller, service, repository, and model files
- No global `controllers/` or `services/` directories (or they are minimal scaffolding)

**Confirmation:** Opening `auth/` finds `auth.controller.ts`, `auth.service.ts`, `auth.repository.ts`, `auth.module.ts` all colocated.

**Description:** Code organized by business capability rather than technical layer. Each feature is self-contained. Common in NestJS, feature-modular Django, and large-scale frontend apps.

---

## Microservices

**Primary indicators:**
- Multiple `services/` subdirectories, each with their own `package.json` / `go.mod` / `Cargo.toml`
- `docker-compose.yml` defines multiple application services (not just databases)
- API Gateway file or directory (`gateway/`, `nginx.conf` routing to multiple backends)
- Monorepo tools: lerna, nx, turborepo, with multiple app packages

**Confirmation:** Each service is independently deployable — has its own entry point and manifest. Services communicate via HTTP, gRPC, or message queues.

**Description:** Application split into independently deployable services, each owning a bounded context and its own data store.

---

## Monolith (Traditional)

**Primary indicators:**
- Single `package.json` / `go.mod` / manifest at root
- Single entry point (`main.ts`, `app.py`, `main.go`)
- All code under a single `src/` directory tree
- No evidence of service boundaries

**Confirmation:** All routes, business logic, and database access are in one process.

**Description:** Single deployable unit containing all application functionality. Not inherently bad — many successful applications are monoliths.

---

## Event-Driven

**Primary indicators:**
- Directories: `events/`, `handlers/`, `listeners/`, `subscribers/`, `dispatchers/`
- Message queue integrations (see Track 3b)
- File naming: `OrderCreatedEvent`, `SendEmailOnOrderCreated`, `PaymentEventHandler`
- Event bus setup in application bootstrap

**Confirmation:** Business logic is triggered by events rather than direct function calls. Event publisher doesn't know about subscribers.

**Description:** Components communicate through events. Producers emit events, consumers react to them. Enables decoupling at the cost of traceability.

---

## CQRS (Command Query Responsibility Segregation)

**Primary indicators:**
- Directories: `commands/`, `queries/` (often with a `handlers/` subdirectory in each)
- File naming: `CreateOrderCommand`, `CreateOrderHandler`, `GetOrderQuery`, `GetOrderQueryHandler`
- Sometimes combined with Event Sourcing (`events/`, `projections/`)

**Confirmation:** Write operations go through Commands, read operations through Queries. These hit different models or databases.

**Description:** Read and write models are separated. Commands mutate state, Queries read it. Common with MediatR (.NET), CQRS libraries in TypeScript/Java.

---

## Serverless / Functions

**Primary indicators:**
- `serverless.yml` or `serverless.yaml` (Serverless Framework)
- AWS SAM template (`template.yaml` or `template.json`)
- Directories: `functions/`, `lambdas/`, `handlers/`
- Each function file exports a single handler
- No persistent server setup

**Confirmation:** Entry points are individual function files, not a long-running server process.

**Description:** Application deployed as individual functions, each handling one event type. No server management. Cloud provider handles scaling.

---

## Browser Extension Architecture

**Primary indicators:**
- `manifest.json` with `manifest_version: 3` (or 2) at the project root
- Directories named `background/`, `content/`, `popup/`, `options/`, `scripts/`
- File naming: `background.ts`, `content-script.ts`, `popup.html`, `options.html`
- `chrome.runtime` or `browser.runtime` API calls in source files

**Confirmation:** `manifest.json` declares `content_scripts`, `background.service_worker` (MV3) or `background.scripts` (MV2), and `action`/`browser_action`. Message passing via `chrome.runtime.sendMessage` / `browser.runtime.sendMessage` connects the popup, background, and content script contexts.

**Description:** Multi-context architecture where each context runs in a different sandbox. Background service worker (MV3) or background page (MV2) handles state, long-lived logic, and browser API access. Content scripts inject into web pages and communicate with the background. Popup and options pages provide UI. Contexts communicate exclusively via message passing (`chrome.runtime.sendMessage`, `chrome.tabs.sendMessage`, `window.postMessage`).

---

## IDE Extension Architecture

**Primary indicators:**
- VS Code: `package.json` with `contributes`, `activationEvents`, and `engines.vscode` fields; file named `extension.ts` or `extension.js` at the root or in `src/`
- JetBrains: `plugin.xml` under `src/main/resources/META-INF/` or `resources/META-INF/`
- Directories: `commands/`, `providers/`, `webview/`, `services/`, `actions/`
- File naming: `registerCommands.ts`, `CompletionProvider.ts`, `SidebarProvider.ts`

**Confirmation:** VS Code: `activate(context: vscode.ExtensionContext)` function exported, `vscode.commands.registerCommand` calls in `extension.ts`. JetBrains: classes extending `AnAction`, `ToolWindowFactory`, or `PersistentStateComponent` in the actions/services directories.

**Description:** Plugin architecture extending a host application's API surface. VS Code extensions register commands, language providers, tree views, and webviews via the `vscode` API and the `contributes` manifest field. JetBrains plugins register actions, services, and tool windows via the plugin descriptor (`plugin.xml`) and the IntelliJ Platform SDK. Both architectures follow a registration pattern: declare capabilities in a descriptor, implement them in handler classes, and interact with the host IDE through its official APIs.

---

## Design System / Component Library

**Primary indicators:**
- `.storybook/` config directory at the project root
- `**/*.stories.{ts,tsx,js,jsx,mdx}` files collocated with components
- Directories named `tokens/`, `design-tokens/`, `theme/`, `themes/` containing structured token files
- `style-dictionary.config.*` or `tokens.json` / `tokens.yaml` files
- Atomic or flat component structure: `atoms/`, `molecules/`, `organisms/`, or `primitives/`, `composites/`

**Confirmation:** Components export reusable UI primitives with no app-specific business logic or routing. Storybook stories document component variants and states. Design tokens (JSON, YAML, or CSS custom properties) define the visual foundation (colors, spacing, typography, shadows). No app entry point (no `pages/`, no server routes, no main application bootstrap).

**Description:** Shared UI component library with documentation and a design token foundation. Components are framework primitives built for composition and reuse across applications. Storybook serves as the development environment, visual testing tool, and living documentation. Design tokens provide a single source of truth for visual decisions, consumed by all components through a theme or token system (Style Dictionary, Tokens Studio, CSS custom properties, or a JS theme object). Published as an npm package for consumption by product applications.

---

## Hybrid / Mixed Patterns

Real-world projects commonly combine two or more patterns. When multiple patterns match with similar confidence, report the **primary** pattern (the one that governs the most code) and the **secondary** pattern(s) as a qualifier.

**Common combinations and how to identify them:**

| Combination | Signal |
|---|---|
| Feature-Based + Event-Driven | `src/modules/` or `src/features/` structure AND `**/event*`, `**/listener*`, `**/subscriber*` present |
| Layered + CQRS | Traditional `controllers/services/repositories` layers AND separate `**/command*` / `**/query*` directories for some operations |
| Clean Architecture + Microservices | `core/domain/` with ports/adapters AND multiple `docker-compose` services or separate `services/` directories |
| MVC + Event-Driven | `**/controller*` AND `**/listener*` / `**/dispatcher*` both significant |
| Modular Monolith + Layered | Modules with internal layering (each `src/modules/X` contains its own `controller`, `service`, `repository`) |

**Reporting rule:** Name both patterns explicitly. Example: "Feature-Based (primary) with Event-Driven messaging (secondary)" or "Layered Architecture with CQRS on the orders module." Do not force a single label when the codebase clearly uses two.

---

## How to Confirm a Pattern

1. Name the top-level directories you found
2. Read the main entry point (app.ts/main.py/etc.) — look at what gets imported and registered
3. Pick one feature area (e.g., "users") and trace: where is the HTTP handler? where is the business logic? where is the DB query?
4. Match that trace to the patterns above

When in doubt, describe what you actually observed ("code is organized into `src/modules/`, each module has its own controller and service") rather than forcing a pattern name.
