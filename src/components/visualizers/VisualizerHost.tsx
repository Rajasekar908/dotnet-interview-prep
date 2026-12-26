"use client";

import React from "react";
import { LanguageMode, VisualizerId } from "@/types/interview";
import { MiddlewareVisualizer } from "./MiddlewareVisualizer";
import { RoutingVisualizer } from "./RoutingVisualizer";
import { DiLifetimeVisualizer } from "./DiLifetimeVisualizer";
import { CSharpMemoryVisualizer } from "./CSharpMemoryVisualizer";
import { OopsSolidVisualizer } from "./OopsSolidVisualizer";
import { DesignPatternVisualizer } from "./DesignPatternVisualizer";

interface VisualizerHostProps {
  visualizerId: VisualizerId;
  languageMode: LanguageMode;
}

export function VisualizerHost({
  visualizerId,
  languageMode,
}: VisualizerHostProps) {
  switch (visualizerId) {
    case "middleware":
      return <MiddlewareVisualizer languageMode={languageMode} />;
    case "routing":
      return <RoutingVisualizer languageMode={languageMode} />;
    case "di-lifetime":
      return <DiLifetimeVisualizer languageMode={languageMode} />;
    case "csharp-memory":
      return <CSharpMemoryVisualizer languageMode={languageMode} />;
    case "oops-solid":
      return <OopsSolidVisualizer languageMode={languageMode} />;
    case "design-patterns":
      return <DesignPatternVisualizer languageMode={languageMode} />;
    default:
      return null;
  }
}
