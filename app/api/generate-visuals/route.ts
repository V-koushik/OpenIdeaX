import { callGeminiAPI } from '@/lib/gemini-api'

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim()
  const match = trimmed.match(/^```(?:\w+)?\s*\r?\n?([\s\S]*?)\r?\n?```\s*$/i)
  return match ? match[1].trim() : trimmed
}

export async function POST(request: Request) {
  try {
    const { blueprint, types = ["architecture", "user-flow", "wireframe", "concept-art"] } = await request.json()

    if (!blueprint) {
      return Response.json({ success: false, error: "Blueprint is required" }, { status: 400 })
    }

    const visuals = await Promise.all(
      (types as string[]).map(async (type) => {
        if (type === "architecture") {
          const result = await callGeminiAPI(
            `Generate a valid Mermaid diagram (using graph TD or flowchart TD) for the system architecture of this solution:

${JSON.stringify(blueprint, null, 2)}

Create a system architecture diagram showing:
- Main components and services
- Data flow between components
- External integrations
- User interfaces

Return ONLY valid Mermaid diagram code, no markdown fences or explanations.`,
            1024
          )

          if (!result.success || !result.text) {
            throw new Error(result.error || "Failed to generate architecture diagram")
          }

          return {
            type: "architecture",
            title: "System Architecture",
            description: "Technical infrastructure and component relationships",
            mermaidCode: stripCodeFences(result.text),
          }
        }

        if (type === "user-flow") {
          const result = await callGeminiAPI(
            `Generate a valid Mermaid flowchart (using flowchart TD) for the user journey of this solution:

${JSON.stringify(blueprint, null, 2)}

Create a user flow diagram showing:
- User entry points
- Key interactions and decisions
- User touchpoints with the system
- Success and fallback paths

Return ONLY valid Mermaid flowchart code, no markdown fences or explanations.`,
            1024
          )

          if (!result.success || !result.text) {
            throw new Error(result.error || "Failed to generate user flow diagram")
          }

          return {
            type: "user-flow",
            title: "User Journey Map",
            description: "User interaction flow and experience touchpoints",
            mermaidCode: stripCodeFences(result.text),
          }
        }

        if (type === "wireframe") {
          const result = await callGeminiAPI(
            `Generate a detailed wireframe specification for the UI of this solution:

${JSON.stringify(blueprint, null, 2)}

Describe the key screens and interface elements clearly:
- Main dashboard/landing page layout
- Key user interaction screens
- Navigation structure
- Important UI components and accessibility considerations

Return a structured markdown description of the wireframes.`,
            1024
          )

          if (!result.success || !result.text) {
            throw new Error(result.error || "Failed to generate wireframe description")
          }

          return {
            type: "wireframe",
            title: "UI Wireframes",
            description: "Interface layout and user interface structure",
            wireframeDescription: result.text.trim(),
          }
        }

        if (type === "concept-art") {
          const result = await callGeminiAPI(
            `Generate a concept visualization brief for this solution:

${JSON.stringify(blueprint, null, 2)}

Describe the visual concept including:
- Brand identity and visual style
- Key visual elements and metaphors
- Color palette (with hex codes) and typography
- Iconography and imagery concepts

Return a structured concept visualization description.`,
            1024
          )

          if (!result.success || !result.text) {
            throw new Error(result.error || "Failed to generate concept art description")
          }

          return {
            type: "concept-art",
            title: "Concept Visualization",
            description: "Visual concept and branding elements",
            conceptDescription: result.text.trim(),
          }
        }

        return null
      })
    )

    return Response.json({
      success: true,
      visuals: visuals.filter(Boolean),
    })
  } catch (error) {
    console.error("Visual generation error:", error)
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to generate visuals",
      },
      { status: 500 },
    )
  }
}
