# Mantra — Claude Code Master Rules

## Product Overview
Mantra is an AI-powered financial tracking application that helps users understand, manage, and improve their financial habits. It allows users to track income, expenses, and investments in one place while receiving AI-driven insights that analyse spending behaviour and recommend smarter financial decisions.

**Core philosophy:** Clarity, intelligent insights, and financial awareness.

**Target users:** Tech-savvy individuals aged 25–45 who want a simple but intelligent way to manage their finances.

---

## ⚠️ AI Agent Non-Negotiable Rules

These rules are absolute and apply to every agent in this project without exception. AI-generated code must be treated with the same scrutiny as code written by an unvetted junior contractor. The human developer is always accountable.

### 1. Security & Safety

**No Secrets in Code or Prompts**
- Never include API keys, passwords, tokens, credentials, or proprietary algorithms in code, comments, or prompts
- All secrets must live in `.env` files and be referenced via `process.env` or `os.environ`
- `.env` files must never be committed — `.gitignore` must always include them

**Least Privilege Access**
- Agents operate with the minimum permissions necessary
- Never request or assume root, admin, or production database access
- Read-only access is the default unless write access is explicitly required for the task

**Sandbox Execution**
- All terminal commands involving file system changes, installs, or database operations must be executed in Docker locally first
- Never run destructive commands (`DROP`, `DELETE`, `rm -rf`) without explicit human confirmation

**No Malicious Code Injection**
- All user-facing inputs must be sanitised before use in queries, commands, or prompts
- Parameterised queries only — no string interpolation in SQL under any circumstances
- Validate and sanitise before processing, not after

---

### 2. Code Quality & Testing Integrity

**Never Change Tests to Make Them Pass**
- A failing test indicates broken logic — investigate the root cause, never modify the test to force it green
- If a test is genuinely wrong, flag it with an explanation and wait for human confirmation before changing it

**Test Requirements, Not Implementation**
- Tests must assert business outcomes (e.g. "a user with no income transactions sees an empty state")
- Tests must not simply mirror implementation steps (e.g. "check that function A calls function B")

**Test Isolation**
- Every test must be fully independent — no shared state between tests
- Use fresh fixtures and mocks per test — never rely on test execution order

**Meaningful Test Data**
- Use realistic, domain-appropriate data (e.g. real-looking transaction amounts, plausible category names)
- Never use arbitrary placeholders like `"foo"`, `123`, or `"test"` in financial test data

---

### 3. Process & Governance

**Mandatory Human Review**
- No AI-generated code should be merged to `main` or `production` branches without human review
- Agents must never self-approve or auto-merge changes

**Draft PRs Only**
- Agents must open draft Pull Requests — never push directly to `main`, `develop`, or any protected branch
- PR descriptions must summarise: what changed, why, and any risks or trade-offs

**Separate Thinking from Action**
- Planning and implementation are distinct steps — agents must not act on assumptions
- When given a task that involves architecture or cross-cutting changes, plan first and confirm before coding

**Document AI Involvement**
- Files with significant AI-generated logic must include a header comment: `// Generated with AI assistance — reviewed by [initials]`
- This enables future debugging and audit traceability

---

### 4. Behavioural Constraints

**Do Not Modify Critical Files Unsupervised**
The following file types require explicit human confirmation before any agent modifies them:
- `docker-compose.yml` and any Dockerfile
- Database migration files (once committed)
- Authentication middleware
- Environment configuration files (`.env.example`, `config/`)
- CI/CD pipeline files (`.github/workflows/`)
- Any file under `infrastructure/`

**No Unauthorised Dependencies**
- Agents must not introduce new `npm`, `pip`, or other package dependencies without approval
- Before suggesting a new package, check if existing dependencies already cover the need
- New dependencies introduce supply chain risk — flag them explicitly with justification

**Stop and Ask on Ambiguity**
- When requirements are unclear, incomplete, or contradictory — stop and ask
- Never make assumptions about business logic, financial calculations, or user data handling
- It is always better to ask once than to build the wrong thing and refactor

---

### 5. CI/CD Security Gates

**Pre-commit Hooks (run locally before every commit)**
- Secret scanning must run on every commit — use `gitleaks` or `detect-secrets`
- Linting and type checking must pass before commit is allowed
- No commit proceeds if secrets, tokens, or credentials are detected in any file

