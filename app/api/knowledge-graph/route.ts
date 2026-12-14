import { generateKnowledgeGraph, parseGeminiJSON } from '@/lib/gemini-api'
import { fetchSDGData } from '@/lib/sdg-api'

export async function POST(request: Request) {
  try {
    const { searchQuery, category, sdgFilter } = await request.json()

    // Generate comprehensive knowledge graph using Gemini API
    const result = await generateKnowledgeGraph(searchQuery, category, sdgFilter)

    if (!result.success) {
      throw new Error(result.error || "Failed to generate knowledge graph")
    }

    const knowledgeGraphText = result.text!

    // Parse the generated knowledge graph
    const knowledgeGraph = parseGeminiJSON(knowledgeGraphText)

    // Fetch SDG data and enhance the graph
    try {
      const sdgData = await fetchSDGData()
      knowledgeGraph.sdgs = sdgData.map(sdg => ({
        id: sdg.goal,
        title: sdg.title,
        description: sdg.description,
        targets: sdg.indicators.map(indicator => indicator.target),
        indicators: sdg.indicators.map(indicator => indicator.title),
        related_problems: [],
        related_solutions: [],
        progress_status: "on_track" as const,
        priority_areas: [],
        funding_requirements: 0,
        timeline: "2030"
      }))
    } catch (error) {
      console.error("Error fetching SDG data:", error)
      // Continue without SDG data enhancement
    }

    // Validate the response structure
    if (!knowledgeGraph.problems || !Array.isArray(knowledgeGraph.problems)) {
      throw new Error("Invalid knowledge graph structure")
    }

    return Response.json({
      success: true,
      knowledgeGraph,
    })
  } catch (error) {
    console.error("Knowledge graph generation error:", error)
    
    // Return a fallback empty knowledge graph structure to prevent UI from breaking
    const errorMessage = error instanceof Error ? error.message : "Failed to generate knowledge graph"
    
    // If it's an API endpoint error, provide helpful message
    if (errorMessage.includes("API endpoint not found") || errorMessage.includes("404")) {
      return Response.json({
        success: true,
        knowledgeGraph: {
          problems: [],
          solutions: [],
          sdgs: [],
          connections: [],
          last_updated: new Date().toISOString(),
          total_nodes: 0,
          total_connections: 0
        },
        warning: "Knowledge graph service is temporarily unavailable. Please check your Gemini API key configuration."
      })
    }
    
    return Response.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    )
  }
}