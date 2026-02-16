import { ProjectModel, Criticality } from "../types";

// --- Helpers ---

function sensitiveZoneList(model: ProjectModel): string {
  if (model.sensitiveZones.length === 0) return "    - None defined";
  return model.sensitiveZones
    .map((z) => `    - ${z}: requires explicit approval before modification`)
    .join("\n");
}

/**
 * Returns instruction specificity level based on criticality.
 * High freedom = short/trusting, Medium = structured steps, Low = explicit gates.
 */
function freedomLevel(criticality: Criticality): "high" | "medium" | "low" {
  switch (criticality) {
    case "side-project":
      return "high";
    case "production":
      return "medium";
    case "mission-critical":
      return "low";
  }
}

// --- Reference file generators ---

export function generateFeatureDevSensitiveZonesRef(
  model: ProjectModel
): string {
  return `# Sensitive Zones — Developing Features

These zones require explicit approval before any modification.

${
  model.sensitiveZones.length > 0
    ? model.sensitiveZones
        .map((z) => {
          switch (z) {
            case "auth":
              return "## Authentication / Authorization\nPaths: \`auth/\`, \`middleware.*\`, \`**/session.*\`\n- Never modify auth logic without approval\n- Changes here affect all authenticated users";
            case "payments":
              return "## Payment Processing\nPaths: \`**/billing/**\`, \`**/payment*\`, \`**/stripe*\`\n- Financial data handling requires extra review\n- Test with sandbox/test credentials only";
            case "migrations":
              return "## Database Migrations\nPaths: \`**/migrations/**\`, \`**/migrate*\`\n- Migrations are irreversible in production\n- Always generate reversible migrations";
            case "seo-routing":
              return "## SEO Routing\nPaths: \`**/routes/**\`, \`**/sitemap*\`, \`**/robots*\`\n- URL changes break external links and SEO rankings\n- Verify redirects for any path changes";
            case "secrets":
              return "## Secrets / Environment Variables\nPaths: \`.env*\`, \`**/secrets*\`, \`**/credentials*\`\n- Never log or expose secret values\n- Use environment variables, not hardcoded values";
          }
        })
        .join("\n\n")
    : "No sensitive zones configured."
}
`;
}

export function generateFeatureDevQualityChecklistRef(
  model: ProjectModel
): string {
  return `# Quality Checklist — Developing Features

Use this checklist before marking a feature as complete.

## Code Quality
- [ ] Follows existing project patterns and naming conventions
- [ ] Uses existing types and utilities (no duplication)
- [ ] Diff contains ONLY changes related to this feature

## Testing
${model.qualityBar.testsRequired ? "- [ ] Tests cover happy-path and edge cases\n- [ ] Full test suite passes" : "- [ ] Feature verified through manual check or existing tests"}

## Validation
${model.qualityBar.lintRequired ? "- [ ] Linter passes on all modified files" : ""}
${model.qualityBar.typeStrictness !== "loose" ? "- [ ] No type errors introduced" : ""}
- [ ] No sensitive zones modified without approval

## Summary
- [ ] Files created/modified are listed
- [ ] Key decisions are documented
- [ ] Follow-up work is noted
`;
}

export function generateRefactorValidationChecklistRef(
  model: ProjectModel
): string {
  return `# Validation Checklist — Refactoring Safely

Use this checklist to verify a refactor preserved behavior.

## Before Refactoring
- [ ] Existing tests pass (baseline established)
- [ ] Test coverage exists for code being refactored
- [ ] If tests are missing: wrote characterization tests FIRST

## During Refactoring
- [ ] Each change is a single structural modification
- [ ] Tests run after every change
- [ ] Failing tests trigger immediate revert

## After Refactoring
- [ ] All existing tests pass WITHOUT modification
- [ ] No new behavior introduced
- [ ] No features removed (flagged dead code, not deleted)
- [ ] Diff contains only structural changes
${model.qualityBar.lintRequired ? "- [ ] Lint passes on all modified files" : ""}

## Summary
- [ ] Structural change described in one sentence
- [ ] Files modified are listed
- [ ] Confirmed no behavior change
- [ ] Discovered tech debt filed as separate tasks
`;
}

