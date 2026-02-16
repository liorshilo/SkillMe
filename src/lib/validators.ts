import { GeneratedFiles } from "./generators";

export interface ValidationError {
  file: string;
  field: string;
  message: string;
}

/**
 * Validates generated SKILL.md files for frontmatter anti-patterns.
 * Returns an array of validation errors (empty = all good).
 */
export function validateFrontmatter(files: GeneratedFiles): ValidationError[] {
  const errors: ValidationError[] = [];

  for (const [path, content] of Object.entries(files)) {
    if (!path.endsWith("SKILL.md")) continue;

    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (!frontmatterMatch) {
      errors.push({
        file: path,
        field: "frontmatter",
        message: "Missing frontmatter block (---...---)",
      });
      continue;
    }

    const frontmatter = frontmatterMatch[1];

    // Extract name
    const nameMatch = frontmatter.match(/^name:\s*(.+)$/m);
    if (nameMatch) {
      const name = nameMatch[1].trim();
      if (name.length > 64) {
        errors.push({
          file: path,
          field: "name",
          message: `Name exceeds 64 characters (${name.length})`,
        });
      }
      if (/\s/.test(name)) {
        errors.push({
          file: path,
          field: "name",
          message: "Name contains spaces (use hyphens instead)",
        });
      }
      if (name !== name.toLowerCase()) {
        errors.push({
          file: path,
          field: "name",
          message: "Name contains uppercase characters (use lowercase)",
        });
      }
      if (/claude|anthropic/i.test(name)) {
        errors.push({
          file: path,
          field: "name",
          message: 'Name contains "claude" or "anthropic" (reserved)',
        });
      }
    } else {
      errors.push({
        file: path,
        field: "name",
        message: "Missing name field in frontmatter",
      });
    }

    // Extract description (multi-line YAML)
    const descMatch = frontmatter.match(
      /^description:\s*\|?\s*\n([\s\S]*?)(?=\n\w|\n---$|$)/m
    );
    if (descMatch) {
      const desc = descMatch[1].trim();
      if (desc.length > 1024) {
        errors.push({
          file: path,
          field: "description",
          message: `Description exceeds 1024 characters (${desc.length})`,
        });
      }
      if (desc.length < 50) {
        errors.push({
          file: path,
          field: "description",
          message: `Description is too short (${desc.length} chars, minimum 50)`,
        });
      }
      if (/<[^>]+>/.test(desc)) {
        errors.push({
          file: path,
          field: "description",
          message: "Description contains XML-like tags (<>)",
        });
      }
    } else {
      errors.push({
        file: path,
        field: "description",
        message: "Missing description field in frontmatter",
      });
    }
  }

  return errors;
}
