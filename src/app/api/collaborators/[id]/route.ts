import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const { id } = await params
    const data = await req.json()

    const existing = await db.collaborator.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Collaborateur non trouvé' },
        { status: 404 }
      )
    }

    const collaborator = await db.collaborator.update({
      where: { id },
      data: {
        role: data.role ?? existing.role,
        acceptedAt: data.accepted ? new Date() : existing.acceptedAt,
      },
    })

    return NextResponse.json({ collaborator })
  } catch (error) {
    console.error('Update collaborator error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du collaborateur' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const { id } = await params

    const existing = await db.collaborator.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Collaborateur non trouvé' },
        { status: 404 }
      )
    }

    await db.collaborator.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete collaborator error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du collaborateur' },
      { status: 500 }
    )
  }
}
