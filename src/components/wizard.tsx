"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  WizardFormData,
  DEFAULT_FORM_DATA,
  ProjectType,
  Criticality,
  Strictness,
  SourceOfTruth,
  Risk,
  AIPermission,
  SensitiveZone,
  TECH_STACK_OPTIONS,
  PROJECT_TYPE_LABELS,
  CRITICALITY_LABELS,
  SOURCE_LABELS,
  RISK_LABELS,
  PERMISSION_LABELS,
  SENSITIVE_ZONE_LABELS,
} from "@/lib/types";
import { formDataToProjectModel, generateAllFiles } from "@/lib/generators";
import { PreviewPanel } from "./preview-panel";

const TOTAL_STEPS = 10; // 9 questions + review

export function Wizard() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<WizardFormData>({
    ...DEFAULT_FORM_DATA,
  });
  const [isCompiling, setIsCompiling] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const progress = ((step + 1) / TOTAL_STEPS) * 100;

  function update<K extends keyof WizardFormData>(
    key: K,
    value: WizardFormData[K]
  ) {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  function toggleArrayItem<T>(array: T[], item: T): T[] {
    return array.includes(item)
      ? array.filter((i) => i !== item)
      : [...array, item];
  }

  function canProceed(): boolean {
    switch (step) {
      case 0:
        return formData.projectName.trim().length > 0;
      case 1:
        return true;
      case 2:
        return (
          formData.techStack.length > 0 ||
          formData.customTechStack.trim().length > 0
        );
      default:
        return true;
    }
  }

  async function handleCompile() {
    setIsCompiling(true);
    try {
      const response = await fetch("/api/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Compilation failed");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        response.headers.get("Content-Disposition")?.match(/filename="(.+)"/)?.[1] ||
        "ai-config.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to compile. Please try again.");
    } finally {
      setIsCompiling(false);
    }
  }

  function renderStep() {
    switch (step) {
      case 0:
        return (
          <StepCard
            title="Project Name"
            description="What is your project called?"
            stepNumber={1}
          >
            <Input
              placeholder="e.g., my-saas-app"
              value={formData.projectName}
              onChange={(e) => update("projectName", e.target.value)}
              className="text-lg"
              autoFocus
            />
          </StepCard>
        );

      case 1:
        return (
          <StepCard
            title="Project Type"
            description="What kind of project is this?"
            stepNumber={2}
          >
            <RadioGroup
              value={formData.projectType}
              onValueChange={(v) => update("projectType", v as ProjectType)}
              className="grid gap-3"
            >
              {(Object.entries(PROJECT_TYPE_LABELS) as [ProjectType, string][]).map(
                ([value, label]) => (
                  <Label
                    key={value}
                    htmlFor={`type-${value}`}
                    className="flex items-center gap-3 rounded-lg border p-4 cursor-pointer hover:bg-muted/50 transition-colors [&:has(:checked)]:border-primary"
                  >
                    <RadioGroupItem value={value} id={`type-${value}`} />
                    <span>{label}</span>
                  </Label>
                )
              )}
            </RadioGroup>
          </StepCard>
        );

      case 2:
        return (
          <StepCard
            title="Tech Stack"
            description="Select the technologies used in this project"
            stepNumber={3}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TECH_STACK_OPTIONS.map((tech) => (
                <Label
                  key={tech}
                  htmlFor={`tech-${tech}`}
                  className="flex items-center gap-2 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors has-[[data-state=checked]]:border-primary"
                >
                  <Checkbox
                    id={`tech-${tech}`}
                    checked={formData.techStack.includes(tech)}
                    onCheckedChange={() =>
                      update("techStack", toggleArrayItem(formData.techStack, tech))
                    }
                  />
                  <span className="text-sm">{tech}</span>
                </Label>
              ))}
            </div>
            <div className="mt-4">
              <Label htmlFor="custom-stack" className="text-sm text-muted-foreground">
                Other (comma-separated)
              </Label>
              <Input
                id="custom-stack"
                placeholder="e.g., Supabase, Stripe, Resend"
                value={formData.customTechStack}
                onChange={(e) => update("customTechStack", e.target.value)}
                className="mt-1"
              />
            </div>
          </StepCard>
        );

      case 3:
        return (
          <StepCard
            title="Criticality"
            description="How critical is this project?"
            stepNumber={4}
          >
            <RadioGroup
              value={formData.criticality}
              onValueChange={(v) => update("criticality", v as Criticality)}
              className="grid gap-3"
            >
              {(
                [
                  ["side-project", "Move fast, break things. Low-risk experimentation."],
                  ["production", "Real users depend on it. Balance speed with safety."],
                  [
                    "mission-critical",
                    "Downtime or bugs have serious consequences. Maximum caution.",
                  ],
                ] as [Criticality, string][]
              ).map(([value, desc]) => (
                <Label
                  key={value}
                  htmlFor={`crit-${value}`}
                  className="flex items-start gap-3 rounded-lg border p-4 cursor-pointer hover:bg-muted/50 transition-colors [&:has(:checked)]:border-primary"
                >
                  <RadioGroupItem
                    value={value}
                    id={`crit-${value}`}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-medium">{CRITICALITY_LABELS[value]}</div>
                    <div className="text-sm text-muted-foreground">{desc}</div>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </StepCard>
        );

      case 4:
        return (
          <StepCard
            title="Sources of Truth"
            description="What are the authoritative data sources in your project?"
            stepNumber={5}
          >
            <div className="grid gap-2">
              {(Object.entries(SOURCE_LABELS) as [SourceOfTruth, string][]).map(
                ([value, label]) => (
                  <Label
                    key={value}
                    htmlFor={`source-${value}`}
                    className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors has-[[data-state=checked]]:border-primary"
                  >
                    <Checkbox
                      id={`source-${value}`}
                      checked={formData.sourcesOfTruth.includes(value)}
                      onCheckedChange={() =>
                        update(
                          "sourcesOfTruth",
                          toggleArrayItem(formData.sourcesOfTruth, value)
                        )
                      }
                    />
                    <span>{label}</span>
                  </Label>
                )
              )}
            </div>
          </StepCard>
        );

      case 5:
        return (
          <StepCard
            title="Biggest Risks"
            description="What are you most worried about the AI accidentally breaking?"
            stepNumber={6}
          >
            <div className="grid gap-2">
              {(Object.entries(RISK_LABELS) as [Risk, string][]).map(
                ([value, label]) => (
                  <Label
                    key={value}
                    htmlFor={`risk-${value}`}
                    className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors has-[[data-state=checked]]:border-primary"
                  >
                    <Checkbox
                      id={`risk-${value}`}
                      checked={formData.risks.includes(value)}
                      onCheckedChange={() =>
                        update("risks", toggleArrayItem(formData.risks, value))
                      }
                    />
                    <span>{label}</span>
                  </Label>
                )
              )}
            </div>
          </StepCard>
        );

      case 6:
        return (
          <StepCard
            title="AI Permissions"
            description="What is the AI allowed to do? Select the strictness level."
            stepNumber={7}
          >
            <div className="space-y-6">
              <div className="grid gap-2">
                {(Object.entries(PERMISSION_LABELS) as [AIPermission, string][]).map(
                  ([value, label]) => (
                    <Label
                      key={value}
                      htmlFor={`perm-${value}`}
                      className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors has-[[data-state=checked]]:border-primary"
                    >
                      <Checkbox
                        id={`perm-${value}`}
                        checked={formData.aiPermissions.includes(value)}
                        onCheckedChange={() =>
                          update(
                            "aiPermissions",
                            toggleArrayItem(formData.aiPermissions, value)
                          )
                        }
                      />
                      <span>{label}</span>
                    </Label>
                  )
                )}
              </div>
              <Separator />
              <div>
                <Label className="text-sm font-medium">Strictness Level</Label>
                <RadioGroup
                  value={formData.strictness}
                  onValueChange={(v) => update("strictness", v as Strictness)}
                  className="grid gap-3 mt-2"
                >
                  {(
                    [
                      ["relaxed", "Agent acts autonomously; asks only for major decisions"],
                      ["moderate", "Agent asks for structural changes; routine edits proceed"],
                      ["strict", "Agent asks before any significant change"],
                    ] as [Strictness, string][]
                  ).map(([value, desc]) => (
                    <Label
                      key={value}
                      htmlFor={`strict-${value}`}
                      className="flex items-start gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors [&:has(:checked)]:border-primary"
                    >
                      <RadioGroupItem
                        value={value}
                        id={`strict-${value}`}
                        className="mt-0.5"
                      />
                      <div>
                        <div className="font-medium capitalize">{value}</div>
                        <div className="text-sm text-muted-foreground">{desc}</div>
                      </div>
                    </Label>
                  ))}
                </RadioGroup>
              </div>
            </div>
          </StepCard>
        );

      case 7:
        return (
          <StepCard
            title="Sensitive Zones"
            description="Which areas of the codebase require extra caution?"
            stepNumber={8}
          >
            <div className="grid gap-2">
              {(
                Object.entries(SENSITIVE_ZONE_LABELS) as [SensitiveZone, string][]
              ).map(([value, label]) => (
                <Label
                  key={value}
                  htmlFor={`zone-${value}`}
                  className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors has-[[data-state=checked]]:border-primary"
                >
                  <Checkbox
                    id={`zone-${value}`}
                    checked={formData.sensitiveZones.includes(value)}
                    onCheckedChange={() =>
                      update(
                        "sensitiveZones",
                        toggleArrayItem(formData.sensitiveZones, value)
                      )
                    }
                  />
                  <span>{label}</span>
                </Label>
              ))}
            </div>
          </StepCard>
        );

      case 8:
        return (
          <StepCard
            title="Quality Bar"
            description="What quality standards must the AI follow?"
            stepNumber={9}
          >
            <div className="space-y-4">
              <Label
                htmlFor="tests-req"
                className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors has-[[data-state=checked]]:border-primary"
              >
                <Checkbox
                  id="tests-req"
                  checked={formData.qualityBar.testsRequired}
                  onCheckedChange={(checked) =>
                    update("qualityBar", {
                      ...formData.qualityBar,
                      testsRequired: !!checked,
                    })
                  }
                />
                <div>
                  <div className="font-medium">Tests required</div>
                  <div className="text-sm text-muted-foreground">
                    All new features and bug fixes must include tests
                  </div>
                </div>
              </Label>

              <Label
                htmlFor="lint-req"
                className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors has-[[data-state=checked]]:border-primary"
              >
                <Checkbox
                  id="lint-req"
                  checked={formData.qualityBar.lintRequired}
                  onCheckedChange={(checked) =>
                    update("qualityBar", {
                      ...formData.qualityBar,
                      lintRequired: !!checked,
                    })
                  }
                />
                <div>
                  <div className="font-medium">Lint required</div>
                  <div className="text-sm text-muted-foreground">
                    Code must pass linting before being considered complete
                  </div>
                </div>
              </Label>

              <Separator />

              <div>
                <Label className="text-sm font-medium">Type Strictness</Label>
                <RadioGroup
                  value={formData.qualityBar.typeStrictness}
                  onValueChange={(v) =>
                    update("qualityBar", {
                      ...formData.qualityBar,
                      typeStrictness: v as "loose" | "strict" | "very-strict",
                    })
                  }
                  className="grid gap-3 mt-2"
                >
                  <Label
                    htmlFor="ts-loose"
                    className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors [&:has(:checked)]:border-primary"
                  >
                    <RadioGroupItem value="loose" id="ts-loose" />
                    <span>Loose — minimal type annotations</span>
                  </Label>
                  <Label
                    htmlFor="ts-strict"
                    className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors [&:has(:checked)]:border-primary"
                  >
                    <RadioGroupItem value="strict" id="ts-strict" />
                    <span>Strict — standard strict mode</span>
                  </Label>
                  <Label
                    htmlFor="ts-very-strict"
                    className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors [&:has(:checked)]:border-primary"
                  >
                    <RadioGroupItem value="very-strict" id="ts-very-strict" />
                    <span>Very Strict — strict + noUncheckedIndexedAccess</span>
                  </Label>
                </RadioGroup>
              </div>
            </div>
          </StepCard>
        );

      case 9:
        return (
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl">Review & Compile</CardTitle>
              <p className="text-muted-foreground">
                Review your configuration before generating the AI folder.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <ReviewSection title="Project">
                <ReviewItem label="Name" value={formData.projectName} />
                <ReviewItem
                  label="Type"
                  value={PROJECT_TYPE_LABELS[formData.projectType]}
                />
                <ReviewItem
                  label="Criticality"
                  value={CRITICALITY_LABELS[formData.criticality]}
                />
              </ReviewSection>

              <Separator />

              <ReviewSection title="Tech Stack">
                <div className="flex flex-wrap gap-2">
                  {formData.techStack.map((t) => (
                    <Badge key={t} variant="secondary">
                      {t}
                    </Badge>
                  ))}
                  {formData.customTechStack
                    .split(",")
                    .filter((s) => s.trim())
                    .map((t) => (
                      <Badge key={t.trim()} variant="outline">
                        {t.trim()}
                      </Badge>
                    ))}
                </div>
              </ReviewSection>

              <Separator />

              <ReviewSection title="Safety">
                <ReviewItem label="Strictness" value={formData.strictness} />
                <div className="mt-2">
                  <span className="text-sm text-muted-foreground">Risks: </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {formData.risks.length > 0
                      ? formData.risks.map((r) => (
                          <Badge key={r} variant="destructive" className="text-xs">
                            {RISK_LABELS[r]}
                          </Badge>
                        ))
                      : <span className="text-sm text-muted-foreground">None selected</span>}
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-sm text-muted-foreground">
                    Sensitive zones:{" "}
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {formData.sensitiveZones.length > 0
                      ? formData.sensitiveZones.map((z) => (
                          <Badge key={z} variant="outline" className="text-xs">
                            {SENSITIVE_ZONE_LABELS[z]}
                          </Badge>
                        ))
                      : <span className="text-sm text-muted-foreground">None selected</span>}
                  </div>
                </div>
              </ReviewSection>

              <Separator />

              <ReviewSection title="AI Permissions">
                <div className="flex flex-wrap gap-1">
                  {formData.aiPermissions.map((p) => (
                    <Badge key={p} variant="secondary" className="text-xs">
                      {PERMISSION_LABELS[p]}
                    </Badge>
                  ))}
                </div>
              </ReviewSection>

              <Separator />

              <ReviewSection title="Quality">
                <ReviewItem
                  label="Tests"
                  value={formData.qualityBar.testsRequired ? "Required" : "Optional"}
                />
                <ReviewItem
                  label="Lint"
                  value={formData.qualityBar.lintRequired ? "Required" : "Optional"}
                />
                <ReviewItem
                  label="Types"
                  value={formData.qualityBar.typeStrictness}
                />
              </ReviewSection>

              <Separator />

              <div className="space-y-3">
                <h3 className="font-semibold">Generated Files</h3>
                <GeneratedFileTree formData={formData} />

                <Button
                  variant="outline"
                  onClick={() => setShowPreview(!showPreview)}
                  className="w-full"
                >
                  {showPreview ? "Hide Preview" : "Preview Generated Content"}
                </Button>

                {showPreview && <PreviewPanel formData={formData} />}
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>
            Step {Math.min(step + 1, 9)} of 9
            {step === 9 ? " — Review" : ""}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {renderStep()}

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          Back
        </Button>

        {step < 9 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed()}
          >
            Continue
          </Button>
        ) : (
          <Button
            onClick={handleCompile}
            disabled={isCompiling}
            size="lg"
            className="px-8"
          >
            {isCompiling ? "Compiling..." : "Compile & Download ZIP"}
          </Button>
        )}
      </div>
    </div>
  );
}

function StepCard({
  title,
  description,
  stepNumber,
  children,
}: {
  title: string;
  description: string;
  stepNumber: number;
  children: React.ReactNode;
}) {
  return (
    <Card className="border-2">
      <CardHeader>
        <div className="text-sm text-muted-foreground">Question {stepNumber}</div>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <p className="text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ReviewSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function GeneratedFileTree({ formData }: { formData: WizardFormData }) {
  const model = formDataToProjectModel(formData);
  const files = generateAllFiles(model);
  const paths = Object.keys(files).sort();

  // Build a tree structure from flat paths
  interface TreeNode {
    [key: string]: TreeNode | null;
  }
  const tree: TreeNode = {};
  for (const path of paths) {
    const parts = path.split("/");
    let current = tree;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (i === parts.length - 1) {
        current[part] = null; // leaf file
      } else {
        if (!current[part]) current[part] = {};
        current = current[part] as TreeNode;
      }
    }
  }

  function renderTree(node: TreeNode, depth: number): React.ReactNode[] {
    const entries = Object.entries(node);
    return entries.map(([name, child]) => {
      const isDir = child !== null;
      return (
        <div key={`${depth}-${name}`}>
          <div
            style={{ paddingLeft: `${depth * 16}px` }}
            className={isDir ? "text-muted-foreground" : ""}
          >
            {isDir ? `${name}/` : name}
          </div>
          {isDir && renderTree(child, depth + 1)}
        </div>
      );
    });
  }

  return (
    <div className="rounded-lg border bg-muted/30 p-4 font-mono text-sm space-y-0.5">
      {renderTree(tree, 0)}
    </div>
  );
}
