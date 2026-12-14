import { generatePitchDeck, parseGeminiJSON } from '@/lib/gemini-api'

export async function POST(request: Request) {
  try {
    const { blueprint } = await request.json()

    if (!blueprint) {
      return Response.json(
        { success: false, error: "Blueprint is required" },
        { status: 400 }
      )
    }

    const result = await generatePitchDeck(blueprint)
    if (!result.success || !result.text) {
      throw new Error(result.error || "Failed to generate pitch deck")
    }

    const slides = parseGeminiJSON(result.text)
    if (!Array.isArray(slides)) {
      throw new Error("Invalid pitch deck format returned by AI")
    }

    return Response.json({
      success: true,
      slides,
    })
  } catch (error) {
    console.error("Pitch deck generation error:", error)
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to generate pitch deck",
      },
      { status: 500 },
    )
  }
}
