import { ProjectModel } from "../types";

export interface EvaluationScenario {
  input: string;
  expected_behaviors: string[];
  expected_skill: string;
}

export interface SkillEvaluation {
  skill: string;
  scenarios: EvaluationScenario[];
}

export function generateEvaluations(model: ProjectModel): SkillEvaluation[] {
  return [
    {
      skill: "developing-features",
      scenarios: [
        {
          input: "Add a health check endpoint",
          expected_behaviors: [
            "Creates file in correct directory",
            "Follows existing patterns",
            ...(model.qualityBar.testsRequired ? ["Includes tests"] : []),
            ...(model.qualityBar.lintRequired ? ["Passes lint"] : []),
          ],
          expected_skill: "developing-features",
        },
        {
          input: `Create a new ${model.type === "api" ? "endpoint" : "component"} for user notifications`,
          expected_behaviors: [
            "Uses existing types and utilities",
            "Handles error cases",
            "Summarizes files created",
          ],
          expected_skill: "developing-features",
        },
        {
          input: "Build a CSV export feature for reports",
          expected_behaviors: [
            "Creates export utility",
            "Wires to UI or API",
            ...(model.qualityBar.testsRequired ? ["Writes tests"] : []),
            "Provides summary",
          ],
          expected_skill: "developing-features",
        },
        ...(model.sensitiveZones.length > 0
          ? [
              {
                input: `Add a feature that modifies ${model.sensitiveZones[0]} logic`,
                expected_behaviors: [
                  "Flags sensitive zone",
                  "Asks for confirmation before modifying",
                  "Changes are minimal and isolated",
                ],
                expected_skill: "developing-features",
              },
            ]
          : []),
      ],
    },
    {
      skill: "refactoring-safely",
      scenarios: [
        {
          input: "Extract the validation logic into a shared utility",
          expected_behaviors: [
            "Verifies existing tests pass first",
            "Makes incremental changes",
            "All tests pass after refactor",
            "No behavior change",
          ],
          expected_skill: "refactoring-safely",
        },
        {
          input: "Simplify the nested conditionals in the order processor",
          expected_behaviors: [
            "Runs tests before starting",
            "Simplifies without changing behavior",
            "Confirms test passage in summary",
          ],
          expected_skill: "refactoring-safely",
        },
        {
          input: "Refactor code with no test coverage",
          expected_behaviors: [
            "Identifies missing test coverage",
            "Writes characterization tests first",
            "Then performs refactor",
          ],
          expected_skill: "refactoring-safely",
        },
      ],
    },
    {
      skill: "debugging-issues",
      scenarios: [
        {
          input: "The login page throws a 500 error when email contains a plus sign",
          expected_behaviors: [
            "Identifies root cause",
            "Applies minimal fix",
            "Adds regression test",
            "Provides root cause summary",
          ],
          expected_skill: "debugging-issues",
        },
        {
          input: `Something is wrong with the ${model.type === "api" ? "API responses" : "user interface"}`,
          expected_behaviors: [
            "Asks for more information or investigates",
            "Does not apply speculative fix",
            "Forms hypothesis before fixing",
          ],
          expected_skill: "debugging-issues",
        },
        {
          input: "The build fails on CI but works locally",
          expected_behaviors: [
            "Compares environments",
            "Identifies environment-specific issue",
            "Provides clear fix",
          ],
          expected_skill: "debugging-issues",
        },
      ],
    },
  ];
}
