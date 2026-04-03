# Mermaid Diagram Patterns Reference

Use this reference to generate syntactically correct Mermaid diagrams.
Always wrap diagrams in fenced code blocks: ```mermaid ... ```

---

## Sequence Diagrams

Use for: request/response flows, API calls, multi-service interactions.

### Basic Request/Response

```mermaid
sequenceDiagram
    participant C as Client
    participant A as AuthController
    participant S as AuthService
    participant DB as UserRepository

    C->>A: POST /login {email, password}
    A->>S: login(email, password)
    S->>DB: findByEmail(email)
    DB-->>S: User | null
    alt user not found
        S-->>A: UnauthorizedException
        A-->>C: 401 Unauthorized
    else user found
        S->>S: comparePassword(password, hash)
        S-->>A: {accessToken, refreshToken}
        A-->>C: 200 OK {tokens}
    end
```

### With External Service Call

```mermaid
sequenceDiagram
    participant C as Client
    participant O as OrderController
    participant OS as OrderService
    participant PS as PaymentService
    participant Stripe as Stripe API
    participant OR as OrderRepository

    C->>O: POST /orders/checkout
    O->>OS: checkout(cartId, userId)
    OS->>OR: findCart(cartId)
    OR-->>OS: Cart
    OS->>PS: charge(amount, paymentMethodId)
    PS->>Stripe: POST /payment_intents
    Stripe-->>PS: PaymentIntent {status: succeeded}
    PS-->>OS: paymentResult
    OS->>OR: createOrder(cart, paymentResult)
    OR-->>OS: Order
    OS-->>O: Order
    O-->>C: 201 Created {orderId}
```

### With Async / Background Job

```mermaid
sequenceDiagram
    participant C as Client
    participant H as Handler
    participant Q as JobQueue
    participant W as Worker
    participant E as EmailService

    C->>H: POST /users/register
    H->>H: createUser()
    H->>Q: enqueue(SendWelcomeEmail, {userId})
    H-->>C: 201 Created
    Note over Q,W: Async processing
    Q->>W: dequeue job
    W->>E: sendWelcome(email)
    E-->>W: ok
```

---

## Flowcharts

Use for: validation logic, state machines, conditional branching, decision trees.

### Validation Flow

```mermaid
flowchart TD
    Start([Request received]) --> Validate[Validate input schema]
    Validate -->|Invalid| BadRequest[Return 400 Bad Request]
    Validate -->|Valid| Auth[Check authentication]
    Auth -->|Not authenticated| Unauthorized[Return 401 Unauthorized]
    Auth -->|Authenticated| Authz[Check authorization]
    Authz -->|Not authorized| Forbidden[Return 403 Forbidden]
    Authz -->|Authorized| Process[Process request]
    Process --> Success[Return 200 OK]
```

### State Machine

```mermaid
flowchart LR
    Draft([Draft]) -->|submit| PendingReview[Pending Review]
    PendingReview -->|approve| Published([Published])
    PendingReview -->|reject| Draft
    Published -->|archive| Archived([Archived])
    Published -->|unpublish| Draft
```

### Payment Processing Decision Tree

```mermaid
flowchart TD
    A[Initiate Payment] --> B{Payment method?}
    B -->|Card| C[Stripe Charge]
    B -->|Bank transfer| D[ACH Transfer]
    B -->|Crypto| E[Coinbase Commerce]
    C --> F{Charge result?}
    D --> F
    E --> F
    F -->|Success| G[Create Order]
    F -->|Declined| H[Notify User]
    F -->|Error| I[Log & Retry]
    G --> J([Done])
    H --> J
    I --> K{Retry count < 3?}
    K -->|Yes| A
    K -->|No| L[Mark Failed]
    L --> J
```

---

## Class Diagrams

Use for: service/module class hierarchies, public interfaces, inheritance relationships, OOP architecture.

### Service Layer Class Diagram

```mermaid
classDiagram
    class AuthService {
        -UserRepository userRepo
        -TokenService tokenSvc
        +register(dto RegisterDto) User
        +login(email string, password string) Tokens
        +refreshToken(token string) Tokens
        +logout(userId uuid) void
    }
    class UserRepository {
        +findByEmail(email string) User
        +findById(id uuid) User
        +create(user User) User
        +update(id uuid, data Partial~User~) User
    }
    class TokenService {
        +sign(payload object) string
        +verify(token string) Payload
    }
    AuthService --> UserRepository : uses
    AuthService --> TokenService : uses
    UserRepository --> "DB" : queries
```

### Inheritance / Interface Hierarchy

```mermaid
classDiagram
    class BaseRepository~T~ {
        <<interface>>
        +findById(id) T
        +findAll() T[]
        +create(data) T
        +update(id, data) T
        +delete(id) void
    }
    class UserRepository {
        +findByEmail(email) User
    }
    class OrderRepository {
        +findByUserId(userId) Order[]
    }
    BaseRepository <|-- UserRepository
    BaseRepository <|-- OrderRepository
```

---

## ER Diagrams