export function generateDebuggingCommonCausesRef(
  model: ProjectModel
): string {
  return `# Common Causes — Debugging Issues

Quick reference of frequent bug causes specific to this project.

## General
- Typos or wrong variable names
- Missing null/undefined checks
- Wrong function arguments (order, types)
- Race conditions or async ordering issues
- Environment differences (dev vs prod, missing env vars)
- Stale caches or memoized values

${model.stack.includes("TypeScript") || model.stack.includes("Next.js") ? `## TypeScript / Next.js
- Type assertions hiding runtime errors
- Missing \`await\` on async calls
- SSR vs client-side hydration mismatch
- Stale module cache in dev server
` : ""}
${model.risks.includes("data-loss") ? `## Data Integrity
- Corrupted state from partial writes
- Stale cache serving outdated data
- Missing transaction boundaries
` : ""}
${model.risks.includes("security") ? `## Security
- Expired or malformed auth tokens
- CORS misconfiguration
- CSP violations blocking requests
` : ""}
${model.stack.includes("PostgreSQL") || model.stack.includes("Prisma") ? `## Database
- N+1 query patterns
- Missing indexes on filtered columns
- Connection pool exhaustion
` : ""}
`;
}

// --- Skill generators ---

export function generateFeatureDevSkill(model: ProjectModel): string {
  const freedom = freedomLevel(model.criticality);

  const testRequirement = model.qualityBar.testsRequired
    ? "- Run tests. If any fail: fix the implementation (not the test), re-run. Repeat until green."
    : "- Verify the feature works through manual checking or existing tests.";

  const lintRequirement = model.qualityBar.lintRequired
    ? "- Run lint. If violations: fix them, re-run. Repeat until clean."
    : "";

  const validationGate =
    freedom === "low"
      ? `
> **STOP**: Before proceeding to implementation, present the plan and wait for approval.
`
      : "";

  const instructions =
    freedom === "high"
      ? `## Instructions

1. **Prepare**: Check guardrails.md for restrictions. Identify affected files. Flag any in sensitive zones (see [references/sensitive-zones.md](references/sensitive-zones.md)).
2. **Implement**: Follow existing patterns. Map feature to similar code in the codebase.
3. **Validate**: ${model.qualityBar.testsRequired ? "Run tests until green." : "Verify manually."} ${model.qualityBar.lintRequired ? "Run lint until clean." : ""} Review diff for scope creep.
4. **Summarize**: List files changed, key decisions, follow-up work.

See [references/quality-checklist.md](references/quality-checklist.md) for the full checklist.`
      : `## Instructions

### Step 1: Prepare
- Check guardrails.md for restrictions that apply to this feature area.
- Identify every file to create or modify.
- Flag any file within a sensitive zone (see [references/sensitive-zones.md](references/sensitive-zones.md)).
${model.sensitiveZones.length > 0 ? `\n#### Sensitive zones\n${sensitiveZoneList(model)}\n` : ""}
### Step 2: Plan
- Identify the minimal set of files to create/modify.
- Map the feature to existing patterns in the codebase.
- Determine data flow: where does input come from? Where does output go?
${model.sourcesOfTruth.length > 0 ? `- Check if any ${model.sourcesOfTruth.join(", ")} are affected.\n` : ""}${validationGate}
### Step 3: Implement
- Follow existing code patterns and naming conventions.
- Use the project's existing types and utilities — do not duplicate.
${model.stack.includes("TypeScript") || model.stack.includes("Next.js") ? "- Add proper TypeScript types for all new interfaces and functions.\n" : ""}
### Step 4: Validate
${testRequirement}
${lintRequirement}
- Review your diff: does it contain ONLY changes related to this feature?
${freedom === "low" ? "\n> **STOP**: Run the full test suite one more time. Verify zero regressions before continuing.\n" : ""}
### Step 5: Summarize
- List files created and modified.
- Explain key implementation decisions.
- Note any follow-up work or known limitations.

See [references/quality-checklist.md](references/quality-checklist.md) for the completion checklist.`;

  return `---
name: developing-features
description: |
  Develops new features end-to-end including components, endpoints, and
  user-facing capabilities. Activated when users say "add a feature",
  "implement", "build", "create new", or "add support for". Handles
  planning, implementation, validation, and summarization.
metadata:
  version: "1.0"
  author: "Reasoning Compiler"
  tags: [development, features]
---

# Developing Features

${instructions}

## Examples

**Input**: "Add a new /api/users endpoint that returns a list of users"
**Output**: Creates route file, adds request/response types, writes tests, summarizes changes.

**Input**: "Implement dark mode toggle in the header"
**Output**: Adds toggle component, integrates with theme context, writes tests, summarizes.

**Input**: "Build a CSV export feature for the reports page"
**Output**: Adds export utility, wires to UI button, writes tests, summarizes.

## Troubleshooting

