import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import { WizardFormData } from "@/lib/types";
import { formDataToProjectModel, generateAllFiles } from "@/lib/generators";
import { validateFrontmatter } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const formData: WizardFormData = await request.json();

    if (!formData.projectName?.trim()) {
      return NextResponse.json(
        { error: "Project name is required" },
        { status: 400 }
      );
    }

    const model = formDataToProjectModel(formData);
    const files = generateAllFiles(model);

    // Validate frontmatter before generating ZIP
    const validationErrors = validateFrontmatter(files);
    if (validationErrors.length > 0) {
      console.error("Frontmatter validation errors:", validationErrors);
      return NextResponse.json(
        {
          error: "Generated configuration has validation errors",
          details: validationErrors,
        },
        { status: 422 }
      );
    }

    const zip = new JSZip();
    for (const [path, content] of Object.entries(files)) {
      zip.file(path, content);
    }

    const zipArrayBuffer = await zip.generateAsync({ type: "arraybuffer" });

    const filename = `${model.name.toLowerCase().replace(/\s+/g, "-")}-ai-config.zip`;

    return new NextResponse(zipArrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Compile error:", error);
    return NextResponse.json(
      { error: "Failed to generate configuration" },
      { status: 500 }
    );
  }
}
