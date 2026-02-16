import { Wizard } from "@/components/wizard";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold tracking-tight">
            Reasoning Compiler
          </h1>
          <p className="text-muted-foreground mt-1">
            Compile your project brain into a{" "}
            <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
              .ai/
            </code>{" "}
            folder with skills, guardrails, and tests.
          </p>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Wizard />
      </main>
    </div>
  );
}
