import { db } from '@/lib/database'
import { blueprintService } from '@/lib/services'

export async function GET() {
  try {
    const blueprints = await db.listBlueprints({ visibility: 'public' })
    const enriched = await Promise.all(
      blueprints.map(async (bp) => {
        const impact = await db.getImpactScore(bp.id)
        const avgSdg =
          bp.sdg_alignment?.length > 0
            ? Math.round(
                bp.sdg_alignment.reduce((sum, item) => sum + (Number(item.alignment_score) || 0), 0) /
                  bp.sdg_alignment.length
              )
            : 80
        return {
          ...bp,
          impactScore: impact?.overall_score ?? avgSdg,
        }
      })
    )
    return Response.json({ success: true, blueprints: enriched })
  } catch (error) {
    console.error('Failed to list blueprints:', error)
    return Response.json(
      { success: false, error: 'Failed to load blueprints' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { blueprint, author } = body

    if (!blueprint) {
      return Response.json(
        { success: false, error: 'Blueprint payload is required' },
        { status: 400 }
      )
    }

    const created = await blueprintService.createBlueprint(
      { ...blueprint, status: 'published' },
      author || 'Community Innovator'
    )

    return Response.json({ success: true, blueprint: created }, { status: 201 })
  } catch (error) {
    console.error('Failed to save blueprint:', error)
    return Response.json(
      { success: false, error: 'Failed to save blueprint' },
      { status: 500 }
    )
  }
}