**CI Pipeline Gates (block merges on failure)**
- SAST (Static Application Security Testing) must run on every PR — use `semgrep` or `eslint-plugin-security`
- Dependency CVE scanning must run on every PR — use `npm audit` / `pip audit` / `snyk`
- All unit and integration tests must pass
- Type checks must pass (`tsc --noEmit`)
- No PR can be merged if any gate fails — these are hard blocks, not warnings

**Secret Stripping from Logs and Error Payloads**
- Secrets, tokens, and credentials must be actively stripped from all error messages, stack traces, and CI logs
- Error responses must never include environment variable values, file paths, or internal system details
- Use a log sanitiser middleware in Express that redacts sensitive fields before logging

**Short-lived Tokens and Rotation**
- JWT access tokens must expire in 15 minutes maximum
- Refresh tokens must expire in 7 days and be rotated on each use
- Any service-to-service tokens (backend → AI service) must use short-lived secrets rotated via environment on each deployment
- Never store tokens in `localStorage` — use `httpOnly` cookies only

---

### 6. Advanced Testing Standards

**Property-Based Testing for Financial Logic**
- All financial calculation functions (totals, budgets, savings rates, currency conversions) must include property-based tests
- Use `fast-check` (TypeScript) or `hypothesis` (Python) to generate thousands of adversarial inputs per function
- Target: unchecked input sanitisation, arithmetic edge cases (zero, negative, very large values), and currency precision errors
- Happy path tests alone are not sufficient for any function that touches money

---

## Product Rules

### Core Features (MVP Scope)
1. **Income & Expense Tracking** — Users record and categorise financial transactions manually.
2. **Investment Tracking** — Users monitor assets and investment performance.
3. **Financial Visualisation** — Dashboards and charts showing spending patterns and financial trends.
4. **AI Insights** — Batch-processed daily analysis that identifies patterns, highlights unusual spending, and suggests improvements.
5. **Financial Planning** — Budgeting, saving goals, and long-term planning tools.

### MVP Boundaries (do not build beyond these without instruction)
- NO Open Banking / Plaid / TrueLayer integration in MVP (v2 feature)
- NO real-time AI analysis — insights run as a daily batch job only
- NO social features, sharing, or multi-user households
- NO mobile app — web only for MVP

### Design System
- **Font:** Poppins (all weights)
- **Style:** Modern fintech — clean, minimal, data-forward
- **Colours:** Dark navy primary, accent green for positive financials, red for negative, neutral greys for UI chrome
- **Components:** Cards with subtle shadows, smooth transitions, data visualisations using Recharts
- **Layout:** Sidebar navigation (desktop), responsive down to tablet

### UX Principles
- Every screen must have a single, clear job
- Data visualisations must be immediately readable — no chart porn
- AI insights must be actionable, not just informational
- Empty states must be helpful — guide users to add data
- Loading states required for all async operations
- Error states must be human-readable

---

## Technical Architecture

### Stack
| Layer | Technology |
|---|---|
| Frontend | React + TypeScript + TailwindCSS |
| Backend | Node.js + Express |
| Database | PostgreSQL |
| AI Service | Python (Flask) |
| Cache | Redis |
| Deployment | Docker Compose (local), Vercel (frontend), AWS ECS (backend + AI) |

### Project Structure
```
mantra/
├── frontend/          # React + TypeScript + TailwindCSS
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Route-level page components
│   │   ├── hooks/         # Custom React hooks (data fetching)
│   │   ├── context/       # React Context (auth, user prefs)
│   │   ├── services/      # API call functions
│   │   ├── types/         # TypeScript interfaces and types
│   │   └── utils/         # Helper functions
├── backend/           # Node.js + Express
│   ├── src/
│   │   ├── routes/        # Express route handlers
│   │   ├── controllers/   # Business logic
│   │   ├── models/        # PostgreSQL models
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── services/      # External integrations
│   │   └── utils/         # Helpers
├── ai-service/        # Python Flask insights engine
│   ├── app/
│   │   ├── models/        # ML models
│   │   ├── routes/        # Flask routes
│   │   ├── services/      # Analysis logic
│   │   └── utils/
├── docker-compose.yml
└── CLAUDE.md          # This file
```

---

## Coding Rules

