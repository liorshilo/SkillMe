import { WizardFormData, ProjectModel } from "../types";
import { generateAgentsMd } from "./agents";
import { generateGuardrailsMd } from "./guardrails";
import { generateArchitectureMd } from "./architecture";
import { generateWorkflowsMd } from "./workflows";
import {
  generateFeatureDevSkill,
  generateSafeRefactorSkill,
  generateDebuggingSkill,
  generateFeatureDevSensitiveZonesRef,
  generateFeatureDevQualityChecklistRef,
  generateRefactorValidationChecklistRef,
  generateDebuggingCommonCausesRef,
} from "./skills";
import { generateTriggerTests, generateFunctionalTests } from "./tests";
import { generateReadmeInstall } from "./readme";
import { generateEvaluations } from "./evaluations";

export function formDataToProjectModel(data: WizardFormData): ProjectModel {
  const stack = [...data.techStack];
  if (data.customTechStack.trim()) {
    stack.push(
      ...data.customTechStack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    );
  }

  return {
    name: data.projectName.trim() || "My Project",
    type: data.projectType,
    stack,
    criticality: data.criticality,
    sourcesOfTruth: data.sourcesOfTruth,
    risks: data.risks,
    aiPermissions: data.aiPermissions,
    strictness: data.strictness,
    sensitiveZones: data.sensitiveZones,
    qualityBar: data.qualityBar,
  };
}

export interface GeneratedFiles {
  [path: string]: string;
}

export function generateAllFiles(model: ProjectModel): GeneratedFiles {
  const evaluations = generateEvaluations(model);

  return {
    // Core .ai files
    ".ai/AGENTS.md": generateAgentsMd(model),
    ".ai/guardrails.md": generateGuardrailsMd(model),
    ".ai/architecture.md": generateArchitectureMd(model),
    ".ai/workflows.md": generateWorkflowsMd(model),

    // Skills
    ".ai/skills/developing-features/SKILL.md":
      generateFeatureDevSkill(model),
    ".ai/skills/developing-features/references/sensitive-zones.md":
      generateFeatureDevSensitiveZonesRef(model),
    ".ai/skills/developing-features/references/quality-checklist.md":
      generateFeatureDevQualityChecklistRef(model),
    ".ai/skills/refactoring-safely/SKILL.md":
      generateSafeRefactorSkill(model),
    ".ai/skills/refactoring-safely/references/validation-checklist.md":
      generateRefactorValidationChecklistRef(model),
    ".ai/skills/debugging-issues/SKILL.md":
      generateDebuggingSkill(model),
    ".ai/skills/debugging-issues/references/common-causes.md":
      generateDebuggingCommonCausesRef(model),

    // Tests
    "tests/trigger-tests.md": generateTriggerTests(model),
    "tests/functional-tests.md": generateFunctionalTests(model),

    // Evaluations
    ...Object.fromEntries(
      evaluations.map((e) => [
        `tests/evaluations/${e.skill}.json`,
        JSON.stringify(e, null, 2),
      ])
    ),

    // Readme
    "README_INSTALL.md": generateReadmeInstall(model),
  };
}
