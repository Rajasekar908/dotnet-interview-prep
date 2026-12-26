import { NextRequest, NextResponse } from "next/server";
import { buildFallbackQuestion, GenerateQuestionInput } from "@/utils/questionGenerator";
import { Question } from "@/types/interview";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateQuestionInput;
    if (!body?.title || !body?.topic || !body?.difficulty) {
      return NextResponse.json(
        { error: "title, topic, and difficulty are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const generated = buildFallbackQuestion(body);
      return NextResponse.json({ question: generated, source: "template" });
    }

    const prompt = `You are a Senior .NET Core Architect creating an interview prep entry in BOTH English and natural conversational Tanglish (Tamil written in English alphabet, e.g., "Middleware-nguradhu oru HTTP request pipeline component...").

User Question Title: ${body.title}
Topic: ${body.topic}
Difficulty: ${body.difficulty}
Custom Video Style/Flow Request from User: ${body.videoPrompt || "Create a clear 4-step architectural flow matching the concept."}

Return ONLY valid JSON matching this exact structure:
{
  "questionEn": "string",
  "questionTanglish": "string",
  "answerEn": "string (clear 3-5 sentences)",
  "answerTanglish": "string (natural conversational Tanglish 3-5 sentences)",
  "codeSnippet": "string (concise C# code, 6-14 lines)",
  "keyTakeawaysEn": ["string", "string", "string"],
  "keyTakeawaysTanglish": ["string", "string", "string"],
  "customVisualizer": {
    "title": "string",
    "codeTitle": "string",
    "code": "string (same C# code)",
    "nodes": [
      { "id": "n1", "label": "string", "subtitle": "string" }
    ],
    "steps": [
      {
        "stepIndex": 0,
        "activeNodeId": "n1",
        "highlightedCodeLines": [1, 2],
        "durationMs": 2200,
        "captionEn": "string",
        "captionTanglish": "string",
        "flowDirection": "request"
      }
    ]
  }
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) {
      const fallback = buildFallbackQuestion(body);
      return NextResponse.json({ question: fallback, source: "template" });
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      const fallback = buildFallbackQuestion(body);
      return NextResponse.json({ question: fallback, source: "template" });
    }

    const parsed = JSON.parse(text);
    const question: Question = {
      id: `custom-${Date.now()}`,
      topic: body.topic,
      difficulty: body.difficulty,
      title: body.title.trim(),
      questionEn: parsed.questionEn,
      questionTanglish: parsed.questionTanglish,
      answerEn: parsed.answerEn,
      answerTanglish: parsed.answerTanglish,
      codeSnippet: parsed.codeSnippet,
      keyTakeawaysEn: parsed.keyTakeawaysEn ?? [],
      keyTakeawaysTanglish: parsed.keyTakeawaysTanglish ?? [],
      customVisualizer: parsed.customVisualizer,
      isCustom: true,
    };

    return NextResponse.json({ question, source: "ai" });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate question" },
      { status: 500 }
    );
  }
}