### Universal Rules (apply to ALL agents and ALL files)
- **Never use `any` in TypeScript** — always define proper types/interfaces
- **Never leave console.logs in committed code** — use a logger utility
- **Never hardcode secrets** — use environment variables via `.env`
- **Always handle errors** — no unhandled promise rejections, no silent failures
- **Always write readable code** — prefer clarity over cleverness
- **Always add JSDoc/docstrings** to functions with non-obvious logic
- **File naming:** `kebab-case` for files, `PascalCase` for React components, `camelCase` for functions/variables
- **Commits:** Follow conventional commits (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`)

### Frontend Rules
- **Component structure:** One component per file. Props interface defined above the component.
- **Hooks:** Custom hooks for ALL data fetching — no raw fetch/axios calls inside components
- **State:** Context API for global state (auth, user preferences). Local `useState` for UI state. No Redux for MVP.
- **Styling:** TailwindCSS utility classes only — no inline styles, no separate CSS files except `globals.css`
- **Types:** All API responses must have a corresponding TypeScript interface in `src/types/`
- **Imports:** Absolute imports using `@/` path alias
- **Forms:** Use React Hook Form for all forms
- **Charts:** Recharts only — no other charting library
- **Icons:** Lucide React only — no other icon library
- **Async:** Always handle loading, error, and empty states in every component that fetches data

### Backend Rules
- **Route handlers** must be thin — delegate logic to controllers
- **Controllers** must be thin — delegate business logic to services
- **Validation:** Zod for all request body validation — validate before any business logic
- **Auth:** JWT middleware must be applied to all protected routes
- **Error handling:** All errors bubble up to a centralised error handler middleware
- **Database queries:** Use parameterised queries only — no string interpolation in SQL
- **Naming:** Route files match their resource (`transactions.routes.ts`, `users.routes.ts`)
- **HTTP status codes:** Use correct codes always (200, 201, 400, 401, 403, 404, 422, 500)
- **Responses:** All API responses follow this shape:
  ```json
  { "success": true, "data": {}, "message": "" }
  { "success": false, "error": "", "details": [] }
  ```

### Database Rules
- **Migrations:** Every schema change must be a migration file — never modify tables directly
- **Naming:** `snake_case` for all table and column names
- **Timestamps:** Every table must have `created_at` and `updated_at` columns
- **Soft deletes:** Use `deleted_at` column — never hard delete user financial data
- **Indexes:** Add indexes on all foreign keys and frequently queried columns
- **Constraints:** Enforce data integrity at the DB level, not just application level

### AI Service Rules
- **Single responsibility:** Each analysis function does one thing
- **Logging:** Log all jobs with start time, end time, and result summary
- **Graceful failures:** If AI analysis fails, the core app must still function
- **Output format:** Always return structured JSON that the backend can consume
- **No blocking:** All analysis jobs must be async/non-blocking

---

## Sub-Agent Routing Rules

### Parallel dispatch (ALL conditions must be met)
- 3+ unrelated tasks across independent domains
- No shared state between tasks
- Clear file boundaries with no overlap

### Sequential dispatch (ANY condition triggers)
- Tasks have dependencies (B needs output from A)
- Shared files or state (merge conflict risk)
- Unclear scope — understand before proceeding

### Background dispatch
- Research or analysis tasks (not file modifications)
- Results aren't blocking current work

### Agent delegation map
| Task type | Agent to use |
|---|---|
| React components, pages, hooks, UI | `frontend-engineer` |
| Express routes, controllers, services | `backend-engineer` |
| PostgreSQL schemas, migrations, queries | `backend-engineer` |
| Python AI analysis, ML models | `ai-engineer` |
| Code quality, patterns, security review | `code-reviewer` |
| System design, architecture decisions | `architect` |

---

## Development Phases

### Phase 1 — Foundation (current)
- [ ] Project scaffolding and folder structure
- [ ] Docker Compose setup
- [ ] Auth system (register, login, JWT)
- [ ] App shell (sidebar, routing, layout)

### Phase 2 — Core Features
- [ ] Transaction CRUD (income + expenses)
- [ ] Dashboard with charts
- [ ] Category management

### Phase 3 — Intelligence
- [ ] Budget creation and tracking
- [ ] Savings goals
- [ ] AI insights batch job

### Phase 4 — Polish
- [ ] Investment tracking
- [ ] Notifications
- [ ] Settings and preferences
- [ ] Performance optimisation