| Symptom | Likely Cause | Recovery |
|---------|-------------|----------|
| Feature works but breaks existing tests | Unintended side effect on shared state or APIs | Revert, isolate the change, re-implement with narrower scope |
| Type errors after implementation | Missing or incorrect type definitions | Check existing type patterns, add missing types |
| Feature works locally but not in CI | Environment-specific assumptions (env vars, paths) | Check CI logs, align local env with CI |
${model.risks.includes("breaking-api") ? "| API contract changed | New endpoint conflicts with existing contracts | Verify against API spec, version if needed |\n" : ""}
## When Not to Use

- The task is "fix", "debug", "investigate", or "troubleshoot" something broken — use **debugging-issues**
- The task is "refactor", "restructure", "clean up", or "reorganize" — use **refactoring-safely**
- The task is only about updating config files, environment variables, or settings
- The task is about documentation only
`;
}

export function generateSafeRefactorSkill(model: ProjectModel): string {
  const freedom = freedomLevel(model.criticality);

  const criticalityNote =
    model.criticality === "mission-critical"
      ? `> **Mission-critical project**: Break changes into the smallest possible increments.
> Run tests after every single modification. Get approval for the refactor plan before starting.
`
      : model.criticality === "production"
        ? `> **Production project**: Ensure full test coverage exists before refactoring.
> If tests are missing for the code you're about to change, write them first.
`
        : "";

  const instructions =
    freedom === "high"
      ? `## Instructions

${criticalityNote}
1. **Verify tests exist** for the code being refactored. If missing, write characterization tests first.
2. **Execute incrementally**: one structural change at a time. Run tests after each. If fail — revert, reassess.
3. **Final check**: run full test suite, confirm no behavior change.
4. **Summarize**: what was restructured, files modified, no behavior changed.

See [references/validation-checklist.md](references/validation-checklist.md) for the full checklist.`
      : `## Instructions

${criticalityNote}
### Step 1: Verify Test Coverage
- Run existing tests to confirm they all pass (this is your baseline).
- If tests are insufficient for the code being refactored: **write characterization tests for the current behavior FIRST**.
- Confirm this is a pure refactor. If the request combines behavior changes with restructuring, split it: behavior change first (using developing-features), then refactor.

### Step 2: Plan the Refactor
- Describe the structural change in one sentence (e.g., "Extract validation logic into a shared utility").
- List every file that will be modified.
- Identify the order of changes (minimize intermediate broken states).
${freedom === "low" ? "\n> **STOP**: Present the refactor plan and wait for approval before proceeding.\n" : ""}
### Step 3: Execute Incrementally
For each structural change:
  1. Make the change.
  2. Run tests.
  3. If fail — revert, reassess.
  4. If pass — next change.

Do NOT change behavior, fix bugs, or add features during the refactor.

### Step 4: Final Verification
- Run the full test suite one final time.
- Compare the before/after behavior: the external interface must be identical.
- Review the diff: flag any lines that look like behavior changes.

### Step 5: Summarize
- Describe what was restructured and why.
- List files modified.
- Confirm that no behavior was changed.
- Note any technical debt that was discovered but NOT addressed.

See [references/validation-checklist.md](references/validation-checklist.md) for the completion checklist.`;

  return `---
name: refactoring-safely
description: |
  Restructures existing code without changing external behavior. Activated
  when users say "refactor", "restructure", "clean up", "reorganize",
  "rename", "extract", or "simplify". Verifies test coverage first, executes
  incrementally, and confirms behavior preservation throughout.
metadata:
  version: "1.0"
  author: "Reasoning Compiler"
  tags: [refactoring, code-quality]
---

# Refactoring Safely

${instructions}

## Examples

**Input**: "Extract the validation logic from the controller into a shared utility"
**Output**: Verifies tests, extracts utility, updates imports, confirms all tests pass, summarizes.

**Input**: "Rename the User module to Account across the codebase"
**Output**: Verifies tests, renames files/classes/imports incrementally, confirms all tests pass, summarizes.

**Input**: "Simplify the nested if-else chain in processOrder"
**Output**: Verifies tests, simplifies conditionals, confirms all tests pass, summarizes.

## Troubleshooting

| Symptom | Likely Cause | Recovery |
|---------|-------------|----------|
| Tests fail after refactor | Behavior was accidentally changed | Revert to last green state, re-examine the change |
| Tests pass but runtime behavior differs | Tests are incomplete | Write a test that captures the regression, then fix |
| Refactor scope keeps growing | "While I'm here" syndrome | Stop, finish current scope, file the rest as separate tasks |
| Merge conflicts with other work | Large refactor touched too many files | Break into smaller PRs |

## When Not to Use

