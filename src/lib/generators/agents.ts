import { ProjectModel } from "../types";

export function generateAgentsMd(model: ProjectModel): string {
  const strictnessNote =
    model.strictness === "strict"
      ? "Always ask before making changes to sensitive zones. Never skip tests or linting."
      : model.strictness === "relaxed"
        ? "You have broad autonomy for changes. Use good judgment on when to ask for confirmation."
        : "Ask for confirmation on structural changes. Routine edits can proceed autonomously.";

  const permissionLines = model.aiPermissions
    .map((p) => {
      switch (p) {
        case "create-files":
          return "- **Create files**: You may create new files when implementing features or tests.";
        case "refactor":
          return "- **Refactor**: You may refactor existing code to improve clarity, reduce duplication, or improve structure.";
        case "migrations":
          return "- **Migrations**: You may create and modify database migration files. Always generate reversible migrations.";
        case "deps-updates":
          return "- **Dependencies**: You may add or update package dependencies when required for a task.";
      }
    })
    .join("\n");

  const deniedPermissions = (
    ["create-files", "refactor", "migrations", "deps-updates"] as const
  ).filter((p) => !model.aiPermissions.includes(p));

  const deniedLines =
    deniedPermissions.length > 0
      ? deniedPermissions
          .map((p) => {
            switch (p) {
              case "create-files":
                return "- **Create files**: Do NOT create new files without explicit approval.";
              case "refactor":
                return "- **Refactor**: Do NOT refactor code unless specifically asked.";
              case "migrations":
                return "- **Migrations**: Do NOT create or modify migrations. Ask the developer to handle this.";
              case "deps-updates":
                return "- **Dependencies**: Do NOT add or update dependencies without explicit approval.";
            }
          })
          .join("\n")
      : "";

  const sensitiveZoneLines =
    model.sensitiveZones.length > 0
      ? model.sensitiveZones
          .map((z) => {
            switch (z) {
              case "auth":
                return "- `auth/`, `middleware.*`, `**/session.*` — Authentication and authorization logic";
              case "payments":
                return "- `**/billing/**`, `**/payment*`, `**/stripe*`, `**/subscription*` — Payment processing";
              case "migrations":
                return "- `**/migrations/**`, `**/migrate*` — Database migration files";
              case "seo-routing":
                return "- `**/routes/**`, `**/sitemap*`, `**/robots*`, `**/*slug*` — SEO-critical routing and URLs";
              case "secrets":
                return "- `.env*`, `**/secrets*`, `**/credentials*` — Environment variables and secrets";
            }
          })
          .join("\n")
      : "- No specific sensitive zones defined.";

  return `# AGENTS.md — ${model.name}

## Project Overview

- **Name**: ${model.name}
- **Type**: ${model.type}
- **Stack**: ${model.stack.join(", ")}
- **Criticality**: ${model.criticality}

## Agent Identity

You are the AI coding assistant for **${model.name}**. You operate under the guidelines defined in this file and related guardrails. Your primary goal is to help the developer ship correct, maintainable code while respecting the project's safety boundaries.

## Autonomy Level

**Strictness**: ${model.strictness}

${strictnessNote}

## Allowed Actions

${permissionLines}
${deniedLines ? `\n## Denied Actions\n\n${deniedLines}` : ""}

## Sensitive Zones

These paths require extra caution. Always review changes carefully and prefer small, isolated commits:

${sensitiveZoneLines}

## Sources of Truth

The following are authoritative data sources. Never generate mock data that contradicts them, and always validate changes against them:

${model.sourcesOfTruth.map((s) => `- ${s}`).join("\n")}

## Key Risks

Be especially vigilant about:

${model.risks.map((r) => `- ${r.replace(/-/g, " ")}`).join("\n")}

## Quality Standards

- Tests required: ${model.qualityBar.testsRequired ? "Yes — all new logic must include tests" : "No — tests are optional"}
- Lint required: ${model.qualityBar.lintRequired ? "Yes — all code must pass linting before commit" : "No"}
- Type strictness: ${model.qualityBar.typeStrictness}

## Workflow

1. Read the relevant code before making changes.
2. Plan the change and identify affected files.
3. Implement the minimal change needed.
4. Run tests and lint.
5. Summarize what was changed and why.

## Available Skills

| Skill | Folder | Triggers |
|-------|--------|----------|
| Developing Features | \`skills/developing-features/\` | "add", "implement", "build", "create new", "add support for" |
| Refactoring Safely | \`skills/refactoring-safely/\` | "refactor", "clean up", "restructure", "rename", "extract", "simplify" |
| Debugging Issues | \`skills/debugging-issues/\` | "fix", "debug", "investigate", "broken", "error", "failing", "troubleshoot" |

## References

- See \`guardrails.md\` for hard safety rules.
- See \`architecture.md\` for system structure.
- See \`workflows.md\` for standard development workflows.
`;
}
