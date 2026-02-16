import { ProjectModel } from "../types";

export function generateWorkflowsMd(model: ProjectModel): string {
  const testStep = model.qualityBar.testsRequired
    ? `4. **Run tests**: Execute the test suite and verify all tests pass. Add new tests for any new behavior.
5. **Run linter**: Ensure code passes all lint rules.`
    : model.qualityBar.lintRequired
      ? `4. **Run linter**: Ensure code passes all lint rules.`
      : `4. **Verify**: Manually check that the change works as expected.`;

  return `# Workflows — ${model.name}

Standard development workflows for this project. Follow these procedures for consistency and safety.

## Feature Development

When implementing a new feature:

1. **Understand the requirement**: Read the task description fully. Ask clarifying questions if anything is ambiguous.
2. **Identify affected files**: List all files that will be created or modified. Flag any that fall in sensitive zones.
3. **Implement incrementally**: Make small, focused changes. Commit logically grouped changes together.
${testStep}
6. **Summarize**: Provide a clear summary of what was implemented and any decisions made.

### Pre-flight checks
- [ ] Change is scoped to the feature request
- [ ] No unrelated modifications
${model.qualityBar.testsRequired ? "- [ ] Tests added for new behavior" : ""}
${model.qualityBar.lintRequired ? "- [ ] Lint passes" : ""}
- [ ] No sensitive zones modified without approval

## Bug Fix

When fixing a bug:

1. **Reproduce**: Confirm the bug exists and understand its trigger conditions.
2. **Root cause**: Identify the root cause, not just the symptom. Read surrounding code for context.
3. **Fix minimally**: Apply the smallest change that fixes the root cause.
4. **Add regression test**: Write a test that would have caught this bug.
5. **Verify**: Confirm the fix resolves the issue without side effects.

## Safe Refactor

When refactoring code:

1. **Define scope**: Clearly state what is being refactored and why.
2. **Ensure test coverage**: Before refactoring, verify existing tests cover the behavior. Add tests if needed.
3. **Refactor incrementally**: Make one structural change at a time. Keep behavior identical.
4. **Run tests after each step**: Confirm nothing is broken at each increment.
5. **Review diff**: Check that the final diff contains only the intended structural changes.

### Refactor safety rules
- Never change behavior during a refactor
- Never combine refactoring with feature work in the same commit
- If tests don't exist for the code being refactored, write them first
${model.criticality === "mission-critical" ? "- For mission-critical code, refactors must be approved before implementation" : ""}

## Debugging

When investigating an issue:

1. **Gather context**: Read error messages, logs, and stack traces. Identify the failing component.
2. **Form hypothesis**: Based on the evidence, propose a likely cause.
3. **Verify hypothesis**: Read the relevant code to confirm or reject the hypothesis.
4. **Iterate**: If the hypothesis is wrong, gather more evidence and form a new one.
5. **Fix or report**: Once the cause is found, either fix it or document the findings clearly.

### Debugging principles
- Read before guessing
- Check the obvious things first (typos, missing imports, wrong variable names)
- Use the project's existing logging/debugging tools
- Do not add permanent debug logging to production code

## Code Review Checklist

When reviewing changes (your own or others'):

- [ ] Change matches the stated intent
- [ ] No unintended side effects
- [ ] Error handling is appropriate
- [ ] No sensitive data exposed
${model.qualityBar.testsRequired ? "- [ ] Tests are adequate and meaningful" : ""}
${model.qualityBar.lintRequired ? "- [ ] Lint and formatting pass" : ""}
${model.risks.includes("breaking-api") ? "- [ ] No breaking API changes" : ""}
${model.risks.includes("security") ? "- [ ] No security vulnerabilities introduced" : ""}
${model.risks.includes("performance") ? "- [ ] No performance regressions" : ""}

## Dependency Updates

${
  model.aiPermissions.includes("deps-updates")
    ? `When updating dependencies:

1. Check the changelog for breaking changes
2. Update one dependency at a time
3. Run the full test suite after each update
4. Verify the application works correctly
5. Document any migration steps needed`
    : `Dependencies should only be updated by the developer directly. If a task requires a new dependency, document the need and let the developer handle the installation.`
}
`;
}
