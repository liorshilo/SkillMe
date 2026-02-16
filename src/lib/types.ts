export type ProjectType = "saas" | "api" | "library" | "web-app" | "automation";

export type Criticality = "side-project" | "production" | "mission-critical";

export type SourceOfTruth =
  | "database"
  | "billing"
  | "auth"
  | "seo-urls"
  | "files"
  | "configs";

export type Risk =
  | "breaking-api"
  | "data-loss"
  | "security"
  | "seo-regressions"
  | "performance";

export type AIPermission =
  | "create-files"
  | "refactor"
  | "migrations"
  | "deps-updates";

export type Strictness = "relaxed" | "moderate" | "strict";

export type SensitiveZone =
  | "auth"
  | "payments"
  | "migrations"
  | "seo-routing"
  | "secrets";

export interface QualityBar {
  testsRequired: boolean;
  lintRequired: boolean;
  typeStrictness: "loose" | "strict" | "very-strict";
}

export interface WizardFormData {
  projectName: string;
  projectType: ProjectType;
  techStack: string[];
  customTechStack: string;
  criticality: Criticality;
  sourcesOfTruth: SourceOfTruth[];
  risks: Risk[];
  aiPermissions: AIPermission[];
  strictness: Strictness;
  sensitiveZones: SensitiveZone[];
  qualityBar: QualityBar;
}

export interface ProjectModel {
  name: string;
  type: ProjectType;
  stack: string[];
  criticality: Criticality;
  sourcesOfTruth: SourceOfTruth[];
  risks: Risk[];
  aiPermissions: AIPermission[];
  strictness: Strictness;
  sensitiveZones: SensitiveZone[];
  qualityBar: QualityBar;
}

export const DEFAULT_FORM_DATA: WizardFormData = {
  projectName: "",
  projectType: "web-app",
  techStack: [],
  customTechStack: "",
  criticality: "production",
  sourcesOfTruth: [],
  risks: [],
  aiPermissions: ["create-files"],
  strictness: "moderate",
  sensitiveZones: [],
  qualityBar: {
    testsRequired: true,
    lintRequired: true,
    typeStrictness: "strict",
  },
};

export const TECH_STACK_OPTIONS = [
  "Next.js",
  "React",
  "Vue",
  "Node.js",
  "Python",
  "Go",
  "TypeScript",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Docker",
  "AWS",
  "Vercel",
  "Prisma",
  "tRPC",
  "GraphQL",
  "REST API",
  "Tailwind CSS",
];

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  saas: "SaaS",
  api: "API Service",
  library: "Library / Package",
  "web-app": "Web Application",
  automation: "Automation / Scripts",
};

export const CRITICALITY_LABELS: Record<Criticality, string> = {
  "side-project": "Side Project",
  production: "Production",
  "mission-critical": "Mission Critical",
};

export const SOURCE_LABELS: Record<SourceOfTruth, string> = {
  database: "Database schema",
  billing: "Billing / payments",
  auth: "Authentication",
  "seo-urls": "SEO / URL structure",
  files: "File system",
  configs: "Config files",
};

export const RISK_LABELS: Record<Risk, string> = {
  "breaking-api": "Breaking API contracts",
  "data-loss": "Data loss",
  security: "Security vulnerabilities",
  "seo-regressions": "SEO regressions",
  performance: "Performance degradation",
};

export const PERMISSION_LABELS: Record<AIPermission, string> = {
  "create-files": "Create new files",
  refactor: "Refactor existing code",
  migrations: "Run/create migrations",
  "deps-updates": "Update dependencies",
};

export const SENSITIVE_ZONE_LABELS: Record<SensitiveZone, string> = {
  auth: "Authentication / authorization",
  payments: "Payment processing",
  migrations: "Database migrations",
  "seo-routing": "SEO routing / URLs",
  secrets: "Secrets / environment variables",
};
