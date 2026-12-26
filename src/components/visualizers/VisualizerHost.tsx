"use client";

import React from "react";
import {
  CustomVisualizerConfig,
  LanguageMode,
  VisualizerId,
} from "@/types/interview";
import { MiddlewareVisualizer } from "./MiddlewareVisualizer";
import { RoutingVisualizer } from "./RoutingVisualizer";
import { DiLifetimeVisualizer } from "./DiLifetimeVisualizer";
import { CSharpMemoryVisualizer } from "./CSharpMemoryVisualizer";
import { OopsSolidVisualizer } from "./OopsSolidVisualizer";
import { DesignPatternVisualizer } from "./DesignPatternVisualizer";
import { DynamicConceptVisualizer } from "./DynamicConceptVisualizer";

interface VisualizerHostProps {
  visualizerId?: VisualizerId;
  customVisualizer?: CustomVisualizerConfig;
  languageMode: LanguageMode;
}

export function VisualizerHost({
  visualizerId,
  customVisualizer,
  languageMode,
}: VisualizerHostProps) {
  if (customVisualizer) {
    return (
      <DynamicConceptVisualizer
        config={customVisualizer}
        languageMode={languageMode}
      />
    );
  }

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
