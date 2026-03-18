Use the code-reviewer agent to perform a thorough audit of the code changes in this session (or the file/directory specified in $ARGUMENTS).

The review must cover:

1. **Security** — Check for injection vulnerabilities, exposed secrets, insecure auth patterns, missing input sanitisation, and any OWASP Top 10 issues.

2. **Code quality** — Verify adherence to the Mantra coding rules: no `any` types, no console.logs, proper error handling, correct HTTP status codes, and standard API response shapes.

3. **Test standards** — Confirm tests assert business outcomes (not implementation steps), use realistic financial data, and are fully isolated with no shared state.

4. **Financial logic** — Flag any financial calculation functions that lack property-based tests. These are non-negotiable per CLAUDE.md.

5. **Dependencies** — Flag any new packages introduced without justification.

6. **Critical files** — Flag any modifications to docker-compose.yml, Dockerfiles, migration files, auth middleware, or CI/CD pipelines that did not go through explicit human confirmation.

Return a structured report with:
- **PASS** / **FAIL** / **WARN** status per category
- Specific file:line references for every issue found
- Clear remediation steps for each finding
- An overall verdict: APPROVED, NEEDS CHANGES, or BLOCKED (security issue)
