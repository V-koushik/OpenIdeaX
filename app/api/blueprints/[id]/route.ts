import { db } from '@/lib/database'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const blueprint = await db.getBlueprint(id)
    if (!blueprint) {
      return Response.json(
        { success: false, error: 'Blueprint not found' },
        { status: 404 }
      )
    }

    const updated = await db.updateBlueprint(id, { views: blueprint.views + 1 })
    const [comments, notes, impactScore] = await Promise.all([
      db.getComments(id),
      db.getNotes(id),
      db.getImpactScore(id),
    ])

    return Response.json({
      success: true,
      blueprint: updated || blueprint,
      comments,
      notes,
      impactScore,
    })
  } catch (error) {
    console.error('Failed to fetch blueprint:', error)
    return Response.json(
      { success: false, error: 'Failed to fetch blueprint' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = await request.json()
    const { action } = body

    if (action === 'star') {
      const updated = await db.starBlueprint(id, 1)
      if (!updated) return Response.json({ success: false, error: 'Blueprint not found' }, { status: 404 })
      return Response.json({ success: true, blueprint: updated })
    }

    if (action === 'unstar') {
      const updated = await db.starBlueprint(id, -1)
      if (!updated) return Response.json({ success: false, error: 'Blueprint not found' }, { status: 404 })
      return Response.json({ success: true, blueprint: updated })
    }

    if (action === 'fork') {
      const forked = await db.forkBlueprint(id, body.author || 'Community Innovator')
      if (!forked) return Response.json({ success: false, error: 'Blueprint not found' }, { status: 404 })
      return Response.json({ success: true, blueprint: forked })
    }

    if (action === 'add_comment') {
      if (!body.content?.trim()) {
        return Response.json({ success: false, error: 'Comment content is required' }, { status: 400 })
      }
      const comment = await db.createComment({
        blueprint_id: id,
        user_id: body.author || 'You',
        content: body.content.trim(),
        section: body.section || 'general',
        is_resolved: false,
      })
      return Response.json({ success: true, comment })
    }

    if (action === 'add_note') {
      if (!body.title?.trim() || !body.content?.trim()) {
        return Response.json({ success: false, error: 'Note title and content are required' }, { status: 400 })
      }
      const note = await db.createNote({
        blueprint_id: id,
        title: body.title.trim(),
        content: body.content.trim(),
        author: body.author || 'You',
      })
      return Response.json({ success: true, note })
    }

    if (action === 'delete_note') {
      if (!body.noteId) {
        return Response.json({ success: false, error: 'noteId is required' }, { status: 400 })
      }
      const deleted = await db.deleteNote(id, body.noteId)
      return Response.json({ success: deleted })
    }

    return Response.json({ success: false, error: 'Unsupported action' }, { status: 400 })
  } catch (error) {
    console.error('Failed to update blueprint:', error)
    return Response.json(
      { success: false, error: 'Failed to update blueprint' },
      { status: 500 }
    )
  }
}
