import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const JWT_SECRET = process.env.JWT_SECRET || 'shopeasy-dev-secret'

export type PublicUser = {
  id: string
  email: string
  name: string
  role: string
}

export type JwtPayload = {
  id: string
  email: string
  role: string
}

/** Hash a plaintext password using bcryptjs with 10 salt rounds. */
export async function hashPassword(pw: string): Promise<string> {
  return bcrypt.hash(pw, 10)
}

/** Compare a plaintext password against a bcrypt hash. */
export async function comparePassword(pw: string, hash: string): Promise<boolean> {
  return bcrypt.compare(pw, hash)
}

/** Sign a JWT (7d expiry) containing { id, email, role }. */
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

/** Verify a JWT and return its payload, or null if invalid/expired. */
export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload
    return decoded
  } catch {
    return null
  }
}

/**
 * Extract the user from an incoming Request's `Authorization: Bearer <token>`
 * header, verify the token, fetch the user from the DB, and return a public
 * user object (without password). Returns null if not authenticated.
 */
export async function getUserFromRequest(
  req: Request,
): Promise<PublicUser | null> {
  const authHeader = req.headers.get('authorization')
  if (!authHeader) return null

  const match = authHeader.match(/^Bearer\s+(.+)$/i)
  if (!match) return null

  const token = match[1]
  const payload = verifyToken(token)
  if (!payload) return null

  const user = await db.user.findUnique({ where: { id: payload.id } })
  if (!user) return null

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  }
}

/**
 * Ensure the request is from an admin user.
 * Returns `{ user }` when the caller is an admin.
 * Returns `{ user: null, error }` with a 401 Response if not authenticated,
 * or a 403 Response if authenticated but not an admin.
 */
export async function requireAdmin(
  req: Request,
): Promise<{ user: PublicUser | null; error?: Response }> {
  const user = await getUserFromRequest(req)
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }
  if (user.role !== 'admin') {
    return {
      user: null,
      error: NextResponse.json(
        { error: 'Forbidden: admin access required' },
        { status: 403 },
      ),
    }
  }
  return { user }
}
