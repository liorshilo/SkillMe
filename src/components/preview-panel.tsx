"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { WizardFormData } from "@/lib/types";
import { formDataToProjectModel, generateAllFiles } from "@/lib/generators";

interface PreviewPanelProps {
  formData: WizardFormData;
}

export function PreviewPanel({ formData }: PreviewPanelProps) {
  const model = formDataToProjectModel(formData);
  const files = generateAllFiles(model);
  const [selectedFile, setSelectedFile] = useState<string>(
    Object.keys(files)[0]
  );

  return (
    <div className="rounded-lg border overflow-hidden">
      <div className="flex overflow-x-auto bg-muted/30 border-b">
        {Object.keys(files).map((path) => (
          <button
            key={path}
            onClick={() => setSelectedFile(path)}
            className={`px-3 py-2 text-xs font-mono whitespace-nowrap border-b-2 transition-colors ${
              selectedFile === path
                ? "border-primary text-primary bg-background"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {path.split("/").pop()}
          </button>
        ))}
      </div>
      <div className="p-1">
        <div className="flex items-center gap-2 px-3 py-2">
          <Badge variant="outline" className="text-xs font-mono">
            {selectedFile}
          </Badge>
        </div>
        <pre className="p-3 text-xs font-mono overflow-auto max-h-96 whitespace-pre-wrap bg-muted/20 rounded">
          {files[selectedFile]}
        </pre>
      </div>
    </div>
  );
}