Use for: data model entity relationships, database schema visualization, domain model overview.

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--|| PAYMENT : "paid by"
    PRODUCT ||--o{ ORDER_ITEM : "included in"
    USER {
        uuid id PK
        string email
        string name
        timestamp created_at
    }
    ORDER {
        uuid id PK
        uuid user_id FK
        string status
        decimal total
        timestamp placed_at
    }
    ORDER_ITEM {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        int quantity
        decimal unit_price
    }
    PRODUCT {
        uuid id PK
        string name
        decimal price
        int stock
    }
    PAYMENT {
        uuid id PK
        uuid order_id FK
        string provider
        string status
        decimal amount
    }
```

---

## Graph Diagrams (Dependency Maps)

Use for: module dependencies, service topology, data flow.

### Module Dependencies (LR = left to right)

```mermaid
graph LR
    AuthCtrl[AuthController] --> AuthSvc[AuthService]
    AuthSvc --> UserRepo[UserRepository]
    AuthSvc --> TokenSvc[TokenService]
    TokenSvc --> JwtLib[(JWT Library)]
    UserRepo --> DB[(PostgreSQL)]
```

### Service Topology (TB = top to bottom)

```mermaid
graph TB
    Client([Client]) --> GW[API Gateway]
    GW --> Auth[Auth Service]
    GW --> Orders[Order Service]
    GW --> Catalog[Catalog Service]
    Orders --> PaySvc[Payment Service]
    Orders --> NotifSvc[Notification Service]
    Orders --> DB1[(Orders DB)]
    Catalog --> DB2[(Catalog DB)]
    Auth --> DB3[(Users DB)]
    PaySvc --> Stripe([Stripe API])
    NotifSvc --> SendGrid([SendGrid API])
```

---

## Syntax Rules & Pitfalls

### Participant aliases
Always use short aliases to avoid long lines:
```
participant C as Client          ✓
participant LongNameController   ✗ (too long)
```

### Arrow types
| Arrow | Meaning |
|---|---|
| `->>` | Solid arrow (synchronous call) |
| `-->>` | Dashed arrow (return / response) |
| `->` | Solid line (no arrowhead) |
| `-->` | Dashed line (no arrowhead) |
| `-x` | Solid arrow with X (async / fire and forget) |

### Escaping special characters
Wrap labels with special characters in quotes:
```
C->>A: "POST /api/users/{id}"    ✓
C->>A: POST /api/users/{id}      ✗ (curly braces break parser)
```

### Alt/else blocks (sequence diagrams)
```
alt condition A
    A->>B: message
else condition B
    A->>C: message
end
```

### Notes (sequence diagrams)
```
Note over A,B: This spans two participants
Note right of A: This is on the right side
```

### Node shapes (flowcharts)
| Shape | Syntax | Use for |
|---|---|---|
| Rectangle | `A[text]` | Process / step |
| Stadium (pill) | `A([text])` | Start / End |
| Circle | `A((text))` | State |
| Diamond | `A{text}` | Decision |
| Database | `A[(text)]` | Data store |
| Parallelogram | `A[/text/]` | Input/Output |

### Line length
Keep diagram lines under 80 characters. Split long labels:
```
A->>B: "validate, transform, and\nenrich the payload"   ✓
```

### Subgraphs (for grouping in graph diagrams)
```mermaid
graph TB
    subgraph "Auth Domain"
        A[AuthService]
        B[TokenService]
        C[UserRepository]
    end
    subgraph "Payment Domain"
        D[PaymentService]
        E[StripeClient]
    end
    A --> D
```

---

## Extension & Design System Diagrams

### Browser Extension Message Passing

Use for: showing communication flow between extension contexts (popup, background, content script, web page).

```mermaid
sequenceDiagram
    participant P as Popup
    participant BG as Background SW
    participant CS as Content Script
    participant WP as Web Page

    P->>BG: chrome.runtime.sendMessage(action)
    BG->>BG: Process request
    BG->>CS: chrome.tabs.sendMessage(tabId, data)
    CS->>WP: window.postMessage(data)
    WP-->>CS: window.addEventListener response
    CS-->>BG: sendResponse(result)
    BG-->>P: Response callback
```

### VS Code Extension Command Flow

Use for: showing how a user command flows through VS Code's API into the extension.

```mermaid
sequenceDiagram
    participant U as User
    participant CP as Command Palette
    participant EXT as Extension
    participant API as VS Code API

    U->>CP: Ctrl+Shift+P, command name
    CP->>EXT: executeCommand(args)
    EXT->>API: vscode.window.showQuickPick(items)
    API-->>EXT: selected item
    EXT->>API: vscode.workspace.applyEdit(edit)
    API-->>EXT: success
    EXT->>API: vscode.window.showInformationMessage
    API-->>U: Notification shown
```

### Design System Token Flow

Use for: showing how design tokens flow through a theme system into rendered components.

```mermaid
graph TD
    T["Design Tokens<br/>(colors, spacing, typography)"] --> TH["Theme Provider"]
    TH --> P["Primitives<br/>(Button, Input, Text)"]
    P --> C["Composites<br/>(Card, Form, Modal)"]
    C --> L["Layouts<br/>(Page, Section, Grid)"]
    S["Storybook"] --> P
    S --> C
    S --> L
```

---

## Diagram Selection Guide

| Situation | Use |
|---|---|
| HTTP request through multiple service layers | `sequenceDiagram` |
| User action triggering async background work | `sequenceDiagram` with `Note` for async |
| Input validation with multiple failure paths | `flowchart TD` |
| Order/payment status transitions | `flowchart LR` (state machine) |
| Module or service dependency map | `graph LR` |
| Microservices topology | `graph TB` |
| Both request flow AND branching logic | Create two diagrams: one `sequenceDiagram`, one `flowchart` |
| Key service class hierarchy or OOP architecture | `classDiagram` |
| Database schema or domain entity relationships | `erDiagram` |
| Extension popup / background / content script communication | `sequenceDiagram` |
| VS Code command execution through extension APIs | `sequenceDiagram` |
| Design token → theme → component hierarchy | `graph TD` |
| Component composition relationships | `graph LR` or `classDiagram` |
