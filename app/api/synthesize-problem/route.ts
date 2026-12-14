import { generateProblemStatement, parseGeminiJSON } from '@/lib/gemini-api'

export async function POST(request: Request) {
  try {
    const { challenge, context, targetRegion } = await request.json()

    if (!challenge) {
      return Response.json(
        {
          success: false,
          error: "Challenge description is required",
        },
        { status: 400 }
      )
    }

    // Generate comprehensive problem statement using Gemini API
    const result = await generateProblemStatement(challenge, context, targetRegion)

    if (!result.success) {
      throw new Error(result.error || "Failed to generate problem statement")
    }

    const problemStatementText = result.text!

    // Parse the generated problem statement
    const problemStatement = parseGeminiJSON(problemStatementText)

    // Validate and transform the response structure to match the component interface
    if (!problemStatement.title || !problemStatement.description) {
      throw new Error("Invalid problem statement structure")
    }

    // Transform and ensure all required fields are present
    const transformedStatement = {
      id: problemStatement.id || `problem-${Date.now()}`,
      title: problemStatement.title,
      description: problemStatement.description,
      scope: problemStatement.scope || problemStatement.description.substring(0, 100),
      urgency_level: problemStatement.urgency_level || (problemStatement.urgency ? problemStatement.urgency.toLowerCase() : "medium"),
      complexity_score: problemStatement.complexity_score || 
        (problemStatement.complexity === "complex" ? 85 : 
         problemStatement.complexity === "moderate" ? 60 : 40),
      feasibility_score: problemStatement.feasibility_score || 70,
      stakeholders: Array.isArray(problemStatement.stakeholders) ? problemStatement.stakeholders : 
        (problemStatement.stakeholders ? [problemStatement.stakeholders] : []),
      sdg_alignment: Array.isArray(problemStatement.sdg_alignment) ? problemStatement.sdg_alignment : [],
      root_causes: Array.isArray(problemStatement.root_causes) ? problemStatement.root_causes : [],
      success_criteria: Array.isArray(problemStatement.success_criteria) ? problemStatement.success_criteria :
        (Array.isArray(problemStatement.success_metrics) ? problemStatement.success_metrics : []),
      constraints: Array.isArray(problemStatement.constraints) ? problemStatement.constraints : [],
      opportunities: Array.isArray(problemStatement.opportunities) ? problemStatement.opportunities : [],
      impact_metrics: Array.isArray(problemStatement.impact_metrics) ? problemStatement.impact_metrics : []
    }

    return Response.json({
      success: true,
      problemStatement: transformedStatement,
    })
  } catch (error) {
    console.error("Problem synthesis error:", error)
    
    const errorMessage = error instanceof Error ? error.message : "Failed to synthesize problem statement"
    
    // Provide more helpful error messages with actionable guidance
    let userFriendlyError = errorMessage
    let statusCode = 500
    
    if (errorMessage.includes("API endpoint not found") || errorMessage.includes("404")) {
      userFriendlyError = "Gemini API service is unavailable. The API key may be invalid or the model may not be accessible. Please check your API key configuration in .env.local and restart the server."
      statusCode = 503 // Service Unavailable
    } else if (errorMessage.includes("API key") || errorMessage.includes("403") || errorMessage.includes("401")) {
      userFriendlyError = "Invalid API key or insufficient permissions. Please verify your Gemini API key at https://makersuite.google.com/app/apikey and update .env.local, then restart the server."
      statusCode = 401
    } else if (errorMessage.includes("not configured") || errorMessage.includes("GEMINI_API_KEY")) {
      userFriendlyError = "Gemini API key is not configured. Please create a .env.local file in the project root with GEMINI_API_KEY=your_key_here and restart the server."
      statusCode = 500
    } else if (errorMessage.includes("JSON") || errorMessage.includes("parse")) {
      userFriendlyError = "Failed to parse AI response. The API may have returned an unexpected format. Please try again."
      statusCode = 500
    } else if (errorMessage.includes("billing") || errorMessage.includes("quota")) {
      userFriendlyError = "API quota exceeded or billing not enabled. Please check your Google Cloud billing settings."
      statusCode = 402
    }
    
    return Response.json(
      {
        success: false,
        error: userFriendlyError,
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: statusCode }
    )
  }
}
