export type Topic =
  | ".NET Core Architecture & CLR/Kestrel"
  | "Middleware Pipeline & Short-Circuiting"
  | "Routing (Conventional, Attribute, Endpoint Routing)"
  | "Dependency Injection (Transient, Scoped, Singleton, Captive Dependency)"
  | "Configuration, Options Pattern & Logging"
  | "Entity Framework Core & LINQ"
  | "Async/Await, Tasks & Concurrency"
  | "Security (JWT, OAuth, CORS, CSRF)"
  | "Performance, Caching & Minimal APIs"
  | "C# Fundamentals & Memory (Value/Ref, Boxing, Span, GC)"
  | "OOPs & SOLID Design Principles"
  | "Design Patterns (Repository, Factory, Strategy, CQRS)";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type LanguageMode = "en" | "tanglish" | "side-by-side";

export type VisualizerId =
  | "middleware"
  | "routing"
  | "di-lifetime"
  | "csharp-memory"
  | "oops-solid"
  | "design-patterns";

export type ConfidenceLevel = "needs-review" | "good" | "mastered";

export type UserRole = "admin" | "user";

export interface VisualizerNode {
  id: string;
  label: string;
  subtitle?: string;
}

export interface CustomVisualizerConfig {
  title: string;
  codeTitle?: string;
  code: string;
  nodes: VisualizerNode[];
  steps: VisualizerStep[];
}

export interface Question {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  title: string;
  questionEn: string;
  questionTanglish: string;
  answerEn: string;
  answerTanglish: string;
  codeSnippet: string;
  keyTakeawaysEn: string[];
  keyTakeawaysTanglish: string[];
  visualizerId?: VisualizerId;
  customVisualizer?: CustomVisualizerConfig;
  isCustom?: boolean;
  approvalStatus?: "approved" | "pending";
  submittedBy?: UserRole;
}

export interface VisualizerStep {
  stepIndex: number;
  activeNodeId: string;
  highlightedCodeLines: number[];
  durationMs: number;
  captionEn: string;
  captionTanglish: string;
  flowDirection: "request" | "response" | "short-circuit";
}

export interface StudyProgress {
  completedIds: string[];
  bookmarkedIds: string[];
  confidenceMap: Record<string, ConfidenceLevel>;
  streakDays: number;
  lastStudyDate: string | null;
}
