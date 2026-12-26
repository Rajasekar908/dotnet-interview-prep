import {
  CustomVisualizerConfig,
  Difficulty,
  Question,
  Topic,
  VisualizerNode,
  VisualizerStep,
} from "@/types/interview";

export interface GenerateQuestionInput {
  title: string;
  topic: Topic;
  difficulty: Difficulty;
  videoPrompt?: string;
}

function parseNodesFromVideoPrompt(
  title: string,
  videoPrompt?: string
): VisualizerNode[] {
  const raw = (videoPrompt ?? "").trim();
  if (raw) {
    // Support "A -> B -> C" or comma/semicolon/newline lists
    const parts = raw
      .split(/->|=>|→|,|\n|;/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1 && s.length <= 60);

    if (parts.length >= 2) {
      return parts.slice(0, 6).map((label, idx) => ({
        id: `node-${idx + 1}`,
        label,
        subtitle: `Step ${idx + 1} in custom flow`,
      }));
    }
  }

  return [
    { id: "node-1", label: "Incoming Request / Trigger", subtitle: title },
    { id: "node-2", label: "Core .NET Processing", subtitle: "Validation & Logic" },
    { id: "node-3", label: "Execution & State Update", subtitle: "Service / Runtime" },
    { id: "node-4", label: "Response / Output", subtitle: "Completed cleanly" },
  ];
}

export function buildFallbackQuestion(input: GenerateQuestionInput): Question {
  const cleanTitle = input.title.trim() || "Custom .NET Core Question";
  const nodes = parseNodesFromVideoPrompt(cleanTitle, input.videoPrompt);

  const code = `// ${cleanTitle} (${input.topic})
public class CustomExample
{
    public async Task<string> ExecuteAsync(CancellationToken ct)
    {
        // Step 1: Validate input & configuration
        // Step 2: Run core .NET Core / C# logic
        await Task.CompletedTask;
        return "Success";
    }
}`;

  const steps: VisualizerStep[] = nodes.map((node, idx) => ({
    stepIndex: idx,
    activeNodeId: node.id,
    highlightedCodeLines: [Math.min(10, 4 + idx)],
    durationMs: 2100,
    flowDirection: idx === nodes.length - 1 ? "response" : "request",
    captionEn: `Step ${idx + 1}: ${node.label} — executing this stage for "${cleanTitle}".`,
    captionTanglish: `Step ${idx + 1}: ${node.label} — "${cleanTitle}" concept-la indha stage ippo execute aagudhu.`,
  }));

  const customVisualizer: CustomVisualizerConfig = {
    title: `${cleanTitle} — Visual Walkthrough`,
    codeTitle: "CustomExample.cs",
    code,
    nodes,
    steps,
  };

  return {
    id: `custom-${Date.now()}`,
    topic: input.topic,
    difficulty: input.difficulty,
    title: cleanTitle,
    questionEn: `Explain ${cleanTitle} in the context of ${input.topic} with a practical C# example.`,
    questionTanglish: `${input.topic}-la "${cleanTitle}"-na enna? Adhu eppadi work aagudhu-nu C# example-oda explain pannunga.`,
    answerEn: `${cleanTitle} is a key ${input.difficulty.toLowerCase()}-level concept in ${input.topic}. In .NET Core, it follows a clean pipeline: ${nodes
      .map((n) => n.label)
      .join(" -> ")}. Use dependency injection, async/await where I/O is involved, and clear separation of concerns for production readiness.`,
    answerTanglish: `"${cleanTitle}"-nguradhu ${input.topic}-la oru romba mukkiyamaana ${input.difficulty} concept. Idhu step-by-step-aa ipdi work aagum: ${nodes
      .map((n) => n.label)
      .join(" -> ")}. Production code-la DI, proper async/await, apram clean separation use panradhu best practice.`,
    codeSnippet: code,
    keyTakeawaysEn: [
      `Understand the flow: ${nodes.map((n) => n.label).join(" -> ")}.`,
      `Apply ${input.topic} best practices for performance and maintainability.`,
    ],
    keyTakeawaysTanglish: [
      `Flow purinjikkonga: ${nodes.map((n) => n.label).join(" -> ")}.`,
      `${input.topic} best practices-ai production-la follow pannunga.`,
    ],
    customVisualizer,
    isCustom: true,
  };
}
