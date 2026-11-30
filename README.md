# Full-Stack Multi-User To-Do List

A secure, multi-user, and accessible task manager powered by an **ASP.NET Core 9 REST API**, **JWT Bearer Authentication**, **BCrypt password hashing**, **Entity Framework Core**, and **PostgreSQL**, paired with a modular vanilla JavaScript front end featuring keyed DOM reconciliation, optimistic UI updates, and an `esbuild` asset pipeline.

## Live Demo

- **Live Site (Netlify):** [https://evancru-todo-list.netlify.app](https://evancru-todo-list.netlify.app)
- **Interactive API Docs (Scalar OpenAPI):** [https://todo-7jq1.onrender.com/scalar/v1](https://todo-7jq1.onrender.com/scalar/v1)
- **Live REST API (Render):** [https://todo-7jq1.onrender.com](https://todo-7jq1.onrender.com)
- **Health Check Endpoint:** [https://todo-7jq1.onrender.com/ping](https://todo-7jq1.onrender.com/ping)
- **Uptime Note:** The API includes an in-memory `/ping` liveness probe monitored on a scheduled interval to keep the Render container warm and prevent cold-start delays without waking the Neon PostgreSQL database.

## Architecture & Tech Stack

- **Back-End:** ASP.NET Core 9 Web API, Scalar OpenAPI UI (`Scalar.AspNetCore`), JWT Bearer Authentication, `BCrypt.Net-Next`, Entity Framework Core, PostgreSQL (`Npgsql`)

- **Front-End:** Modular ES6 JavaScript, Keyed DOM reconciliation (`Map`), Optimistic UI updates with rollback, WCAG AA accessibility, `esbuild` bundling
- **Testing & CI:** `xUnit` integration & multi-user security isolation tests with SQLite in-memory provider + GitHub Actions CI

## Features

- **JWT Authentication & Multi-User Data Isolation:** Account registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with salted `BCrypt` password hashing and signed HMAC-SHA256 JWT Bearer tokens. All `/api/tasks` endpoints require `[Authorize]` and scope queries strictly to the authenticated user's `NameIdentifier` claim.
- **Full-Stack REST API & PostgreSQL Persistence:** Built with C# / ASP.NET Core 9 and Entity Framework Core (`Npgsql`), supporting full CRUD (`GET`, `POST`, `PATCH`, `DELETE`), transactional task reordering (`PATCH /api/tasks/reorder`), and bulk deletion.
- **Optimistic UI & Keyed DOM Reconciliation:** Updates the UI instantaneously on user actions with automatic rollback on network errors, diffing existing task nodes by unique `data-id` keys via a `Map` without full list re-renders.
- **Instant Filtering & Bulk Actions:** Filter views by **All**, **Active**, or **Completed**, edit task text inline (`Enter` to save, `Escape` to cancel), and run one-click **Clear Completed** or **Clear All** (with confirmation).
- **Automated Integration & Security Tests:** Verified by an `xUnit` test suite (`TodoApi.Tests` using SQLite in-memory relational testing, including cross-user isolation tests) and automated via GitHub Actions CI on every push and pull request.
- **Accessible & Responsive:** WCAG AA color contrast, high-visibility `:focus-visible` keyboard outlines, descriptive `aria-label` attributes, and mobile-first responsive layouts.

## Project Structure

```text
todo/
├── .github/
│   └── workflows/
│       └── ci.yml                   # GitHub Actions CI (esbuild + dotnet test)
├── index.html                       # Semantic HTML5 markup (Auth & Task Workspace views)
├── build.js                         # esbuild bundling script
├── _headers                         # Netlify security & caching headers
├── styles/
│   ├── variables.css                # CSS custom properties (--bg, --card, --accent, --muted)
│   ├── base.css                     # Reset, centered layout, card container, and focus rings
│   ├── tasks.css                    # Task rows, inline edit input, action & reorder buttons
│   ├── filters.css                  # Filter tabs, bulk actions, and responsive breakpoints
│   ├── auth.css                     # Sign In / Create Account tabs, form, and session header
│   └── main.css                     # CSS entry point (@import partials)
├── scripts/
│   ├── storage.js                   # Async REST API client, JWT session storage, & 401 handling
│   ├── render.js                    # Keyed DOM reconciliation and task element rendering
│   └── main.js                      # JS entry point (auth flow, optimistic state, & delegation)
├── server/
│   ├── Dockerfile                   # Multi-stage .NET 9 container build for Render
│   ├── TodoSolution.sln             # .NET 9 solution file
│   ├── TodoApi/
│   │   ├── Controllers/             # AuthController, TasksController ([Authorize]), & HealthController
│   │   ├── Data/                    # AppDbContext & EF Core PostgreSQL migrations
│   │   ├── DTOs/                    # Auth & Task request/response records
│   │   ├── Models/                  # AppUser & TodoItem entity models
│   │   ├── Program.cs               # DI, Npgsql, JWT Bearer auth, auto-migrations, & CORS
│   │   └── TodoApi.http             # Executable REST Client API test requests
│   └── TodoApi.Tests/
│       ├── HealthControllerTests.cs # xUnit health check tests
│       └── TasksControllerTests.cs  # xUnit CRUD & multi-user isolation tests
├── package.json                     # Front-end build scripts and devDependencies
└── README.md
```

## Getting Started

### Prerequisites

- **Node.js** (v20+)
- **.NET 9 SDK** (`9.0.x`)
- **PostgreSQL** (running locally on port `5432`)

### 1. Clone the Repository

```bash
git clone https://github.com/cuduco19/todo.git
cd todo
```

### 2. Run the Back-End API & Tests

1. Configure your PostgreSQL connection string and development JWT signing key in `server/TodoApi/appsettings.Development.json`:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Host=localhost;Port=5432;Database=tododb;Username=postgres;Password=postgres"
     },
     "Jwt": {
       "Key": "DevOnlySuperSecretSigningKey_ChangeInProd_2026!"
     }
   }
   ```

2. Apply EF Core migrations and start the API:
   ```bash
   cd server/TodoApi
   dotnet ef database update
   dotnet run
   ```

3. Run the `xUnit` integration & security test suite:
   ```bash
   cd ../TodoApi.Tests
   dotnet test --verbosity normal
   ```

### 3. Build & Preview the Front-End

1. From the repository root, install dependencies and bundle production assets:
   ```bash
   npm install
   npm run build
   ```

2. Open `index.html` using a local development server (such as VS Code Live Server or `npx serve .`).

## Deployment

- **Front-End (Netlify):** Static site automatically built via `npm run build` (`esbuild`) and deployed from `.` (root) on every push to `main`.
- **Back-End API (Render):** Containerized `.NET 9` Web API (`https://todo-7jq1.onrender.com`) built via `server/Dockerfile` and hosted on Render's free tier (`512 MB` RAM, `0.1` CPU), configured with `Jwt__Key` and kept warm via scheduled HTTP pings to `/ping`.
- **Database (Neon):** Serverless **PostgreSQL** instance with automatic EF Core schema migrations executed on container startup (`db.Database.Migrate()`).

## Author

**EvanCru** — [cuduco_19@hotmail.com](mailto:cuduco_19@hotmail.com)