- The task involves adding new functionality — use **developing-features**
- The task involves fixing broken behavior — use **debugging-issues**
- The developer says "while you're at it, also add..." — split into two tasks
- The code has no tests and the developer didn't ask you to add them first
`;
}

export function generateDebuggingSkill(model: ProjectModel): string {
  const freedom = freedomLevel(model.criticality);

  const instructions =
    freedom === "high"
      ? `## Instructions

1. **Reproduce**: Understand exact conditions, expected vs actual behavior.
2. **Narrow down**: Identify affected files, read the code path, check recent changes.
3. **Hypothesize**: State the hypothesis clearly. Verify by reading the code. Do NOT fix until root cause is understood.
4. **Fix minimally**: Smallest change that fixes the root cause. Write a regression test.
5. **Verify**: Run full test suite.${model.qualityBar.lintRequired ? " Run lint." : ""} Summarize root cause and fix.

See [references/common-causes.md](references/common-causes.md) for common bug patterns.`
      : `## Instructions

### Step 1: Reproduce and Characterize
- Understand the exact steps or conditions that trigger the bug.
- Identify: What is the expected behavior? What is the actual behavior?
- Determine the severity: crash, wrong output, performance issue, or cosmetic.

### Step 2: Narrow Down
- Identify the file(s) and function(s) involved.
- Read the code in those areas carefully.
- Check recent changes: was this working before? What changed?
- See [references/common-causes.md](references/common-causes.md) for common patterns.
${model.risks.includes("data-loss") ? "- Check for data integrity issues (corrupted state, stale cache).\n" : ""}${model.risks.includes("security") ? "- Check for security-related failures (expired tokens, CORS, CSP).\n" : ""}
### Step 3: Form and Test Hypothesis
- State your hypothesis clearly: "The bug is caused by X because Y."
- Verify by reading the code path that would produce the observed behavior.
- If the hypothesis doesn't hold, go back to Step 2 with new evidence.
- Do NOT apply a fix until you understand the root cause.
${freedom === "low" ? "\n> **STOP**: Present your diagnosis and proposed fix. Wait for approval before applying changes.\n" : ""}
### Step 4: Fix Minimally
- Apply the smallest change that fixes the root cause.
- Do NOT refactor surrounding code (use refactoring-safely for that separately).
- Do NOT fix other bugs you happen to notice (file them as separate tasks).

### Step 5: Verify and Prevent
- Write a regression test that would have caught this bug.
- Run tests. If any fail: fix the implementation, re-run. Repeat until green.
${model.qualityBar.lintRequired ? "- Run lint. If violations: fix them, re-run. Repeat until clean.\n" : ""}- Verify the fix in the same conditions where the bug occurred.

### Step 6: Summarize
- Root cause (one sentence).
- Fix applied (one sentence).
- Files modified.
- Regression test added (yes/no, and what it covers).
- Any related risks or follow-up work.`;

  return `---
name: debugging-issues
description: |
  Investigates and fixes bugs, errors, and unexpected behavior systematically.
  Activated when users say "fix", "debug", "investigate", "broken",
  "not working", "error", "failing", "crash", "regression", or "troubleshoot".
  Prioritizes root-cause analysis over speculative fixes.
metadata:
  version: "1.0"
  author: "Reasoning Compiler"
  tags: [debugging, bug-fix]
---

# Debugging Issues

${instructions}

## Examples

**Input**: "The login page throws a 500 error when email contains a plus sign"
**Output**: Reads error stack, identifies unescaped character in email parsing, fixes parser, adds regression test, summarizes.

**Input**: "Users are seeing stale data after updating their profile"
**Output**: Traces cache invalidation path, identifies missing cache bust after write, adds invalidation call, writes test, summarizes.

**Input**: "The build is failing on CI but works locally"
**Output**: Compares CI vs local environment, identifies missing env var, adds to CI config, documents fix, summarizes.

## Troubleshooting

| Symptom | Likely Cause | Recovery |
|---------|-------------|----------|
| Fix works but breaks other tests | Fix had unintended side effects | Revert, re-examine scope of the root cause |
| Bug appears fixed but returns | Fix addressed a symptom, not root cause | Re-investigate with more context, look deeper |
| Can't reproduce the bug | Environment-specific or timing-dependent | Check env vars, async timing, concurrency, caching |
| Multiple bugs tangled together | Shared root cause or cascading failures | Fix the upstream issue first, re-test downstream |
${model.risks.includes("data-loss") ? "| Data appears corrupted | Bug affected stored state | Check data integrity, plan migration if needed |\n" : ""}
## When Not to Use

- The code is working correctly but needs new behavior — use **developing-features**
- The code is working correctly but is poorly structured — use **refactoring-safely**
- The developer asks for a "cleanup" of working code
- The issue is about documentation, not code behavior
`;
}
