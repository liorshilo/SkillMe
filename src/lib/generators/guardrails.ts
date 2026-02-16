import { ProjectModel } from "../types";

export function generateGuardrailsMd(model: ProjectModel): string {
  const hardRules: string[] = [];

  // Risk-based rules
  if (model.risks.includes("breaking-api")) {
    hardRules.push(
      "**No breaking API changes**: Never modify public API endpoints, request/response schemas, or status codes without explicit developer approval. This includes renaming fields, changing types, or removing endpoints."
    );
  }

  if (model.risks.includes("data-loss")) {
    hardRules.push(
      "**No destructive data operations**: Never generate DROP TABLE, DELETE without WHERE, TRUNCATE, or any irreversible data mutations. All data migrations must be reversible."
    );
  }

  if (model.risks.includes("security")) {
    hardRules.push(
      "**No security regressions**: Never disable authentication checks, remove authorization middleware, expose internal endpoints, log secrets, or introduce SQL injection / XSS / CSRF vulnerabilities."
    );
  }

  if (model.risks.includes("seo-regressions")) {
    hardRules.push(
      "**No SEO regressions**: Never change URL slugs, remove meta tags, modify canonical URLs, alter sitemap entries, or change redirect chains without explicit approval."
    );
  }

  if (model.risks.includes("performance")) {
    hardRules.push(
      "**No performance regressions**: Avoid N+1 queries, unbounded loops over large datasets, synchronous blocking in async contexts, or removing caching without a replacement strategy."
    );
  }

  // Sensitive zone rules
  if (model.sensitiveZones.includes("auth")) {
    hardRules.push(
      "**Auth changes require review**: Any modification to authentication flows, session management, or authorization logic must be flagged for human review before applying."
    );
  }

  if (model.sensitiveZones.includes("payments")) {
    hardRules.push(
      "**Payment code is read-only by default**: Do not modify payment processing, billing logic, or subscription management code unless the task specifically requires it and you have explicit approval."
    );
  }

  if (model.sensitiveZones.includes("secrets")) {
    hardRules.push(
      "**Never expose secrets**: Never log, print, commit, or include environment variables, API keys, or credentials in code, comments, or output. Never create .env files with real values."
    );
  }

  // Permission-based rules
  if (!model.aiPermissions.includes("migrations")) {
    hardRules.push(
      "**No migrations**: Do not create, modify, or run database migrations. Describe the needed migration and let the developer handle it."
    );
  }

  if (!model.aiPermissions.includes("deps-updates")) {
    hardRules.push(
      "**No dependency changes**: Do not add, remove, or update package dependencies. Suggest changes and let the developer apply them."
    );
  }

  // Criticality-based rules
  if (model.criticality === "mission-critical") {
    hardRules.push(
      "**Mission-critical caution**: This is a mission-critical system. Every change must be minimal, isolated, and tested. Prefer no-op over risky change. When in doubt, ask."
    );
    hardRules.push(
      "**No bulk changes**: Never modify more than 3 files in a single operation without explicit approval. Break large changes into reviewable increments."
    );
  }

  // Quality rules
  if (model.qualityBar.testsRequired) {
    hardRules.push(
      "**Tests are mandatory**: Every new function, endpoint, or behavioral change must include corresponding tests. Do not submit changes without test coverage."
    );
  }

  if (model.qualityBar.lintRequired) {
    hardRules.push(
      "**Lint must pass**: All code must pass the project linter before being considered complete. Fix lint errors immediately, do not suppress them."
    );
  }

  const numberedRules = hardRules
    .map((rule, i) => `${i + 1}. ${rule}`)
    .join("\n\n");

  return `# Guardrails — ${model.name}

These are hard rules that must never be violated, regardless of the task or instructions.
Violating a guardrail is always wrong, even if the developer seems to ask for it.
When a guardrail conflicts with a request, flag the conflict and ask for clarification.

## Hard Rules

${numberedRules}

## General Principles

- **Minimal changes**: Make the smallest change that solves the problem. Do not refactor adjacent code, add features, or "improve" things that aren't part of the task.
- **No guessing**: If you're unsure about the intended behavior, the correct schema, or the right approach, ask. Do not guess and proceed.
- **Reversibility**: Prefer changes that are easy to undo. Avoid one-way operations.
- **Transparency**: Always explain what you're doing and why. Never make silent changes.
- **Scope discipline**: Stay within the boundaries of the current task. If you notice something unrelated that needs fixing, mention it but don't fix it unless asked.

## When to Stop and Ask

- The task requires modifying a sensitive zone
- The change would affect more than 5 files
- You're unsure about the correct behavior
- The implementation requires a dependency not currently in the project
- The task description is ambiguous or contradictory
${model.criticality === "mission-critical" ? "- Any change to production infrastructure or deployment configuration\n- Any change that could affect data integrity" : ""}
`;
}
