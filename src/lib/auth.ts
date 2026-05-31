import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, type JWTPayload } from './jwt'

export async function authenticateRequest(req: NextRequest): Promise<{
  success: true
  user: JWTPayload
} | {
  success: false
  response: NextResponse
}> {
  const authHeader = req.headers.get('Authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      success: false,
      response: NextResponse.json({ error: 'Non autorisé — token manquant' }, { status: 401 }),
    }
  }

  const token = authHeader.substring(7)
  const payload = await verifyToken(token)

  if (!payload) {
    return {
      success: false,
      response: NextResponse.json({ error: 'Token invalide ou expiré' }, { status: 401 }),
    }
  }

  return { success: true, user: payload }
}

export function requireAdmin(user: JWTPayload): NextResponse | null {
  if (user.role !== 'admin') {
    return NextResponse.json({ error: 'Accès réservé aux administrateurs' }, { status: 403 })
  }
  return null
}
