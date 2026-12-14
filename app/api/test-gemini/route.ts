import { callGeminiAPI } from '@/lib/gemini-api'

export async function GET() {
  try {
    const result = await callGeminiAPI("Say 'Hello, World!' in one word.", 16)

    return Response.json({
      success: result.success,
      text: result.text,
      error: result.error,
      apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    })
  } catch (error) {
    return Response.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    }, { status: 500 })
  }
}
