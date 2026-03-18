# Mantra — Claude Code Agent Team & MCP Setup Guide

> A complete walkthrough for setting up your AI agent team, MCP servers, and security gates for the Mantra project.

---

## Table of Contents

1. [Prerequisites & Install](#1-prerequisites--install)
2. [Project Structure](#2-project-structure)
3. [CLAUDE.md — The Brain](#3-claudemd--the-brain)
4. [Agent Files](#4-agent-files)
5. [Invoking Agents](#5-invoking-agents)
6. [What are MCP Servers?](#6-what-are-mcp-servers)
7. [Configure MCP Servers](#7-configure-mcp-servers)
8. [Recommended MCPs for Mantra](#8-recommended-mcps-for-mantra)
9. [Pre-commit Hooks](#9-pre-commit-hooks)
10. [CI Security Gates](#10-ci-security-gates)
11. [Quick Reference Cheat Sheet](#11-quick-reference-cheat-sheet)

---

## 1. Prerequisites & Install

### Requirements

- Node.js 18 or higher
- An Anthropic account with Claude Code access
- Git installed and configured
- Docker Desktop installed (for sandbox execution)

### Install Claude Code

```bash
# Install Claude Code globally
npm install -g @anthropic-ai/claude-code

# Verify installation
claude --version

# Authenticate (opens browser)
claude login
```

### Launch in your Mantra repo

```bash
# Navigate to your project
cd ~/projects/mantra-2

# Start Claude Code — it automatically reads CLAUDE.md
claude

# Or start with a specific model for the main session
claude --model opus
```

> **Note:** Claude Code automatically reads `CLAUDE.md` at startup and injects it as the system context for every agent. This is how your coding rules and product rules are enforced without repeating them.

---

## 2. Project Structure

Claude Code looks for agent definitions in two locations. Project agents are specific to Mantra and committed to the repo. User agents are personal and available across all your projects.

```
mantra/
├── CLAUDE.md                          ← master rules, auto-loaded on startup
├── SETUP.md                           ← this file
├── .pre-commit-config.yaml            ← pre-commit hook definitions
├── .claude/
│   ├── agents/                        ← project-level agents (commit these)
│   │   ├── frontend-engineer.md
│   │   ├── backend-engineer.md
│   │   ├── ai-engineer.md
│   │   ├── code-reviewer.md
│   │   └── architect.md
│   ├── commands/                      ← custom slash commands (optional)
│   │   └── review.md
│   └── mcp.json                       ← MCP server config (commit this)
├── .github/
│   └── workflows/
│       └── security.yml               ← CI security gates
├── frontend/
├── backend/
├── ai-service/
└── docker-compose.yml
```

> **Important:** Commit the `.claude/` directory to version control. Your team shares the same agent definitions and rules stay consistent across everyone working on Mantra.

### List your configured agents at any time

```bash
# Shows all agents grouped by source (project vs user)
claude agents
```

---

## 3. CLAUDE.md — The Brain

Every agent in your team automatically inherits everything in `CLAUDE.md`. It is the single source of truth for:

- Product rules and MVP scope boundaries
- Design system (colours, fonts, components)
- Technical stack and project structure
- Non-negotiable AI agent security rules (6 sections)
- Sub-agent routing rules (parallel vs sequential vs background)
- Development phases and progress tracking

### Key CLAUDE.md sections

```
# Project Name — Claude Code Master Rules

## Product Overview
What the product is and who it serves.

## ⚠️ AI Agent Non-Negotiable Rules
Security, testing, governance, and behavioural constraints.
# All agents inherit these automatically.

## Technical Architecture
Stack, structure, and naming conventions.

## Coding Rules
Universal rules + per-layer rules (frontend, backend, DB, AI).

## Sub-Agent Routing Rules
When to dispatch in parallel vs sequential vs background.

## Agent Delegation Map
Which agent handles which type of task.
```

> The rules in `CLAUDE.md` are the law. Agents cannot override them. Keep this file accurate and up to date — it is what separates a disciplined agent team from a chaotic one.

---

## 4. Agent Files

### Your Mantra agent team

| Agent | Model | Responsibility |
|---|---|---|
| `frontend-engineer` | Sonnet | React, TypeScript, TailwindCSS, hooks, pages, Recharts |
| `backend-engineer` | Sonnet | Express routes, controllers, PostgreSQL, Redis, JWT |
| `ai-engineer` | Sonnet | Python Flask insights engine, batch jobs, ML models |
| `code-reviewer` | Sonnet | Security audits, code quality, test standards |
| `architect` | Opus | System design, API contracts, schema planning |

> The `architect` runs on Opus for deeper reasoning. The `code-reviewer` and `architect` are read-only — they never write or edit files. This is least privilege in action.

### Agent file format

Each agent is a Markdown file with YAML frontmatter:

```markdown
---
name: frontend-engineer
description: Use this agent for all React, TypeScript, and
  TailwindCSS tasks. Invoke when building or modifying
  anything in the /frontend directory.
tools: Read, Write, Edit, Bash, Glob, Grep
model: sonnet
---

You are a senior frontend engineer working on Mantra...

## Your Responsibilities
- Build React components with TypeScript
- ...

## What You Never Do
- Never use `any` type
- ...
```

> The `description` field is critical. Claude reads it to decide which agent to delegate to automatically. Write it as "Use this agent when..." so routing is unambiguous.

### Tool permissions per agent

| Tool | What it allows | Given to |
|---|---|---|
| Read | Read files in the repo | All agents |
| Write | Create new files | All except code-reviewer, architect |
| Edit | Modify existing files | All except code-reviewer, architect |
| Bash | Run terminal commands | frontend-engineer, backend-engineer, ai-engineer |
| Glob | File pattern matching | All agents |
| Grep | Search file contents | All agents |

### Create a new agent via CLI

```bash
# Inside a Claude Code session — opens the agent creation UI
/agents

# Or create the .md file directly in .claude/agents/
# Claude picks it up immediately — no restart needed
```

---

## 5. Invoking Agents

### Auto-routing — Claude picks the right agent

Because `CLAUDE.md` contains routing rules and each agent has a clear description, Claude often picks the right agent automatically:

```
"Build the transactions list page"
→ Claude delegates to frontend-engineer

"Create the POST /transactions endpoint with Zod validation"
→ Claude delegates to backend-engineer

"Write the spending anomaly detection function"
→ Claude delegates to ai-engineer
```

### Explicit invocation

When you want a specific agent, name it directly:

```
"Use the architect agent to design the budget feature before we start building it"

"Use the code-reviewer agent to audit frontend/src/pages/Dashboard.tsx"

"Use the frontend-engineer agent to build the NetWorthCard component"
```

### Parallel dispatch — multiple agents at once

When tasks are independent with no shared state, dispatch multiple agents simultaneously:

```
"Use 3 agents in parallel:
- frontend-engineer: build the Dashboard page shell
- backend-engineer: create the GET /transactions endpoint
- ai-engineer: scaffold the Flask app structure"
```

> **Warning:** Only dispatch in parallel when tasks are truly independent — no shared files, no shared state. If task B needs output from task A, use sequential dispatch instead.

### Sequential workflow — the recommended feature build cycle

```
# Step 1 — Design first
"Use the architect agent to design the savings goals feature.
Give me the API contract and database schema."

# Step 2 — Build (after you approve the design)
"Use the backend-engineer to implement what the architect designed"
"Use the frontend-engineer to build the Goals page"

# Step 3 — Review before committing
"Use the code-reviewer to audit everything just built"
```

### Background dispatch

For tasks that don't block your current work:

```
"Use a subagent in the background to research best practices
for financial data encryption at rest"
```

Check background task status with `/tasks`. Press `Ctrl+B` to background a running task.

---

## 6. What are MCP Servers?

MCP (Model Context Protocol) servers give Claude Code access to external tools and data sources — databases, APIs, GitHub, documentation, and more. Instead of copy-pasting context into the chat, Claude queries these sources directly during a task.

Think of MCPs as plugins that extend what your agents can do:

- **GitHub MCP** → agent can open PRs, read issues, check branches
- **PostgreSQL MCP** → agent can inspect your database schema directly
- **Context7 MCP** → agent gets always up-to-date library documentation
- **Filesystem MCP** → agent gets scoped access to project files

### MCP configuration file locations

```
# Project-level MCPs (shared with team — commit this)
.claude/mcp.json

# User-level MCPs (personal, available in all projects — don't commit)
~/.claude/mcp.json
```

---

## 7. Configure MCP Servers

### mcp.json format

```json
{
  "mcpServers": {
    "server-name": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@package/mcp-server"],
      "env": {
        "API_KEY": "${MY_API_KEY}"
      }
    }
  }
}
```

> **Critical:** Never hardcode API keys in `mcp.json`. Always use `${ENV_VAR_NAME}` references. Claude Code reads from your shell environment automatically.

### Add an MCP via CLI (recommended)

```bash
# Add a project-level MCP server
claude mcp add github --scope project

# Add a user-level MCP (available in all projects)
claude mcp add postgres --scope user

# List all configured MCPs
claude mcp list

# Remove an MCP
claude mcp remove github
```

---

## 8. Recommended MCPs for Mantra

### GitHub MCP

Lets agents open draft PRs, read issues, and check branch status — directly from Claude Code. Enforces your draft-PR-only rule automatically.

```bash
# Install via CLI
claude mcp add github --scope project
# When prompted, provide your GitHub Personal Access Token
# Token needs: repo, pull_requests scopes only (least privilege)
```

Or manually in `.claude/mcp.json`:

```json
{
  "mcpServers": {
    "github": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_TOKEN": "${GITHUB_TOKEN}" }
    }
  }
}
```

---

### PostgreSQL MCP

Gives agents read-only access to your database schema. The backend-engineer can inspect table structures directly instead of guessing. Always configure as read-only.

```json
{
  "mcpServers": {
    "postgres": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres",
        "postgresql://claude_agent:${DB_AGENT_PASS}@localhost:5432/mantra_dev"
      ]
    }
  }
}
```

Create a dedicated read-only database user for Claude Code:

```sql
CREATE USER claude_agent WITH PASSWORD 'your-password';
GRANT CONNECT ON DATABASE mantra_dev TO claude_agent;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO claude_agent;
```

> **Always** create a dedicated read-only database user for agents. Never give them the same credentials your app uses. This is least privilege applied to MCP servers.

---

### Context7 — Docs MCP

Gives agents access to up-to-date documentation for React, TailwindCSS, Express, and other libraries. Prevents agents from using outdated APIs from training data.

```json
{
  "mcpServers": {
    "context7": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}
```

---

### Filesystem MCP

Structured file system access scoped to specific directories only.

```json
{
  "mcpServers": {
    "filesystem": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/sabi/projects/mantra"
      ]
    }
  }
}
```

---

### Complete mcp.json for Mantra

```json
{
  "mcpServers": {
    "github": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_TOKEN": "${GITHUB_TOKEN}" }
    },
    "postgres": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres",
        "postgresql://claude_agent:${DB_AGENT_PASS}@localhost:5432/mantra_dev"
      ]
    },
    "context7": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    },
    "filesystem": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "${PROJECT_ROOT}"
      ]
    }
  }
}
```

Set these in your shell environment (`.zshrc` or `.bashrc`):

```bash
export GITHUB_TOKEN="ghp_your_token_here"
export DB_AGENT_PASS="your_readonly_db_password"
export PROJECT_ROOT="/Users/sabi/projects/mantra"
```

---

## 9. Pre-commit Hooks

Pre-commit hooks block insecure or broken code from ever being committed. They run locally, before any code reaches GitHub.

### Install dependencies

```bash
# Install pre-commit framework
pip install pre-commit

# Install gitleaks for secret scanning (macOS)
brew install gitleaks
# Other platforms: https://github.com/gitleaks/gitleaks/releases
```

### Create `.pre-commit-config.yaml`

Place this at the root of your repo:

```yaml
repos:
  # Secret scanning — blocks commits containing credentials
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.18.2
    hooks:
      - id: gitleaks

  - repo: local
    hooks:
      # TypeScript type checking
      - id: tsc
        name: TypeScript check
        entry: bash -c 'cd frontend && npx tsc --noEmit'
        language: system
        pass_filenames: false
        types: [ts, tsx]

      # ESLint — JS/TS linting with auto-fix
      - id: eslint
        name: ESLint
        entry: bash -c 'cd frontend && npx eslint --fix'
        language: system
        types: [ts, tsx]

      # Block console.log in committed code
      - id: no-console
        name: No console.log
        entry: 'console\.log'
        language: pygrep
        types: [ts, tsx, javascript]
        exclude: '\.(test|spec)\.'

      # Block hardcoded localhost URLs
      - id: no-hardcoded-urls
        name: No hardcoded localhost in source
        entry: 'http://localhost'
        language: pygrep
        types: [ts, tsx]
        exclude: '\.(test|spec|config)\.'
```

### Activate hooks

```bash
# Install the hooks into your git repo
pre-commit install

# Test against all files now
pre-commit run --all-files

# From now on, hooks run automatically on every git commit
# Secrets detected → commit blocked
# TypeScript errors → commit blocked
# console.log present → commit blocked
```

---

## 10. CI Security Gates

CI gates block any PR from merging unless all security checks pass. No exceptions — not for agents, not for humans.

### GitHub Actions workflow

Create this file at `.github/workflows/security.yml`:

```yaml
name: Security Gates

on:
  pull_request:
    branches: [main, develop]

jobs:
  security:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0    # full history for secret scanning

      # 1. Secret scanning across full commit history
      - name: Scan for secrets (gitleaks)
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      # 2. Dependency CVE scan — frontend
      - name: npm audit (frontend)
        run: cd frontend && npm audit --audit-level=high

      # 3. Dependency CVE scan — backend
      - name: npm audit (backend)
        run: cd backend && npm audit --audit-level=high

      # 4. SAST — static security analysis
      - name: Semgrep SAST
        uses: semgrep/semgrep-action@v1
        with:
          config: p/nodejs p/react p/typescript

      # 5. TypeScript type check
      - name: TypeScript check
        run: cd frontend && npx tsc --noEmit

      # 6. Unit and integration tests
      - name: Run tests
        run: cd frontend && npm test -- --coverage

      # 7. Python dependency scan (AI service)
      - name: pip audit (ai-service)
        run: |
          pip install pip-audit
          cd ai-service && pip-audit
```

### Branch protection rules

In your GitHub repo **Settings → Branches → Branch protection rules**, enable for `main` and `develop`:

- ✅ Require status checks to pass before merging
- ✅ Require branches to be up to date before merging
- ✅ Require pull request reviews (minimum 1 approval)
- ✅ Dismiss stale pull request approvals on new commits
- ✅ Restrict who can push to matching branches
- ❌ Allow force pushes — **disabled**
- ❌ Allow deletions — **disabled**

> With branch protection and CI gates enabled, it is physically impossible for any agent or human to merge unsafe code to main without your review. This is your enforcement layer.

---

## 11. Quick Reference Cheat Sheet

### Essential Claude Code commands

| Command | What it does |
|---|---|
| `claude` | Start a session (reads CLAUDE.md automatically) |
| `claude --model opus` | Start with Opus as the main model |
| `claude agents` | List all configured agents |
| `claude mcp list` | List configured MCP servers |
| `claude mcp add [name]` | Add an MCP server interactively |
| `/agents` | Create or edit agents inside a session |
| `/clear` | Clear context window — do this between distinct tasks |
| `/tasks` | View background agent task status |
| `Ctrl+B` | Background a running agent task |

### Setup checklist

- [ ] Node.js 18+ and Docker Desktop installed
- [ ] `npm install -g @anthropic-ai/claude-code` and `claude login`
- [ ] `CLAUDE.md` at repo root with all rules
- [ ] `.claude/agents/` directory with all 5 agent `.md` files
- [ ] `.claude/mcp.json` configured with GitHub, PostgreSQL, Context7
- [ ] Read-only `claude_agent` postgres user created
- [ ] Environment variables set: `GITHUB_TOKEN`, `DB_AGENT_PASS`, `PROJECT_ROOT`
- [ ] `.pre-commit-config.yaml` created and `pre-commit install` run
- [ ] `.github/workflows/security.yml` created
- [ ] Branch protection rules enabled on `main` and `develop`
- [ ] `.env` confirmed in `.gitignore` and not committed

### Daily workflow

```bash
# 1. Start Claude Code
claude

# 2. Design before building
"Use architect to design [feature]"

# 3. Build — parallel where tasks are independent
"Use frontend-engineer and backend-engineer in parallel to build [feature]"

# 4. Review before committing
"Use code-reviewer to audit everything just built"

# 5. Commit — pre-commit hooks run automatically
git add . && git commit -m "feat: add [feature]"

# 6. Open a draft PR — CI gates run
gh pr create --draft --title "feat: [feature]" --body "Draft for review"

# 7. Review CI results, address any failures, then mark ready for review
```

### Agent delegation quick reference

| Task | Agent |
|---|---|
| React components, pages, hooks, UI | `frontend-engineer` |
| Express routes, controllers, services | `backend-engineer` |
| PostgreSQL schemas, migrations, queries | `backend-engineer` |
| Python AI analysis, ML models, batch jobs | `ai-engineer` |
| Code quality, security audits, test review | `code-reviewer` |
| System design, API contracts, schema planning | `architect` |

---

*Last updated: March 2026 — Mantra v1 MVP*