import { ProjectModel } from "../types";

export function generateArchitectureMd(model: ProjectModel): string {
  const stackList = model.stack.map((s) => `- ${s}`).join("\n");

  const sourcesList = model.sourcesOfTruth
    .map((s) => {
      switch (s) {
        case "database":
          return "- **Database**: Schema definitions are the source of truth for data models. Always check schema before modifying data access patterns.";
        case "billing":
          return "- **Billing system**: Subscription states, plan limits, and payment records. Never contradict billing state with application logic.";
        case "auth":
          return "- **Auth provider**: User identity, roles, and permissions. Application code must defer to the auth system for access control decisions.";
        case "seo-urls":
          return "- **URL structure**: Published URLs are permanent contracts with search engines and external links. Changes require redirects.";
        case "files":
          return "- **File system**: Configuration, templates, or content stored as files. Changes to file structure affect runtime behavior.";
        case "configs":
          return "- **Config files**: Application configuration (env, YAML, JSON). These control runtime behavior and must be treated as infrastructure.";
      }
    })
    .join("\n");

  const projectTypeDescription = getProjectTypeDescription(model);

  return `# Architecture — ${model.name}

## System Overview

${projectTypeDescription}

## Tech Stack

${stackList}

## Sources of Truth

${sourcesList}

## Project Structure

This project follows standard conventions for its stack. Key directories:

\`\`\`
${generateDirectoryStructure(model)}
\`\`\`

## Data Flow

${generateDataFlow(model)}

## Key Conventions

${generateConventions(model)}

## Dependencies

External dependencies should be minimal and well-justified. Before adding a new dependency:

1. Check if the functionality already exists in the current stack
2. Evaluate the dependency's maintenance status and security posture
3. Prefer standard library or framework-provided solutions
${model.criticality === "mission-critical" ? "4. For mission-critical systems, prefer battle-tested libraries with active security advisories" : ""}

## Deployment

${generateDeploymentNotes(model)}
`;
}

function getProjectTypeDescription(model: ProjectModel): string {
  switch (model.type) {
    case "saas":
      return `**${model.name}** is a SaaS application serving end users through a web interface with backend services. It handles user sessions, data persistence, and business logic as a hosted service.`;
    case "api":
      return `**${model.name}** is an API service that exposes programmatic endpoints for client applications. It focuses on request handling, data transformation, and reliable response contracts.`;
    case "library":
      return `**${model.name}** is a reusable library/package consumed by other projects. It exposes a public API surface and must maintain backward compatibility across releases.`;
    case "web-app":
      return `**${model.name}** is a web application with both frontend and backend components. It serves interactive pages and handles user interactions through a unified application stack.`;
    case "automation":
      return `**${model.name}** is an automation/scripting project that executes tasks programmatically. It focuses on reliability, idempotency, and clear logging for operational visibility.`;
  }
}

function generateDirectoryStructure(model: ProjectModel): string {
  const hasNext =
    model.stack.includes("Next.js") || model.stack.includes("React");
  const hasPython = model.stack.includes("Python");
  const hasGo = model.stack.includes("Go");

  if (hasNext) {
    return `src/
  app/          # Next.js App Router pages and layouts
  components/   # Reusable UI components
  lib/          # Shared utilities, types, and business logic
  hooks/        # Custom React hooks
public/         # Static assets
tests/          # Test files
.ai/            # AI agent configuration (this folder)`;
  }

  if (hasPython) {
    return `src/
  ${model.name.replace(/[^a-z0-9]/gi, "_").toLowerCase()}/   # Main package
    __init__.py
    models/       # Data models
    services/     # Business logic
    api/          # API routes/handlers
  tests/          # Test files
.ai/              # AI agent configuration (this folder)`;
  }

  if (hasGo) {
    return `cmd/            # Application entrypoints
internal/       # Private application code
  handlers/     # HTTP handlers
  models/       # Data models
  services/     # Business logic
pkg/            # Public library code
.ai/            # AI agent configuration (this folder)`;
  }

  return `src/            # Source code
  components/   # UI or reusable components
  lib/          # Shared utilities and business logic
  models/       # Data models
  services/     # Business logic services
tests/          # Test files
.ai/            # AI agent configuration (this folder)`;
}

function generateDataFlow(model: ProjectModel): string {
  switch (model.type) {
    case "saas":
    case "web-app":
      return `1. User interacts with the frontend UI
2. Frontend sends requests to backend API routes
3. Backend validates input and applies business logic
4. Backend reads/writes to data sources (${model.sourcesOfTruth.join(", ") || "as configured"})
5. Response is returned and UI updates accordingly`;
    case "api":
      return `1. Client sends HTTP request to an API endpoint
2. Request is validated (auth, schema, rate limits)
3. Business logic processes the request
4. Data sources are queried/updated (${model.sourcesOfTruth.join(", ") || "as configured"})
5. Structured response is returned to the client`;
    case "library":
      return `1. Consumer imports the library and calls public API methods
2. Input is validated against documented contracts
3. Internal logic processes the request
4. Result is returned to the caller
5. Errors are surfaced as typed exceptions/errors`;
    case "automation":
      return `1. Trigger initiates the automation (cron, webhook, manual)
2. Input parameters are validated
3. Tasks execute sequentially or in parallel as configured
4. Results are logged and any side effects are applied
5. Success/failure status is reported`;
  }
}

function generateConventions(model: ProjectModel): string {
  const conventions: string[] = [];

  if (
    model.stack.includes("TypeScript") ||
    model.stack.includes("Next.js") ||
    model.stack.includes("React")
  ) {
    conventions.push(
      `- Use TypeScript with \`${model.qualityBar.typeStrictness === "very-strict" ? "strict: true, noUncheckedIndexedAccess: true" : "strict: true"}\` compiler options`
    );
    conventions.push(
      "- Prefer named exports over default exports for better refactoring support"
    );
  }

  if (model.stack.includes("React") || model.stack.includes("Next.js")) {
    conventions.push(
      "- Components use PascalCase filenames; utilities use camelCase"
    );
    conventions.push("- Colocate tests next to the code they test");
  }

  if (model.stack.includes("Python")) {
    conventions.push("- Follow PEP 8 style conventions");
    conventions.push("- Use type hints for all function signatures");
  }

  if (model.stack.includes("Go")) {
    conventions.push("- Follow standard Go project layout");
    conventions.push("- Use `gofmt` and `go vet` before committing");
  }

  conventions.push("- Keep functions focused and under 50 lines where possible");
  conventions.push(
    "- Use descriptive variable and function names; avoid abbreviations"
  );
  conventions.push(
    "- Handle errors explicitly; never silently swallow errors"
  );

  return conventions.join("\n");
}

function generateDeploymentNotes(model: ProjectModel): string {
  if (model.stack.includes("Vercel")) {
    return "This project deploys via Vercel. Push to the main branch triggers automatic deployment. Preview deployments are created for pull requests.";
  }
  if (model.stack.includes("Docker")) {
    return "This project uses Docker for containerized deployment. Build the image with `docker build` and deploy according to your infrastructure setup.";
  }
  if (model.stack.includes("AWS")) {
    return "This project deploys to AWS. Follow the established deployment pipeline and ensure all environment variables are configured in the target environment.";
  }
  return "Deployment follows the standard process for this stack. Ensure environment variables are configured and all tests pass before deploying.";
}
